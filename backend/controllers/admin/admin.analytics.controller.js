'use strict';

const supabase = require('../../config/supabase');
const { success, error } = require('../../utils/response');

// GET /api/superUserAdmin/analytics/overview
const getOverview = async (req, res, next) => {
  try {
    const today = new Date().toISOString().split('T')[0];

    // 1. Total Users
    const { count: totalUsers } = await supabase
      .from('users')
      .select('*', { count: 'exact', head: true });

    // 2. Active Today
    const { count: activeToday } = await supabase
      .from('users')
      .select('*', { count: 'exact', head: true })
      .eq('last_active_date', today);

    // 3. Total Problems
    const { count: totalProblems } = await supabase
      .from('problems')
      .select('*', { count: 'exact', head: true });

    const { count: publishedProblems } = await supabase
      .from('problems')
      .select('*', { count: 'exact', head: true })
      .eq('visibility', 'published');

    // 4. Study Materials
    const { count: totalMaterials } = await supabase
      .from('study_materials')
      .select('*', { count: 'exact', head: true });

    const { count: scheduledMaterials } = await supabase
      .from('study_materials')
      .select('*', { count: 'exact', head: true })
      .not('scheduled_date', 'is', null);

    // 5. Submissions Today
    const { count: submissionsToday } = await supabase
      .from('submissions')
      .select('*', { count: 'exact', head: true })
      .gte('submitted_at', `${today}T00:00:00.000Z`);

    // 6. Accepted Submissions Today
    const { count: acceptedToday } = await supabase
      .from('submissions')
      .select('*', { count: 'exact', head: true })
      .gte('submitted_at', `${today}T00:00:00.000Z`)
      .eq('verdict', 'Accepted');

    // 7. Overall Accepted %
    const { count: totalSubmissions } = await supabase
      .from('submissions')
      .select('*', { count: 'exact', head: true });

    const { count: totalAccepted } = await supabase
      .from('submissions')
      .select('*', { count: 'exact', head: true })
      .eq('verdict', 'Accepted');

    const acceptedRate = totalSubmissions > 0
      ? ((totalAccepted / totalSubmissions) * 100).toFixed(1)
      : '0.0';

    return success(res, {
      totalUsers:        totalUsers || 0,
      activeToday:       activeToday || 0,
      totalProblems:     totalProblems || 0,
      publishedProblems: publishedProblems || 0,
      totalMaterials:    totalMaterials || 0,
      scheduledMaterials:scheduledMaterials || 0,
      submissionsToday:  submissionsToday || 0,
      acceptedToday:     acceptedToday || 0,
      acceptedRate:      acceptedRate + '%',
      serverStatus:      'Online',
    });
  } catch (err) { next(err); }
};

// GET /api/superUserAdmin/analytics/dau
const getDau = async (req, res, next) => {
  try {
    const daysOfWeek = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    const result = [];

    // Let's populate the last 7 days of activity logs/submissions/active users
    for (let i = 6; i >= 0; i--) {
      const date = new Date();
      date.setDate(date.getDate() - i);
      const dateStr = date.toISOString().split('T')[0];
      const dayName = daysOfWeek[date.getDay()];

      const { count } = await supabase
        .from('users')
        .select('*', { count: 'exact', head: true })
        .eq('last_active_date', dateStr);

      result.push({ day: dayName, users: count || 0 });
    }

    return success(res, { dau: result });
  } catch (err) { next(err); }
};

// GET /api/superUserAdmin/analytics/growth
const getGrowth = async (req, res, next) => {
  try {
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const result = [];
    const currentYear = new Date().getFullYear();

    // Fetch user signups grouped by month for the current year
    for (let m = 0; m < 12; m++) {
      const monthStart = new Date(currentYear, m, 1).toISOString();
      const monthEnd = new Date(currentYear, m + 1, 0, 23, 59, 59).toISOString();

      const { count } = await supabase
        .from('users')
        .select('*', { count: 'exact', head: true })
        .gte('created_at', monthStart)
        .lte('created_at', monthEnd);

      result.push({ month: months[m], users: count || 0 });
    }

    // Cumulative sum representation
    let cumulative = 0;
    const growth = result.map(r => {
      cumulative += r.users;
      return { month: r.month, users: cumulative };
    });

    return success(res, { growth });
  } catch (err) { next(err); }
};

// GET /api/superUserAdmin/analytics/problems
const getProblemStats = async (req, res, next) => {
  try {
    const { count: easyCount } = await supabase
      .from('problems')
      .select('*', { count: 'exact', head: true })
      .eq('difficulty', 'Easy');

    const { count: mediumCount } = await supabase
      .from('problems')
      .select('*', { count: 'exact', head: true })
      .eq('difficulty', 'Medium');

    const { count: hardCount } = await supabase
      .from('problems')
      .select('*', { count: 'exact', head: true })
      .eq('difficulty', 'Hard');

    const { count: totalCount } = await supabase
      .from('problems')
      .select('*', { count: 'exact', head: true });

    return success(res, {
      total:  totalCount || 0,
      easy:   easyCount || 0,
      medium: mediumCount || 0,
      hard:   (totalCount - easyCount - mediumCount) || 0,
    });
  } catch (err) { next(err); }
};

// GET /api/superUserAdmin/analytics/submissions
const getSubmissionStats = async (req, res, next) => {
  try {
    const verdicts = ['Accepted', 'Wrong Answer', 'Compilation Error', 'Runtime Error', 'Time Limit Exceeded', 'Memory Limit Exceeded'];
    const stats = {};

    for (const v of verdicts) {
      const { count } = await supabase
        .from('submissions')
        .select('*', { count: 'exact', head: true })
        .eq('verdict', v);
      stats[v] = count || 0;
    }

    return success(res, { stats });
  } catch (err) { next(err); }
};

module.exports = {
  getOverview,
  getDau,
  getGrowth,
  getProblemStats,
  getSubmissionStats,
};
