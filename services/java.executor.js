'use strict';

const { execFile, spawn } = require('child_process');
const fs = require('fs');
const path = require('path');
const { v4: uuidv4 } = require('uuid');
const util = require('util');
const logger = require('../utils/logger');

const execFileAsync = util.promisify(execFile);

const JAVA_TEMP_DIR = process.env.JAVA_TEMP_DIR || './uploads/java_tmp';
const COMPILE_TIMEOUT_MS = parseInt(process.env.JAVA_COMPILE_TIMEOUT_MS) || 10_000;
const EXEC_TIMEOUT_MS = parseInt(process.env.JAVA_EXEC_TIMEOUT_MS) || 5_000;
const MEMORY_LIMIT_MB = parseInt(process.env.JAVA_MEMORY_LIMIT_MB) || 256;

// Security Manager is deprecated for removal in Java 17/21 and completely removed/unsupported in Java 24+.
// Passing -Djava.security.manager on Java 24+ causes a VM initialization error.
let isSecurityManagerSupported = true;
try {
  const { execSync } = require('child_process');
  const versionOutput = execSync('java -version', { stdio: 'pipe', env: { PATH: process.env.PATH } }).toString();
  const match = versionOutput.match(/(?:version|openjdk)\s+"?(\d+)/i);
  if (match) {
    const majorVersion = parseInt(match[1], 10);
    if (majorVersion >= 24) {
      isSecurityManagerSupported = false;
    }
  }
} catch (e) {
  // Safe fallback
}

/**
 * Decode HTML entities that may have been stored in DB (e.g. &lt; instead of <).
 */
function decodeHtmlEntities(str) {
  if (!str) return str;
  return str
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&apos;/g, "'")
    .replace(/&#x2F;/g, '/')
    .replace(/&#(\d+);/g, (_, n) => String.fromCharCode(parseInt(n, 10)))
    .replace(/&#x([0-9a-fA-F]+);/g, (_, h) => String.fromCharCode(parseInt(h, 16)));
}

/**
 * Wraps user code into a complete Java file if they submitted a bare method.
 * Detects if there's a public class already; if not, wraps in configured class.
 */
function wrapJavaCode(code, className = 'Solution') {
  const trimmed = decodeHtmlEntities(code).trim();
  const classRegex = /^\s*(?:public\s+)?class\s+\w+/m;
  if (classRegex.test(trimmed)) {
    return trimmed.replace(classRegex, `public class ${className}`);
  }
  // Bare method — wrap it
  return `import java.util.*;
import java.io.*;

public class ${className} {
${trimmed.split('\n').map(l => '    ' + l).join('\n')}
}`;
}

/**
 * Compiles the user code and a test runner/wrapper code in a single command.
 */
async function compileJava({ code, className = 'Solution', wrapperCode }) {
  const sanitizedClassName = className.replace(/[^a-zA-Z0-9_]/g, '');
  const jobId = uuidv4();
  const resolvedJavaTemp = path.resolve(JAVA_TEMP_DIR);
  const jobDir = path.resolve(resolvedJavaTemp, jobId);
  if (!jobDir.startsWith(resolvedJavaTemp)) {
    throw new Error('Invalid job directory path');
  }
  const srcFile = path.join(jobDir, `${sanitizedClassName}.java`);
  const wrapperFile = path.join(jobDir, 'SolutionWrapper.java');

  try {
    // 1. Setup temp directory
    fs.mkdirSync(jobDir, { recursive: true });

    // 2. Write source files
    const wrappedCode = wrapJavaCode(code, sanitizedClassName);
    fs.writeFileSync(srcFile, wrappedCode, 'utf8');
    fs.writeFileSync(wrapperFile, wrapperCode, 'utf8');

    // 3. Compile both files together
    try {
      await execFileAsync('javac', ['-cp', jobDir, srcFile, wrapperFile], {
        timeout: COMPILE_TIMEOUT_MS,
        cwd: jobDir,
        env: { PATH: process.env.PATH },
      });
      return { jobDir, success: true };
    } catch (compileErr) {
      // Cleanup on compilation error
      try { fs.rmSync(jobDir, { recursive: true, force: true }); } catch (_) { }
      return {
        success: false,
        error: compileErr.stderr || compileErr.message,
      };
    }
  } catch (err) {
    logger.error('Java compiler unexpected error', { error: err.message, jobId });
    try { fs.rmSync(jobDir, { recursive: true, force: true }); } catch (_) { }
    return { success: false, error: err.message };
  }
}

/**
 * Runs the compiled wrapper class SolutionWrapper with a specific test case index.
 */
function runJava({ jobDir, testCaseIndex, timeLimit = 2, memoryLimit = MEMORY_LIMIT_MB }) {
  return new Promise((resolve) => {
    const startTime = Date.now();
    const timeoutMs = Math.min(timeLimit * 1000, EXEC_TIMEOUT_MS);
    const policyPath = path.resolve(__dirname, 'java.policy').replace(/\\/g, '/');
    const normalizedJobDir = jobDir.replace(/\\/g, '/');

    const javaArgs = [
      `-Xmx${memoryLimit}m`,
      `-Xms32m`,
    ];
    if (isSecurityManagerSupported) {
      javaArgs.push(
        `-Djava.security.manager`,
        `-Djava.security.policy=${policyPath}`
      );
    }
    javaArgs.push(
      `-Djob.dir=${normalizedJobDir}`,
      '-cp', jobDir,
      'SolutionWrapper',
      testCaseIndex.toString(),
    );

    const proc = spawn('java', javaArgs, {
      cwd: jobDir,
      stdio: ['pipe', 'pipe', 'pipe'],
      env: { PATH: process.env.PATH },
    });

    let stdout = '';
    let stderr = '';
    let timedOut = false;

    const timer = setTimeout(() => {
      timedOut = true;
      proc.kill('SIGKILL');
    }, timeoutMs);

    proc.stdout.on('data', d => { stdout += d.toString(); });
    proc.stderr.on('data', d => { stderr += d.toString(); });

    proc.stdin.end();

    proc.on('close', (code) => {
      clearTimeout(timer);
      const runtimeMs = Date.now() - startTime;

      if (timedOut) {
        return resolve({ verdict: 'Time Limit Exceeded', stdout, stderr, runtimeMs });
      }
      if (code !== 0) {
        return resolve({ verdict: 'Runtime Error', stdout, stderr, runtimeMs });
      }
      resolve({ verdict: 'Accepted', stdout, stderr, runtimeMs });
    });

    proc.on('error', (err) => {
      clearTimeout(timer);
      resolve({ verdict: 'Runtime Error', stdout: '', stderr: err.message, runtimeMs: 0 });
    });
  });
}

/**
 * Cleans up the job directory.
 */
function cleanupJob(jobDir) {
  try {
    if (jobDir) {
      fs.rmSync(jobDir, { recursive: true, force: true });
    }
  } catch (_) { }
}

/**
 * Main Java executor (retained for backward compatibility).
 * @param {object} options
 * @param {string} options.code          — Java source code
 * @param {string} options.stdin         — stdin input for the program
 * @param {number} options.timeLimit     — execution timeout in seconds (default 2)
 * @param {number} options.memoryLimit   — memory limit in MB
 * @returns {object} { verdict, stdout, stderr, runtimeMs, error }
 */
async function executeJava({ code, stdin = '', timeLimit = 2, memoryLimit = MEMORY_LIMIT_MB }) {
  const jobId = uuidv4();
  const resolvedJavaTemp = path.resolve(JAVA_TEMP_DIR);
  const jobDir = path.resolve(resolvedJavaTemp, jobId);
  if (!jobDir.startsWith(resolvedJavaTemp)) {
    throw new Error('Invalid job directory path');
  }
  const srcFile = path.join(jobDir, 'Solution.java');

  let verdict = 'Runtime Error';
  let stdout = '';
  let stderr = '';
  let runtimeMs = 0;

  try {
    // 1. Setup temp directory
    fs.mkdirSync(jobDir, { recursive: true });

    // 2. Write source
    const wrappedCode = wrapJavaCode(code);
    fs.writeFileSync(srcFile, wrappedCode, 'utf8');

    // 3. Compile
    try {
      await execFileAsync('javac', ['-cp', jobDir, srcFile], {
        timeout: COMPILE_TIMEOUT_MS,
        cwd: jobDir,
        env: { PATH: process.env.PATH },
      });
    } catch (compileErr) {
      return {
        verdict: 'Compilation Error',
        stdout: '',
        stderr: compileErr.stderr || compileErr.message,
        runtimeMs: 0,
      };
    }

    // 4. Execute with stdin piped
    const executionTimeoutMs = Math.min(timeLimit * 1000, EXEC_TIMEOUT_MS);

    const execResult = await runWithStdin(jobDir, stdin, executionTimeoutMs, memoryLimit);
    verdict = execResult.verdict;
    stdout = execResult.stdout;
    stderr = execResult.stderr;
    runtimeMs = execResult.runtimeMs;

  } catch (err) {
    logger.error('Java executor unexpected error', { error: err.message, jobId });
    verdict = 'Runtime Error';
    stderr = err.message;
  } finally {
    // 5. Cleanup temp dir
    try { fs.rmSync(jobDir, { recursive: true, force: true }); } catch (_) { }
  }

  return { verdict, stdout, stderr, runtimeMs };
}

/**
 * Spawns the Java process, pipes stdin, returns stdout/stderr and timing.
 */
function runWithStdin(jobDir, stdin, timeoutMs, memoryMB) {
  return new Promise((resolve) => {
    const startTime = Date.now();
    const policyPath = path.resolve(__dirname, 'java.policy').replace(/\\/g, '/');
    const normalizedJobDir = jobDir.replace(/\\/g, '/');

    const javaArgs = [
      `-Xmx${memoryMB}m`,
      `-Xms32m`,
    ];
    if (isSecurityManagerSupported) {
      javaArgs.push(
        `-Djava.security.manager`,
        `-Djava.security.policy=${policyPath}`
      );
    }
    javaArgs.push(
      `-Djob.dir=${normalizedJobDir}`,
      '-cp', jobDir,
      'Solution',
    );

    const proc = spawn('java', javaArgs, {
      cwd: jobDir,
      stdio: ['pipe', 'pipe', 'pipe'],
      env: { PATH: process.env.PATH },
    });

    let stdout = '';
    let stderr = '';
    let timedOut = false;

    const timer = setTimeout(() => {
      timedOut = true;
      proc.kill('SIGKILL');
    }, timeoutMs);

    proc.stdout.on('data', d => { stdout += d.toString(); });
    proc.stderr.on('data', d => { stderr += d.toString(); });

    if (stdin) {
      proc.stdin.write(stdin);
    }
    proc.stdin.end();

    proc.on('close', (code) => {
      clearTimeout(timer);
      const runtimeMs = Date.now() - startTime;

      if (timedOut) {
        return resolve({ verdict: 'Time Limit Exceeded', stdout, stderr, runtimeMs });
      }
      if (code !== 0) {
        return resolve({ verdict: 'Runtime Error', stdout, stderr, runtimeMs });
      }
      resolve({ verdict: 'Accepted', stdout, stderr, runtimeMs });
    });

    proc.on('error', (err) => {
      clearTimeout(timer);
      resolve({ verdict: 'Runtime Error', stdout: '', stderr: err.message, runtimeMs: 0 });
    });
  });
}

module.exports = { executeJava, compileJava, runJava, cleanupJob };
