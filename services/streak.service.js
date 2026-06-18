'use strict';

const supabase = require('../config/supabase');

/**
 * Update streak for a user after an accepted submission.
 * Streak increments if user solved something today.
 * Streak resets if last active date was more than 1 day ago.
 */
async function updateStreak(userId) {
  const { data: user } = await supabase
    .from('users')
    .select('streak, longest_streak, last_active_date')
    .eq('id', userId)
    .single();

  if (!user) return;

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const lastActive = user.last_active_date
    ? new Date(user.last_active_date)
    : null;

  if (lastActive) lastActive.setHours(0, 0, 0, 0);

  let newStreak = user.streak;

  if (!lastActive) {
    newStreak = 1;
  } else {
    const diffDays = Math.round((today - lastActive) / (1000 * 60 * 60 * 24));
    if (diffDays === 0) {
      // Already active today — no change
      return;
    } else if (diffDays === 1) {
      newStreak = user.streak + 1;
    } else {
      newStreak = 1; // Streak broken
    }
  }

  const longestStreak = Math.max(newStreak, user.longest_streak || 0);

  await supabase
    .from('users')
    .update({
      streak:           newStreak,
      longest_streak:   longestStreak,
      last_active_date: today.toISOString().split('T')[0],
    })
    .eq('id', userId);
}

/**
 * Reset streak for users who missed a day (run via cron or on login).
 */
async function checkAndResetStreak(userId) {
  const { data: user } = await supabase
    .from('users')
    .select('streak, last_active_date')
    .eq('id', userId)
    .single();

  if (!user || !user.last_active_date || user.streak === 0) return;

  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const lastActive = new Date(user.last_active_date);
  lastActive.setHours(0, 0, 0, 0);

  const diffDays = Math.round((today - lastActive) / (1000 * 60 * 60 * 24));
  if (diffDays > 1) {
    await supabase.from('users').update({ streak: 0 }).eq('id', userId);
  }
}

module.exports = { updateStreak, checkAndResetStreak };
