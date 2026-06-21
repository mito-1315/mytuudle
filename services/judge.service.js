'use strict';

const { executeJava, compileJava, runJava, cleanupJob } = require('./java.executor');
const supabase = require('../config/supabase');
const { updateStreak } = require('./streak.service');
const logger = require('../utils/logger');

/**
 * Normalise output based on problem comparison settings.
 */
function normalise(str, { ignoreTrailingSpaces, ignoreEmptyLines, caseSensitive }) {
  let out = str;

  if (ignoreTrailingSpaces) {
    out = out.split('\n').map(l => l.trimEnd()).join('\n');
  }
  if (ignoreEmptyLines) {
    out = out.split('\n').filter(l => l.trim() !== '').join('\n');
  }
  if (!caseSensitive) {
    out = out.toLowerCase();
  }

  return out.trim();
}

/**
 * Checks deep equality of JS objects, ignoring properties order and float precision.
 */
function deepEqual(a, b) {
  if (a === b) return true;
  if (typeof a !== typeof b) return false;

  if (typeof a === 'number' && typeof b === 'number') {
    return Math.abs(a - b) < 1e-5;
  }

  if (a && b && typeof a === 'object') {
    if (Array.isArray(a)) {
      if (!Array.isArray(b) || a.length !== b.length) return false;
      for (let i = 0; i < a.length; i++) {
        if (!deepEqual(a[i], b[i])) return false;
      }
      return true;
    }

    const keysA = Object.keys(a);
    const keysB = Object.keys(b);
    if (keysA.length !== keysB.length) return false;
    for (const k of keysA) {
      if (!Object.prototype.hasOwnProperty.call(b, k)) return false;
      if (!deepEqual(a[k], b[k])) return false;
    }
    return true;
  }

  return false;
}

/**
 * Compares actual stdout JSON from the Java wrapper against the expected output JSON.
 */
function compareOutputs(actual, expected, returnType) {
  if (!actual) return false;
  try {
    const actObj = JSON.parse(actual.trim());
    const expObj = JSON.parse(expected.trim());
    return deepEqual(actObj, expObj);
  } catch (e) {
    // String fallback if either side fails JSON parsing
    const normActual = actual.trim().replace(/\r/g, '');
    const normExpected = expected.trim().replace(/\r/g, '');
    return normActual === normExpected;
  }
}

/**
 * Converts a JSON value to its Java source code initialization literal.
 */
function toJavaLiteral(val, type) {
  const cleanType = type.replace(/\s+/g, '');

  if (val === null || val === undefined) {
    if (cleanType === 'int') return '0';
    if (cleanType === 'long') return '0L';
    if (cleanType === 'float') return '0.0f';
    if (cleanType === 'double') return '0.0';
    if (cleanType === 'boolean') return 'false';
    if (cleanType === 'char') return `'\\0'`;
    return 'null';
  }

  if (cleanType === 'int') {
    return parseInt(val, 10).toString();
  }
  if (cleanType === 'long') {
    return parseInt(val, 10).toString() + 'L';
  }
  if (cleanType === 'float') {
    return parseFloat(val).toString() + 'f';
  }
  if (cleanType === 'double') {
    return parseFloat(val).toString();
  }
  if (cleanType === 'boolean') {
    return val ? 'true' : 'false';
  }
  if (cleanType === 'char') {
    const charStr = String(val);
    const charEscaped = charStr === "'" ? "\\'" : (charStr === "\\" ? "\\\\" : charStr);
    return `'${charEscaped}'`;
  }
  if (cleanType === 'String') {
    return JSON.stringify(val);
  }

  // Arrays
  if (cleanType.endsWith('[]')) {
    const elemType = type.slice(0, -2);
    if (!Array.isArray(val)) {
      return `new ${elemType}[0]`;
    }
    const items = val.map(item => toJavaLiteral(item, elemType)).join(', ');
    return `new ${elemType}[]{${items}}`;
  }

  // Lists (e.g. List<Integer>, List<List<Integer>>)
  if (cleanType.startsWith('List<') && cleanType.endsWith('>')) {
    const innerType = type.trim().substring(5, type.trim().length - 1);
    if (!Array.isArray(val)) {
      return `new java.util.ArrayList<>()`;
    }
    const items = val.map(item => toJavaLiteral(item, innerType)).join(', ');
    if (items.length === 0) {
      return `new java.util.ArrayList<>()`;
    }
    return `new java.util.ArrayList<>(java.util.Arrays.asList(${items}))`;
  }

  return JSON.stringify(val);
}

