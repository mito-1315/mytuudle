'use strict';

const supabase   = require('../config/supabase');
const { runCode, judgeSubmission } = require('../services/judge.service');
const { success, error } = require('../utils/response');

// POST /api/submissions/run
const run = async (req, res, next) => {
  try {
    const { problemId, code, stdin = '' } = req.body;
    if (!problemId || !code) return error(res, 'problemId and code are required.', 400);

    const { data: problem } = await supabase
      .from('problems')
      .select('id, time_limit, memory_limit, sample_cases, class_name, method_name, return_type, parameters')
      .eq('id', problemId)
      .eq('visibility', 'published')
      .single();

    if (!problem) return error(res, 'Problem not found.', 404);

    // Determine input to use: custom or first sample
    const input = stdin || problem.sample_cases?.[0]?.input || '';

    const result = await runCode({ code, stdin: input, problem });

    try {
      await supabase.from('submissions').insert({
        user_id:    req.user.id,
        problem_id: problemId,
        code,
        language:   'Java',
        verdict:    result.verdict,
        runtime_ms: result.runtimeMs,
        is_run:     true,
      });
    } catch (_) {}

    return success(res, {
      verdict:   result.verdict,
      stdout:    result.stdout,
      stderr:    result.stderr,
      runtimeMs: result.runtimeMs,
    });
  } catch (err) { next(err); }
};

// POST /api/submissions/submit
const submit = async (req, res, next) => {
  try {
    const { problemId, code } = req.body;
    if (!problemId || !code) return error(res, 'problemId and code are required.', 400);

    const { data: problem } = await supabase
      .from('problems')
      .select('id, title, time_limit, memory_limit, ignore_trailing_spaces, ignore_empty_lines, case_sensitive, class_name, method_name, return_type, parameters')
      .eq('id', problemId)
      .eq('visibility', 'published')
      .single();

    if (!problem) return error(res, 'Problem not found.', 404);

    // Fetch all test cases
    const { data: testCases = [] } = await supabase
      .from('test_cases')
      .select('id, input, expected_output, weight, case_type, is_sample')
      .eq('problem_id', problemId)
      .order('is_sample', { ascending: false }); // sample first

    if (testCases.length === 0) {
      return error(res, 'No test cases configured for this problem.', 500);
    }

    const result = await judgeSubmission({
      code,
      problem,
      testCases,
      userId: req.user.id,
    });

    const sanitizedResults = (result.testResults || []).map(tr => ({
      ...tr,
      input: tr.isSample ? tr.input : '(hidden)',
      expected: tr.isSample ? tr.expected : '(hidden)',
      actual: tr.isSample ? tr.actual : '(hidden)',
    }));
    const sanitizedResult = { ...result, testResults: sanitizedResults };

    return success(res, sanitizedResult, result.verdict === 'Accepted' ? '🎉 Accepted!' : result.verdict);
  } catch (err) { next(err); }
};

// GET /api/submissions/history/:problemId
const getHistory = async (req, res, next) => {
  try {
    const { problemId } = req.params;
    const userId = req.user.id;

    const { data: submissions = [] } = await supabase
      .from('submissions')
      .select('id, verdict, runtime_ms, submitted_at, test_results, code, is_run')
      .eq('user_id', userId)
      .eq('problem_id', problemId)
      .eq('is_run', false)
      .order('submitted_at', { ascending: false })
      .limit(20);

    const formatted = submissions.map(s => {
      const sanitizedResults = (s.test_results || []).map(tr => ({
        ...tr,
        input: tr.isSample ? tr.input : '(hidden)',
        expected: tr.isSample ? tr.expected : '(hidden)',
        actual: tr.isSample ? tr.actual : '(hidden)',
      }));
      return {
        id:           s.id,
        verdict:      s.verdict,
        runtimeMs:    s.runtime_ms,
        submittedAt:  s.submitted_at,
        testResults:  sanitizedResults,
        code:         s.code,
      };
    });

    return success(res, { submissions: formatted });
  } catch (err) { next(err); }
};

module.exports = { run, submit, getHistory };
