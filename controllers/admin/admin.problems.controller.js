'use strict';

const supabase = require('../../config/supabase');
const { success, error } = require('../../utils/response');

// GET /api/superUserAdmin/problems
const listProblems = async (req, res, next) => {
  try {
    const { search = '', visibility, page = 1, limit = 20 } = req.query;
    const from = (page - 1) * limit;

    let query = supabase
      .from('problems')
      .select('id, title, difficulty, visibility, total_submissions, total_accepted, acceptance_rate, created_at, problem_topics(topics(name))', { count: 'exact' })
      .order('created_at', { ascending: false })
      .range(from, from + parseInt(limit) - 1);

    if (visibility) query = query.eq('visibility', visibility);
    if (search)     query = query.ilike('title', `%${search}%`);

    const { data: problems = [], count } = await query;

    const formatted = problems.map(p => ({
      id:          p.id,
      title:       p.title,
      difficulty:  p.difficulty,
      status:      p.visibility,
      topics:      (p.problem_topics || []).map(pt => pt.topics?.name).filter(Boolean),
      submissions: p.total_submissions,
      accepted:    p.total_accepted,
      acceptance:  p.acceptance_rate,
      createdAt:   p.created_at,
    }));

    return success(res, { problems: formatted, total: count, page: parseInt(page) });
  } catch (err) { next(err); }
};

// GET /api/superUserAdmin/problems/:id (full data for editing)
const getProblem = async (req, res, next) => {
  try {
    const { data: problem } = await supabase
      .from('problems')
      .select('*, problem_topics(topics(id, name))')
      .eq('id', req.params.id)
      .single();

    if (!problem) return error(res, 'Problem not found.', 404);

    const { data: testCases = [] } = await supabase
      .from('test_cases')
      .select('*')
      .eq('problem_id', req.params.id)
      .order('is_sample', { ascending: false });

    return success(res, {
      problem: {
        ...problem,
        topics: (problem.problem_topics || []).map(pt => pt.topics),
        testCases,
      },
    });
  } catch (err) { next(err); }
};

// POST /api/superUserAdmin/problems
const createProblem = async (req, res, next) => {
  try {
    const {
      title, difficulty, statement, inputFormat, outputFormat,
      constraints, sampleCases, hints, starterCode, editorial,
      timeLimit, memoryLimit, maxOutputSize,
      ignoreTrailingSpaces, ignoreEmptyLines, caseSensitive,
      visibility, estimatedTime, tags, topics, testCases,
      className, methodName, returnType, parameters,
    } = req.body;

    const { data: problem, error: dbErr } = await supabase
      .from('problems')
      .insert({
        title, difficulty,
        statement,
        input_format:  inputFormat,
        output_format: outputFormat,
        constraints:   constraints  || [],
        sample_cases:  sampleCases  || [],
        hints:         hints        || [],
        starter_code:  starterCode,
        editorial,
        time_limit:    timeLimit    || 2,
        memory_limit:  memoryLimit  || 256,
        max_output_size: maxOutputSize || 64,
        ignore_trailing_spaces: ignoreTrailingSpaces !== false,
        ignore_empty_lines:     ignoreEmptyLines  || false,
        case_sensitive:         caseSensitive !== false,
        visibility:    visibility   || 'draft',
        estimated_time: estimatedTime,
        tags:          tags         || [],
        created_by:    req.admin.id,
        class_name:    className    || 'Solution',
        method_name:   methodName,
        return_type:   returnType,
        parameters:    parameters   || [],
      })
      .select('id')
      .single();

    if (dbErr) return error(res, `Problem creation failed: ${dbErr.message}`, 500);

    // Insert topics
    if (topics?.length) {
      const { data: topicRows = [] } = await supabase
        .from('topics')
        .select('id, name')
        .in('name', topics);

      await supabase.from('problem_topics').insert(
        topicRows.map(t => ({ problem_id: problem.id, topic_id: t.id }))
      );
    }

    // Insert test cases
    if (testCases?.length) {
      await supabase.from('test_cases').insert(
        testCases.map(tc => ({
          problem_id:      problem.id,
          input:           tc.input,
          expected_output: tc.output,
          weight:          tc.weight || 10,
          case_type:       tc.caseType || 'Normal',
          is_sample:       false,
        }))
      );
    }

    // Also insert sample cases as test_cases for judging
    if (sampleCases?.length) {
      await supabase.from('test_cases').insert(
        sampleCases.map(s => ({
          problem_id:      problem.id,
          input:           s.input,
          expected_output: s.output,
          weight:          5,
          case_type:       'Normal',
          is_sample:       true,
        }))
      );
    }

    return success(res, { id: problem.id }, 'Problem created', 201);
  } catch (err) { next(err); }
};

