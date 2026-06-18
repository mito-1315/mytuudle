'use strict';

const supabase = require('../../config/supabase');
const { success, error } = require('../../utils/response');
const { getUserAnalytics } = require('../../services/analytics.service');

// GET /api/superUserAdmin/users?search=&page=1&limit=20
const listUsers = async (req, res, next) => {
  try {
    const { search = '', page = 1, limit = 20, status } = req.query;
    const from = (page - 1) * limit;

    let query = supabase
      .from('users')
      .select('id, first_name, last_name, username, email, department, year, streak, problems_solved, total_submissions, acceptance_rate, rating, status, last_active_date, created_at', { count: 'exact' })
      .order('created_at', { ascending: false })
      .range(from, from + parseInt(limit) - 1);

    if (search) {
      query = query.or(`first_name.ilike.%${search}%,last_name.ilike.%${search}%,username.ilike.%${search}%,email.ilike.%${search}%`);
    }
    if (status) query = query.eq('status', status);

    const { data: users = [], count } = await query;

    const formatted = users.map(u => ({
      id:          u.id,
      name:        `${u.first_name} ${u.last_name}`,
      username:    u.username,
      email:       u.email,
      dept:        u.department,
      year:        u.year,
      streak:      u.streak,
      solved:      u.problems_solved,
      submissions: u.total_submissions,
      acceptance:  u.acceptance_rate,
      rating:      u.rating,
      status:      u.status,
      lastActive:  u.last_active_date,
      joinedAt:    u.created_at,
    }));

    return success(res, { users: formatted, total: count, page: parseInt(page), limit: parseInt(limit) });
  } catch (err) { next(err); }
};

// GET /api/superUserAdmin/users/:id
const getUser = async (req, res, next) => {
  try {
    const { data: user } = await supabase
      .from('users')
      .select('*')
      .eq('id', req.params.id)
      .single();

    if (!user) return error(res, 'User not found.', 404);
    const { password_hash: _, ...safe } = user;
    return success(res, { user: safe });
  } catch (err) { next(err); }
};

// PATCH /api/superUserAdmin/users/:id/status
const updateUserStatus = async (req, res, next) => {
  try {
    const { status } = req.body;
    if (!['active', 'inactive', 'banned'].includes(status)) {
      return error(res, 'Invalid status.', 400);
    }

    const { data: user } = await supabase
      .from('users')
      .update({ status })
      .eq('id', req.params.id)
      .select('id, status')
      .single();

    return success(res, { user }, `User ${status}`);
  } catch (err) { next(err); }
};

// DELETE /api/superUserAdmin/users/:id
const deleteUser = async (req, res, next) => {
  try {
    await supabase.from('users').delete().eq('id', req.params.id);
    return success(res, {}, 'User deleted');
  } catch (err) { next(err); }
};

// GET /api/superUserAdmin/users/:id/analytics
const getUserAnalyticsHandler = async (req, res, next) => {
  try {
    const data = await getUserAnalytics(req.params.id, '3m');
    return success(res, data);
  } catch (err) { next(err); }
};

// GET /api/superUserAdmin/users/:id/history
const getUserHistory = async (req, res, next) => {
  try {
    const { data: statuses = [] } = await supabase
      .from('user_problem_status')
      .select(`
        status, attempts, best_runtime_ms, last_attempted_at, first_accepted_at,
        problems ( id, title, difficulty, problem_topics ( topics ( name ) ) )
      `)
      .eq('user_id', req.params.id)
      .order('last_attempted_at', { ascending: false });

    const history = statuses.map(s => ({
      challengeId: s.problems?.id,
      title:       s.problems?.title,
      difficulty:  s.problems?.difficulty,
      topics:      (s.problems?.problem_topics || []).map(pt => pt.topics?.name).filter(Boolean),
      status:      s.status,
      attempts:    s.attempts,
      bestRuntimeMs: s.best_runtime_ms,
      lastAttempted: s.last_attempted_at,
      firstAccepted: s.first_accepted_at,
    }));

    return success(res, { history });
  } catch (err) { next(err); }
};

// GET /api/superUserAdmin/users/:id/submissions?problemId=
const getUserSubmissions = async (req, res, next) => {
  try {
    const { problemId } = req.query;

    let query = supabase
      .from('submissions')
      .select('id, verdict, runtime_ms, submitted_at, code, test_results, language, problems(id, title, difficulty)')
      .eq('user_id', req.params.id)
      .eq('is_run', false)
      .order('submitted_at', { ascending: false })
      .limit(50);

    if (problemId) query = query.eq('problem_id', problemId);

    const { data: submissions = [] } = await query;

    return success(res, { submissions });
  } catch (err) { next(err); }
};

module.exports = {
  listUsers, getUser, updateUserStatus, deleteUser,
  getUserAnalyticsHandler, getUserHistory, getUserSubmissions,
};