/**
 * Parses a raw string input into a specific Javascript value based on its Java type.
 */
function parseSingleValue(raw, type) {
  const str = raw.trim();
  const cleanType = type.replace(/\s+/g, '');

  if (cleanType === 'int' || cleanType === 'long') {
    return parseInt(str, 10) || 0;
  }
  if (cleanType === 'float' || cleanType === 'double') {
    return parseFloat(str) || 0.0;
  }
  if (cleanType === 'boolean') {
    return str.toLowerCase() === 'true' || str === '1';
  }
  if (cleanType === 'char') {
    return str.length > 0 ? str[0] : '\0';
  }
  if (cleanType === 'String') {
    if (str.startsWith('"') && str.endsWith('"') && str.length >= 2) {
      try {
        return JSON.parse(str);
      } catch (e) {
        return str.slice(1, -1);
      }
    }
    return str;
  }

  // 1D Arrays (e.g. int[], String[])
  if (cleanType.endsWith('[]') && !cleanType.includes('[][]')) {
    const elemType = type.slice(0, -2);
    try {
      const parsed = JSON.parse(str);
      if (Array.isArray(parsed)) return parsed;
    } catch (e) {}

    // Otherwise split by spaces/newlines
    const tokens = str.split(/\s+/).filter(t => t.length > 0);
    if (tokens.length === 0) return [];

    // Check size prefix convention (e.g. "3\n3 0 1")
    if (elemType === 'int' || elemType === 'long' || elemType === 'float' || elemType === 'double') {
      const firstNum = parseFloat(tokens[0]);
      if (!isNaN(firstNum) && firstNum === tokens.length - 1) {
        tokens.shift(); // Remove size prefix
      }
    }

    return tokens.map(t => parseSingleValue(t, elemType));
  }

  try {
    return JSON.parse(str);
  } catch (e) {
    return str;
  }
}

/**
 * Parses test case input by detecting if it is JSON object, otherwise mapping to parameters.
 */
function parseTestCaseInput(inputStr, params) {
  const values = {};
  if (!inputStr) {
    params.forEach(p => { values[p.name] = null; });
    return values;
  }

  try {
    const parsed = JSON.parse(inputStr);
    if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
      let matchAll = true;
      params.forEach(p => {
        if (parsed[p.name] === undefined) matchAll = false;
      });
      if (matchAll) {
        params.forEach(p => {
          values[p.name] = parsed[p.name];
        });
        return values;
      }
    }
  } catch (e) {}

  if (params.length === 1) {
    const p = params[0];
    values[p.name] = parseSingleValue(inputStr, p.type);
    return values;
  }

  let lines = inputStr.trim().split(/\r?\n/);
  if (lines.length < params.length) {
    const spaceTokens = inputStr.trim().split(/\s+/).filter(t => t.length > 0);
    if (spaceTokens.length >= params.length) {
      lines = spaceTokens;
    }
  }
  params.forEach((p, idx) => {
    const rawVal = lines[idx] !== undefined ? lines[idx] : '';
    values[p.name] = parseSingleValue(rawVal, p.type);
  });

  return values;
}

/**
 * Generates the wrapper test harness Java code.
 */
