'use strict';

const supabase = require('../config/supabase');
const { success, error } = require('../utils/response');

// GET /api/challenges?date=YYYY-MM-DD
const getChallenges = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const date   = req.query.date || new Date().toISOString().split('T')[0];

    const { data: rows = [] } = await supabase
      .from('daily_challenges')
      .select('order_index, problems(id, title, difficulty, problem_topics(topics(name)))')
      .eq('assigned_date', date)
      .order('order_index');

    const problemIds = rows.map(r => r.problems?.id).filter(Boolean);

    const { data: statuses = [] } = problemIds.length
      ? await supabase.from('user_problem_status')
          .select('problem_id, status, attempts, best_runtime_ms')
          .eq('user_id', userId)
          .in('problem_id', problemIds)
      : { data: [] };

    const statusMap = Object.fromEntries(statuses.map(s => [s.problem_id, s]));

    const challenges = rows.map(row => {
      const p  = row.problems;
      const ps = statusMap[p?.id] || {};
      return {
        id:         p?.id,
        title:      p?.title,
        difficulty: p?.difficulty,
        topics:     (p?.problem_topics || []).map(pt => pt.topics?.name).filter(Boolean),
        status:     ps.status || 'not_started',
        attempts:   ps.attempts || 0,
        bestRuntime: ps.best_runtime_ms,
      };
    });

    return success(res, { date, challenges });
  } catch (err) { next(err); }
};

// GET /api/challenges/dates — available dates for calendar navigation
const getDates = async (req, res, next) => {
  try {
    const { data: rows = [] } = await supabase
      .from('daily_challenges')
      .select('assigned_date')
      .order('assigned_date', { ascending: false })
      .limit(90);

    const dates = [...new Set(rows.map(r => r.assigned_date))];
    return success(res, { dates });
  } catch (err) { next(err); }
};

module.exports = { getChallenges, getDates };