// PATCH /api/superUserAdmin/problems/:id
const updateProblem = async (req, res, next) => {
  try {
    const { id } = req.params;
    const allowed = [
      'title', 'difficulty', 'statement', 'input_format', 'output_format',
      'constraints', 'sample_cases', 'hints', 'starter_code', 'editorial',
      'time_limit', 'memory_limit', 'visibility', 'estimated_time', 'tags',
      'class_name', 'method_name', 'return_type', 'parameters',
    ];

    const fieldMap = {
      inputFormat: 'input_format', outputFormat: 'output_format',
      sampleCases: 'sample_cases', starterCode: 'starter_code',
      timeLimit: 'time_limit', memoryLimit: 'memory_limit',
      estimatedTime: 'estimated_time',
      className: 'class_name', methodName: 'method_name',
      returnType: 'return_type', parameters: 'parameters',
    };

    const updates = {};
    Object.keys(req.body).forEach(k => {
      const col = fieldMap[k] || k;
      if (allowed.includes(col)) updates[col] = req.body[k];
    });

    const { data: problem, error: dbErr } = await supabase
      .from('problems')
      .update(updates)
      .eq('id', id)
      .select('id, title, visibility')
      .single();

    if (dbErr) return error(res, `Problem update failed: ${dbErr.message}`, 500);

    // Update topics if provided
    if (req.body.topics !== undefined) {
      await supabase.from('problem_topics').delete().eq('problem_id', id);
      if (req.body.topics?.length) {
        const { data: topicRows = [] } = await supabase
          .from('topics')
          .select('id, name')
          .in('name', req.body.topics);
        await supabase.from('problem_topics').insert(
          topicRows.map(t => ({ problem_id: id, topic_id: t.id }))
        );
      }
    }

    // Update test cases if provided
    if (req.body.testCases !== undefined || req.body.sampleCases !== undefined) {
      await supabase.from('test_cases').delete().eq('problem_id', id);

      const hidden = req.body.testCases || [];
      if (hidden.length) {
        await supabase.from('test_cases').insert(
          hidden.map(tc => ({
            problem_id:      id,
            input:           tc.input,
            expected_output: tc.output,
            weight:          tc.weight || 10,
            case_type:       tc.caseType || 'Normal',
            is_sample:       false,
          }))
        );
      }

      const samples = req.body.sampleCases || req.body.samples || [];
      if (samples.length) {
        await supabase.from('test_cases').insert(
          samples.map(s => ({
            problem_id:      id,
            input:           s.input,
            expected_output: s.output,
            weight:          5,
            case_type:       'Normal',
            is_sample:       true,
          }))
        );
      }
    }

    return success(res, { problem }, 'Problem updated');
  } catch (err) { next(err); }
};

// DELETE /api/superUserAdmin/problems/:id
const deleteProblem = async (req, res, next) => {
  try {
    const { id } = req.params;

    // Verify problem exists
    const { data: existing } = await supabase
      .from('problems')
      .select('id')
      .eq('id', id)
      .maybeSingle();

    if (!existing) return error(res, 'Problem not found.', 404);

    // Explicitly remove all child references before deleting the problem.
    // Even though ON DELETE CASCADE is set in schema, Supabase PostgREST
    // may not reliably trigger cascades via the REST API layer.
    await supabase.from('daily_challenges').delete().eq('problem_id', id);
    await supabase.from('user_problem_status').delete().eq('problem_id', id);
    await supabase.from('user_problem_drafts').delete().eq('problem_id', id);
    await supabase.from('submissions').delete().eq('problem_id', id);
    await supabase.from('test_cases').delete().eq('problem_id', id);
    await supabase.from('problem_topics').delete().eq('problem_id', id);

    const { error: dbErr } = await supabase
      .from('problems')
      .delete()
      .eq('id', id);

    if (dbErr) return error(res, `Failed to delete problem: ${dbErr.message}`, 500);

    return success(res, {}, 'Problem deleted');
  } catch (err) { next(err); }
};

// PATCH /api/superUserAdmin/problems/:id/publish
const publishProblem = async (req, res, next) => {
  try {
    await supabase.from('problems').update({ visibility: 'published' }).eq('id', req.params.id);
    return success(res, {}, 'Problem published');
  } catch (err) { next(err); }
};

// PATCH /api/superUserAdmin/problems/:id/archive
const archiveProblem = async (req, res, next) => {
  try {
    await supabase.from('problems').update({ visibility: 'archived' }).eq('id', req.params.id);
    return success(res, {}, 'Problem archived');
  } catch (err) { next(err); }
};

module.exports = { listProblems, getProblem, createProblem, updateProblem, deleteProblem, publishProblem, archiveProblem };