function generateWrapperCode(problem, testCases) {
  const className = problem.class_name || 'Solution';
  const methodName = problem.method_name;
  const returnType = problem.return_type;
  const params = problem.parameters || [];

  let casesCode = '';
  for (let i = 0; i < testCases.length; i++) {
    const tc = testCases[i];
    const parsedInputs = parseTestCaseInput(tc.input, params);

    let paramDeclarations = '';
    const argNames = [];
    params.forEach(p => {
      const val = parsedInputs[p.name];
      const lit = toJavaLiteral(val, p.type);
      paramDeclarations += `        ${p.type} ${p.name} = ${lit};\n`;
      argNames.push(p.name);
    });

    let callCode = '';
    if (returnType === 'void') {
      const firstArg = argNames[0] || '';
      callCode = `        solver.${methodName}(${argNames.join(', ')});
        System.out.print(serialize(${firstArg}));`;
    } else {
      callCode = `        ${returnType} res = solver.${methodName}(${argNames.join(', ')});
        System.out.print(serialize(res));`;
    }

    casesCode += `      case ${i}: {\n${paramDeclarations}${callCode}\n        break;\n      }\n`;
  }

  return `import java.util.*;
import java.io.*;
import java.math.*;

public class SolutionWrapper {
    public static String serialize(Object obj) {
        if (obj == null) return "null";
        if (obj instanceof String) {
            return "\\"" + escapeJson((String) obj) + "\\"";
        }
        if (obj instanceof Character) {
            return "\\"" + escapeJson(obj.toString()) + "\\"";
        }
        if (obj instanceof Boolean || obj instanceof Number) {
            return obj.toString();
        }
        if (obj instanceof List) {
            List<?> list = (List<?>) obj;
            StringBuilder sb = new StringBuilder();
            sb.append("[");
            for (int i = 0; i < list.size(); i++) {
                sb.append(serialize(list.get(i)));
                if (i < list.size() - 1) sb.append(",");
            }
            sb.append("]");
            return sb.toString();
        }
        if (obj.getClass().isArray()) {
            StringBuilder sb = new StringBuilder();
            sb.append("[");
            int length = java.lang.reflect.Array.getLength(obj);
            for (int i = 0; i < length; i++) {
                sb.append(serialize(java.lang.reflect.Array.get(obj, i)));
                if (i < length - 1) sb.append(",");
            }
            sb.append("]");
            return sb.toString();
        }
        return "\\"" + escapeJson(obj.toString()) + "\\"";
    }

    private static String escapeJson(String str) {
        if (str == null) return "";
        StringBuilder sb = new StringBuilder();
        for (int i = 0; i < str.length(); i++) {
            char ch = str.charAt(i);
            switch (ch) {
                case '"': sb.append("\\\\\\\""); break;
                case '\\\\': sb.append("\\\\\\\\"); break;
                case '\\b': sb.append("\\\\b"); break;
                case '\\f': sb.append("\\\\f"); break;
                case '\\n': sb.append("\\\\n"); break;
                case '\\r': sb.append("\\\\r"); break;
                case '\\t': sb.append("\\\\t"); break;
                default:
                    if (ch < ' ') {
                        String t = "000" + Integer.toHexString(ch);
                        sb.append("\\\\u" + t.substring(t.length() - 4));
                    } else {
                        sb.append(ch);
                    }
            }
        }
        return sb.toString();
    }

    public static void main(String[] args) {
        if (args.length == 0) {
            System.err.println("No test case index provided");
            System.exit(1);
        }
        int testCaseIndex = Integer.parseInt(args[0]);
        ${className} solver = new ${className}();
        
        switch (testCaseIndex) {
${casesCode}
            default:
                System.err.println("Invalid test case index: " + testCaseIndex);
                System.exit(1);
        }
    }
}
`;
}

/**
 * Run code against a single input, return the result (for "Run" button).
 */
async function runCode({ code, stdin, problem }) {
  const className = problem.class_name || 'Solution';
  const methodName = problem.method_name;

  if (!methodName) {
    // Fallback to legacy raw execution
    const result = await executeJava({
      code,
      stdin,
      timeLimit:   problem.time_limit   || 2,
      memoryLimit: problem.memory_limit || 256,
    });

    return {
      verdict:   result.verdict,
      stdout:    result.stdout,
      stderr:    result.stderr,
      runtimeMs: result.runtimeMs,
    };
  }

  // Construct mock testcase
  const mockTestCase = {
    input: stdin,
    expected_output: '',
    is_sample: true,
    case_type: 'Normal',
  };

  const wrapperCode = generateWrapperCode(problem, [mockTestCase]);
  const compResult = await compileJava({ code, className, wrapperCode });

  if (!compResult.success) {
    return {
      verdict: 'Compilation Error',
      stdout: '',
      stderr: compResult.error,
      runtimeMs: 0,
    };
  }

  const result = await runJava({
    jobDir: compResult.jobDir,
    testCaseIndex: 0,
    timeLimit: problem.time_limit || 2,
    memoryLimit: problem.memory_limit || 256,
  });

  cleanupJob(compResult.jobDir);

  return {
    verdict: result.verdict,
    stdout: result.stdout,
    stderr: result.stderr,
    runtimeMs: result.runtimeMs,
  };
}

