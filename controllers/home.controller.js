'use strict';

const supabase = require('../config/supabase');
const { success, error } = require('../utils/response');

// GET /api/home/daily
const getDaily = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const today  = req.query.date || new Date().toISOString().split('T')[0];

    // 1. Today's concept (study material)
    const { data: assignment } = await supabase
      .from('daily_assignments')
      .select('study_material_id, study_materials(id, title, difficulty, description, read_time)')
      .eq('assigned_date', today)
      .maybeSingle();

    // 2. Today's challenges
    const { data: challengeRows = [] } = await supabase
      .from('daily_challenges')
      .select('order_index, problems(id, title, difficulty, problem_topics(topics(name)))')
      .eq('assigned_date', today)
      .order('order_index');

    const problemIds = challengeRows.map(c => c.problems?.id).filter(Boolean);

    // 3. User status for today's problems
    const { data: statuses = [] } = problemIds.length
      ? await supabase.from('user_problem_status')
          .select('problem_id, status, attempts')
          .eq('user_id', userId)
          .in('problem_id', problemIds)
      : { data: [] };

    const statusMap = Object.fromEntries(statuses.map(s => [s.problem_id, s]));

    const challenges = challengeRows.map(row => {
      const p   = row.problems;
      const ps  = statusMap[p?.id] || {};
      return {
        id:         p?.id,
        title:      p?.title,
        difficulty: p?.difficulty,
        topics:     (p?.problem_topics || []).map(pt => pt.topics?.name).filter(Boolean),
        status:     ps.status || 'not_started',
        attempts:   ps.attempts || 0,
      };
    });

    // 4. User streak + progress
    const { data: user } = await supabase
      .from('users')
      .select('streak, longest_streak, problems_solved, xp, rating')
      .eq('id', userId)
      .single();

    const solved   = challenges.filter(c => c.status === 'accepted').length;
    const total    = challenges.length;

    return success(res, {
      date: today,
      studyMaterial: assignment?.study_materials || null,
      challenges,
      progress: { solved, total },
      streak:   user?.streak || 0,
      longestStreak: user?.longest_streak || 0,
      problemsSolved: user?.problems_solved || 0,
      xp: user?.xp || 0,
      rating: user?.rating || 1200,
    });
  } catch (err) { next(err); }
};

module.exports = { getDaily };
