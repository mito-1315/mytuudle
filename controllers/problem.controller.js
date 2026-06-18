'use strict';

const supabase = require('../config/supabase');
const { success, error } = require('../utils/response');

// GET /api/problems/:id
const getProblem = async (req, res, next) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;

    const { data: problem, error: dbErr } = await supabase
      .from('problems')
      .select(`
        id, title, difficulty, statement, input_format, output_format,
        constraints, sample_cases, hints, starter_code,
        time_limit, memory_limit, tags, estimated_time,
        class_name, method_name, return_type, parameters,
        problem_topics ( topics ( name ) )
      `)
      .eq('id', id)
      .eq('visibility', 'published')
      .single();

    if (dbErr || !problem) return error(res, 'Problem not found.', 404);

    // User's status on this problem
    const { data: status } = await supabase
      .from('user_problem_status')
      .select('status, attempts, best_runtime_ms')
      .eq('user_id', userId)
      .eq('problem_id', id)
      .maybeSingle();

    const topics = (problem.problem_topics || []).map(pt => pt.topics?.name).filter(Boolean);

    return success(res, {
      problem: {
        id:           problem.id,
        title:        problem.title,
        difficulty:   problem.difficulty,
        statement:    problem.statement,
        inputFormat:  problem.input_format,
        outputFormat: problem.output_format,
        constraints:  problem.constraints,
        sampleCases:  problem.sample_cases,
        hints:        problem.hints,
        starterCode:  problem.starter_code || getDefaultStarter(),
        timeLimit:    problem.time_limit,
        memoryLimit:  problem.memory_limit,
        tags:         problem.tags,
        estimatedTime: problem.estimated_time,
        className:    problem.class_name,
        methodName:   problem.method_name,
        returnType:   problem.return_type,
        parameters:    problem.parameters,
        topics,
      },
      userStatus: status || { status: 'not_started', attempts: 0 },
    });
  } catch (err) { next(err); }
};

// GET /api/problems?search=&difficulty=&topic=&page=1&limit=20
const listProblems = async (req, res, next) => {
  try {
    const { search = '', difficulty, page = 1, limit = 20 } = req.query;
    const userId = req.user.id;

    let query = supabase
      .from('problems')
      .select('id, title, difficulty, tags, total_submissions, acceptance_rate, problem_topics(topics(name))', { count: 'exact' })
      .eq('visibility', 'published')
      .range((page - 1) * limit, page * limit - 1);

    if (difficulty) query = query.eq('difficulty', difficulty);
    if (search)     query = query.ilike('title', `%${search}%`);

    const { data: problems = [], count } = await query;

    const ids = problems.map(p => p.id);
    const { data: statuses = [] } = ids.length
      ? await supabase.from('user_problem_status')
          .select('problem_id, status')
          .eq('user_id', userId)
          .in('problem_id', ids)
      : { data: [] };

    const statusMap = Object.fromEntries(statuses.map(s => [s.problem_id, s.status]));

    const formatted = problems.map(p => ({
      id:           p.id,
      title:        p.title,
      difficulty:   p.difficulty,
      topics:       (p.problem_topics || []).map(pt => pt.topics?.name).filter(Boolean),
      totalSubmissions: p.total_submissions,
      acceptanceRate:   p.acceptance_rate,
      status:       statusMap[p.id] || 'not_started',
    }));

    return success(res, { problems: formatted, total: count, page: parseInt(page), limit: parseInt(limit) });
  } catch (err) { next(err); }
};

function getDefaultStarter() {
  return `import java.util.*;
import java.io.*;

public class Solution {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        // Write your solution here
    }
}`;
}

module.exports = { getProblem, listProblems };