/**
 * Judge a full submission against all test cases.
 * Updates submissions, user_problem_status, and user stats.
 */
async function judgeSubmission({ code, problem, testCases, userId }) {
  const className = problem.class_name || 'Solution';
  const methodName = problem.method_name;

  // Fallback to legacy console-based execution if method_name is missing
  if (!methodName) {
    const settings = {
      ignoreTrailingSpaces: problem.ignore_trailing_spaces,
      ignoreEmptyLines:     problem.ignore_empty_lines,
      caseSensitive:        problem.case_sensitive,
    };

    let finalVerdict = 'Accepted';
    const testResults = [];
    let totalRuntimeMs = 0;

    for (const tc of testCases) {
      const result = await executeJava({
        code,
        stdin:       tc.input,
        timeLimit:   problem.time_limit,
        memoryLimit: problem.memory_limit,
      });

      const expected = normalise(tc.expected_output, settings);
      const actual   = normalise(result.stdout,       settings);

      let tcVerdict = result.verdict;
      if (tcVerdict === 'Accepted') {
        tcVerdict = (actual === expected) ? 'Accepted' : 'Wrong Answer';
      }

      totalRuntimeMs += result.runtimeMs;

      testResults.push({
        id:        tc.id,
        caseType:  tc.case_type,
        status:    tcVerdict === 'Accepted' ? 'Passed' : 'Failed',
        verdict:   tcVerdict,
        input:     tc.input,
        expected:  tc.expected_output,
        actual:    result.stdout.trim(),
        timeMs:    result.runtimeMs,
        isSample:  tc.is_sample,
      });

      if (tcVerdict !== 'Accepted' && finalVerdict === 'Accepted') {
        finalVerdict = tcVerdict;
      }
    }

    const runtimeMs  = testResults.find(t => t.status === 'Passed')?.timeMs || totalRuntimeMs;
    const passedCount = testResults.filter(t => t.status === 'Passed').length;

    const { data: submission } = await supabase
      .from('submissions')
      .insert({
        user_id:      userId,
        problem_id:   problem.id,
        code,
        language:     'Java',
        verdict:      finalVerdict,
        runtime_ms:   runtimeMs,
        test_results: testResults,
        is_run:       false,
        passed_cases: passedCount,
        total_cases:  testCases.length,
      })
      .select('id')
      .single();

    return processSubmissionResult(submission, finalVerdict, runtimeMs, passedCount, testCases, userId, problem, testResults);
  }

  // LeetCode-style wrapper compilation
  const wrapperCode = generateWrapperCode(problem, testCases);
  const compResult = await compileJava({ code, className, wrapperCode });

  if (!compResult.success) {
    const finalVerdict = 'Compilation Error';
    const testResults = testCases.map(tc => ({
      id:        tc.id,
      caseType:  tc.case_type,
      status:    'Failed',
      verdict:   'Compilation Error',
      input:     tc.input,
      expected:  tc.expected_output,
      actual:    '',
      timeMs:    0,
    }));

    const { data: submission } = await supabase
      .from('submissions')
      .insert({
        user_id:      userId,
        problem_id:   problem.id,
        code,
        language:     'Java',
        verdict:      finalVerdict,
        runtime_ms:   0,
        test_results: testResults,
        is_run:       false,
        passed_cases: 0,
        total_cases:  testCases.length,
      })
      .select('id')
      .single();

    return {
      verdict: finalVerdict,
      runtimeMs: 0,
      passedCases: 0,
      totalCases: testCases.length,
      testResults,
      submissionId: submission?.id,
      error: compResult.error,
    };
  }

  const jobDir = compResult.jobDir;
  let finalVerdict = 'Accepted';
  const testResults = [];
  let totalRuntimeMs = 0;

  for (let i = 0; i < testCases.length; i++) {
    const tc = testCases[i];
    const result = await runJava({
      jobDir,
      testCaseIndex: i,
      timeLimit:   problem.time_limit || 2,
      memoryLimit: problem.memory_limit || 256,
    });

    let tcVerdict = result.verdict;
    if (tcVerdict === 'Accepted') {
      const isCorrect = compareOutputs(result.stdout, tc.expected_output, problem.return_type);
      tcVerdict = isCorrect ? 'Accepted' : 'Wrong Answer';
    }

    totalRuntimeMs += result.runtimeMs;

    testResults.push({
      id:        tc.id,
      caseType:  tc.case_type,
      status:    tcVerdict === 'Accepted' ? 'Passed' : 'Failed',
      verdict:   tcVerdict,
      input:     tc.input,
      expected:  tc.expected_output,
      actual:    result.stdout.trim(),
      timeMs:    result.runtimeMs,
      isSample:  tc.is_sample,
    });

    if (tcVerdict !== 'Accepted' && finalVerdict === 'Accepted') {
      finalVerdict = tcVerdict;
    }
  }

  cleanupJob(jobDir);

  const runtimeMs  = testResults.find(t => t.status === 'Passed')?.timeMs || Math.round(totalRuntimeMs / testCases.length);
  const passedCount = testResults.filter(t => t.status === 'Passed').length;

  const { data: submission } = await supabase
    .from('submissions')
    .insert({
      user_id:      userId,
      problem_id:   problem.id,
      code,
      language:     'Java',
      verdict:      finalVerdict,
      runtime_ms:   runtimeMs,
      test_results: testResults,
      is_run:       false,
      passed_cases: passedCount,
      total_cases:  testCases.length,
    })
    .select('id')
    .single();

  return processSubmissionResult(submission, finalVerdict, runtimeMs, passedCount, testCases, userId, problem, testResults);
}

