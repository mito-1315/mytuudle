'use strict';

const supabase = require('../config/supabase');
const { hash, compare } = require('../utils/hash');
const { uploadAvatar, deleteAvatar } = require('../services/storage.service');
const { success, error } = require('../utils/response');

// GET /api/users/me
const getMe = async (req, res, next) => {
  try {
    const { data: user } = await supabase
      .from('users')
      .select(`
        id, first_name, last_name, username, email,
        register_number, college, department, year, section,
        bio, pfp_link, streak, longest_streak, xp,
        problems_solved, total_submissions, acceptance_rate, rating,
        last_active_date, created_at
      `)
      .eq('id', req.user.id)
      .single();

    if (!user) return error(res, 'User not found.', 404);

    return success(res, { user: formatUser(user) });
  } catch (err) { next(err); }
};

// PATCH /api/users/me
const updateMe = async (req, res, next) => {
  try {
    const allowed = ['first_name', 'last_name', 'bio', 'year', 'section', 'department'];
    const updates = {};

    const fieldMap = {
      firstName:  'first_name',
      lastName:   'last_name',
      bio:        'bio',
      year:       'year',
      section:    'section',
      department: 'department',
    };

    Object.keys(req.body).forEach(k => {
      const col = fieldMap[k];
      if (col && allowed.includes(col)) updates[col] = req.body[k];
    });

    if (Object.keys(updates).length === 0) {
      return error(res, 'No valid fields to update.', 400);
    }

    const { data: user, error: dbErr } = await supabase
      .from('users')
      .update(updates)
      .eq('id', req.user.id)
      .select(`
        id, first_name, last_name, username, email,
        register_number, college, department, year, section,
        bio, pfp_link, streak, longest_streak, xp,
        problems_solved, total_submissions, acceptance_rate, rating,
        last_active_date, created_at
      `)
      .single();

    if (dbErr) return error(res, 'Update failed.', 500);

    return success(res, { user: formatUser(user) }, 'Profile updated');
  } catch (err) { next(err); }
};

// POST /api/users/me/avatar
const uploadAvatarHandler = async (req, res, next) => {
  try {
    if (!req.file) return error(res, 'No file uploaded.', 400);

    const url = await uploadAvatar(req.user.id, req.file.path, req.file.mimetype);

    const { data: user, error: dbErr } = await supabase
      .from('users')
      .update({ pfp_link: url })
      .eq('id', req.user.id)
      .select(`
        id, first_name, last_name, username, email,
        register_number, college, department, year, section,
        bio, pfp_link, streak, longest_streak, xp,
        problems_solved, total_submissions, acceptance_rate, rating,
        last_active_date, created_at
      `)
      .single();

    if (dbErr) return error(res, 'Avatar update failed.', 500);

    return success(res, { user: formatUser(user), pfpLink: url }, 'Avatar uploaded');
  } catch (err) { next(err); }
};

// DELETE /api/users/me/avatar
const removeAvatar = async (req, res, next) => {
  try {
    await deleteAvatar(req.user.id);
    const { data: user, error: dbErr } = await supabase
      .from('users')
      .update({ pfp_link: null })
      .eq('id', req.user.id)
      .select(`
        id, first_name, last_name, username, email,
        register_number, college, department, year, section,
        bio, pfp_link, streak, longest_streak, xp,
        problems_solved, total_submissions, acceptance_rate, rating,
        last_active_date, created_at
      `)
      .single();

    if (dbErr) return error(res, 'Avatar deletion failed.', 500);

    return success(res, { user: formatUser(user) }, 'Avatar removed');
  } catch (err) { next(err); }
};

// PATCH /api/users/me/password
const changePassword = async (req, res, next) => {
  try {
    const { currentPassword, newPassword } = req.body;

    const { data: user } = await supabase
      .from('users')
      .select('password_hash')
      .eq('id', req.user.id)
      .single();

    if (!(await compare(currentPassword, user.password_hash))) {
      return error(res, 'Current password is incorrect.', 400);
    }

    const password_hash = await hash(newPassword);
    await supabase.from('users').update({ password_hash }).eq('id', req.user.id);

    return success(res, {}, 'Password changed');
  } catch (err) { next(err); }
};

function formatUser(u) {
  if (!u) return null;
  const memberSinceDate = u.created_at ? new Date(u.created_at) : new Date();
  const months = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  const memberSince = `${months[memberSinceDate.getMonth()]} ${memberSinceDate.getFullYear()}`;

  return {
    id:            u.id,
    firstName:     u.first_name,
    lastName:      u.last_name,
    name:          `${u.first_name || ''} ${u.last_name || ''}`.trim(),
    username:      u.username,
    email:         u.email,
    registerNumber: u.register_number,
    college:       u.college,
    department:    u.department,
    year:          u.year,
    section:       u.section,
    bio:           u.bio,
    pfpLink:       u.pfp_link,
    streak:        u.streak || 0,
    longestStreak: u.longest_streak || 0,
    xp:            u.xp || 0,
    problemsSolved: u.problems_solved || 0,
    totalSubmissions: u.total_submissions || 0,
    acceptanceRate: u.acceptance_rate || 0,
    rating:        u.rating || 1200,
    level:         (u.xp || 0) > 3000 ? 'Advanced' : (u.xp || 0) > 1000 ? 'Intermediate' : 'Beginner',
    rank:          Math.max(1, 500 - Math.floor((u.xp || 0) / 10)),
    memberSince,
    role:          u.role || 'student',
    lastActiveDate: u.last_active_date,
    createdAt:     u.created_at,
  };
}

module.exports = { getMe, updateMe, uploadAvatarHandler, removeAvatar, changePassword };
