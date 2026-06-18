'use strict';

const supabase = require('../config/supabase');

/**
 * Get full analytics for a user with date range.
 * @param {string} userId
 * @param {string} range — 'today' | '7d' | '30d' | '3m'
 */
async function getUserAnalytics(userId, range = '30d') {
  const startDate = getRangeStart(range);

  // Submissions in range
  const { data: submissions = [] } = await supabase
    .from('submissions')
    .select('verdict, submitted_at, problem_id')
    .eq('user_id', userId)
    .eq('is_run', false)
    .gte('submitted_at', startDate.toISOString())
    .order('submitted_at', { ascending: true });

  // All accepted problems with topics
  const { data: statuses = [] } = await supabase
    .from('user_problem_status')
    .select(`
      status, attempts, best_runtime_ms,
      problems ( id, difficulty, problem_topics ( topics ( name ) ) )
    `)
    .eq('user_id', userId);

  const accepted  = statuses.filter(s => s.status === 'accepted');
  const attempted = statuses.filter(s => s.status === 'attempted');

  // Difficulty distribution
  const diffCount = { Easy: 0, Medium: 0, Hard: 0 };
  accepted.forEach(s => {
    const d = s.problems?.difficulty;
    if (d) diffCount[d] = (diffCount[d] || 0) + 1;
  });

  // Topic mastery
  const topicMap = {};
  accepted.forEach(s => {
    const pts = s.problems?.problem_topics || [];
    pts.forEach(pt => {
      const name = pt.topics?.name;
      if (name) topicMap[name] = (topicMap[name] || 0) + 1;
    });
  });
  const topicData = Object.entries(topicMap)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 8)
    .map(([topic, solved]) => ({ topic, solved }));

  // Submission trend (group by day)
  const trendMap = {};
  const verdictCount = {
    'Accepted': 0,
    'Wrong Answer': 0,
    'Time Limit Exceeded': 0,
    'Memory Limit Exceeded': 0,
    'Runtime Error': 0,
    'Compilation Error': 0,
  };

  submissions.forEach(sub => {
    const day = sub.submitted_at.split('T')[0];
    if (!trendMap[day]) trendMap[day] = { date: day, submissions: 0, accepted: 0 };
    trendMap[day].submissions++;
    if (sub.verdict === 'Accepted') trendMap[day].accepted++;
    
    if (sub.verdict) {
      verdictCount[sub.verdict] = (verdictCount[sub.verdict] || 0) + 1;
    }
  });
  const trend = Object.values(trendMap).sort((a, b) => a.date.localeCompare(b.date));

  return {
    totalSolved:    accepted.length,
    totalAttempted: attempted.length,
    totalSubmissions: submissions.length,
    acceptedInRange: submissions.filter(s => s.verdict === 'Accepted').length,
    difficultyBreakdown: diffCount,
    topicMastery: topicData,
    verdictBreakdown: verdictCount,
    trend,
  };
}

/**
 * Build 52-week heatmap data.
 */
async function getHeatmap(userId) {
  const end   = new Date();
  const start = new Date();
  start.setDate(start.getDate() - 364);

  const { data: logs = [] } = await supabase
    .from('activity_logs')
    .select('created_at')
    .eq('user_id', userId)
    .eq('action', 'submission')
    .gte('created_at', start.toISOString())
    .order('created_at', { ascending: true });

  const heatmap = {};
  logs.forEach(l => {
    const day = l.created_at.split('T')[0];
    heatmap[day] = (heatmap[day] || 0) + 1;
  });

  return heatmap; // { 'YYYY-MM-DD': count }
}

/**
 * Platform-wide analytics for admin dashboard.
 */
async function getPlatformOverview() {
  const today = new Date().toISOString().split('T')[0];

  const [
    { count: totalUsers },
    { count: activeToday },
    { count: totalProblems },
    { count: publishedProblems },
    { count: submissionsToday },
    { count: acceptedToday },
  ] = await Promise.all([
    supabase.from('users').select('id', { count: 'exact', head: true }),
    supabase.from('users').select('id', { count: 'exact', head: true }).eq('last_active_date', today),
    supabase.from('problems').select('id', { count: 'exact', head: true }),
    supabase.from('problems').select('id', { count: 'exact', head: true }).eq('visibility', 'published'),
    supabase.from('submissions').select('id', { count: 'exact', head: true }).gte('submitted_at', today).eq('is_run', false),
    supabase.from('submissions').select('id', { count: 'exact', head: true }).gte('submitted_at', today).eq('verdict', 'Accepted').eq('is_run', false),
  ]);

  const acceptanceRate = submissionsToday > 0
    ? Math.round((acceptedToday / submissionsToday) * 100)
    : 0;

  return {
    totalUsers:        totalUsers || 0,
    activeToday:       activeToday || 0,
    totalProblems:     totalProblems || 0,
    publishedProblems: publishedProblems || 0,
    submissionsToday:  submissionsToday || 0,
    acceptedToday:     acceptedToday || 0,
    acceptanceRate,
  };
}

/**
 * Daily Active Users for last 7 days.
 */
async function getDAU() {
  const days = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    days.push(d.toISOString().split('T')[0]);
  }

  const dau = await Promise.all(days.map(async (day) => {
    const { count } = await supabase
      .from('users')
      .select('id', { count: 'exact', head: true })
      .eq('last_active_date', day);
    return { day: new Date(day).toLocaleDateString('en', { weekday: 'short' }), users: count || 0 };
  }));

  return dau;
}

/**
 * Monthly user growth for the current year.
 */
async function getGrowth() {
  const months = [];
  const year = new Date().getFullYear();
  for (let m = 0; m < 12; m++) {
    const start = new Date(year, m, 1).toISOString();
    const end   = new Date(year, m + 1, 0).toISOString();
    const { count } = await supabase
      .from('users')
      .select('id', { count: 'exact', head: true })
      .lte('created_at', end);
    months.push({
      month: new Date(year, m, 1).toLocaleDateString('en', { month: 'short' }),
      users: count || 0,
    });
  }
  return months;
}

function getRangeStart(range) {
  const d = new Date();
  switch (range) {
    case 'today': d.setHours(0, 0, 0, 0); break;
    case '7d':    d.setDate(d.getDate() - 7); break;
    case '30d':   d.setDate(d.getDate() - 30); break;
    case '3m':    d.setMonth(d.getMonth() - 3); break;
    default:      d.setDate(d.getDate() - 30);
  }
  return d;
}

module.exports = { getUserAnalytics, getHeatmap, getPlatformOverview, getDAU, getGrowth };