/**
 * Handles database updates and aggregates after submission judging completes.
 */
async function processSubmissionResult(submission, finalVerdict, runtimeMs, passedCount, testCases, userId, problem, testResults) {
  const isAccepted = finalVerdict === 'Accepted';
  const now = new Date().toISOString();

  const { data: existing } = await supabase
    .from('user_problem_status')
    .select('attempts, status, first_accepted_at')
    .eq('user_id', userId)
    .eq('problem_id', problem.id)
    .single();

  const upsertData = {
    user_id:           userId,
    problem_id:        problem.id,
    status:            isAccepted ? 'accepted' : (existing?.status === 'accepted' ? 'accepted' : 'attempted'),
    attempts:          (existing?.attempts || 0) + 1,
    last_attempted_at: now,
    ...(isAccepted && !existing?.first_accepted_at && { first_accepted_at: now }),
    ...(isAccepted && { best_runtime_ms: runtimeMs }),
  };

  await supabase.from('user_problem_status').upsert(upsertData, { onConflict: 'user_id,problem_id' });

  try {
    await supabase.rpc('increment_problem_stats', {
      p_id:       problem.id,
      p_accepted: isAccepted ? 1 : 0,
    });
  } catch (_) {}

  if (isAccepted && !existing?.first_accepted_at) {
    try {
      await supabase.rpc('increment_user_solved', { u_id: userId });
    } catch (_) {}
    await updateStreak(userId);
  }

  try {
    await supabase.from('activity_logs').insert({
      user_id: userId,
      action:  'submission',
      metadata: { problem_id: problem.id, verdict: finalVerdict },
    });
  } catch (_) {}

  const actualTestResults = testResults || [];

  return {
    verdict:      finalVerdict,
    runtimeMs,
    passedCases:  passedCount,
    totalCases:   testCases.length,
    testResults:  testCases.map((tc, idx) => {
      const match = actualTestResults.find(tr => tr.id === tc.id);
      return match || {
        id: tc.id,
        caseType: tc.case_type,
        status: 'Failed',
        verdict: finalVerdict,
        input: tc.input,
        expected: tc.expected_output,
        actual: '',
        timeMs: 0,
        isSample: tc.is_sample,
      };
    }),
    submissionId: submission?.id,
  };
}

module.exports = { runCode, judgeSubmission };
