'use strict';

const supabase = require('../config/supabase');
const { hash, compare } = require('../utils/hash');
const { signAccessToken, signRefreshToken, verifyRefreshToken } = require('../config/jwt');
const { success, error } = require('../utils/response');
const { checkAndResetStreak } = require('../services/streak.service');
const crypto = require('crypto');

// ── Register ──────────────────────────────────────────────────────────────────
const register = async (req, res, next) => {
  try {
    const {
      firstName, lastName, username, email, password,
      registerNumber, college, department, year, section,
    } = req.body;

    // Check uniqueness
    const { data: existing } = await supabase
      .from('users')
      .select('id')
      .or(`email.eq.${email},username.eq.${username},register_number.eq.${registerNumber}`)
      .maybeSingle();

    if (existing) {
      return error(res, 'Email, username, or register number already in use.', 409);
    }

    const password_hash = await hash(password);

    const { data: user, error: dbErr } = await supabase
      .from('users')
      .insert({
        first_name:      firstName,
        last_name:       lastName,
        username,
        email:           email.toLowerCase(),
        password_hash,
        register_number: registerNumber,
        college:         college || 'PSG College of Technology',
        department,
        year:            parseInt(year),
        section,
      })
      .select(`
        id, first_name, last_name, username, email,
        register_number, college, department, year, section,
        bio, pfp_link, streak, longest_streak, xp,
        problems_solved, total_submissions, acceptance_rate, rating,
        last_active_date, created_at, role, status
      `)
      .single();

    if (dbErr) {
      console.error('Registration Database Error:', dbErr);
      return error(res, 'Registration failed. Please try again.', 500);
    }

    const accessToken  = signAccessToken({ sub: user.id, role: user.role });
    const refreshToken = signRefreshToken({ sub: user.id });

    // Store hashed refresh token
    await supabase.from('refresh_tokens').insert({
      user_id:    user.id,
      token_hash: crypto.createHash('sha256').update(refreshToken).digest('hex'),
      expires_at: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
    });

    setRefreshCookie(res, refreshToken);

    return success(res, {
      user: formatUser(user),
      accessToken,
    }, 'Registration successful', 201);
  } catch (err) { next(err); }
};

// ── Login ─────────────────────────────────────────────────────────────────────
const login = async (req, res, next) => {
  try {
    const { identifier, password } = req.body;
    const lc = identifier.toLowerCase().trim();

    const { data: user } = await supabase
      .from('users')
      .select(`
        id, first_name, last_name, username, email, password_hash,
        register_number, college, department, year, section,
        bio, pfp_link, streak, longest_streak, xp,
        problems_solved, total_submissions, acceptance_rate, rating,
        last_active_date, created_at, role, status
      `)
      .or(`email.eq.${lc},username.eq.${lc}`)
      .maybeSingle();

    if (!user || !(await compare(password, user.password_hash))) {
      return error(res, 'Invalid credentials.', 401);
    }
    if (user.status !== 'active') {
      return error(res, 'Your account has been deactivated. Contact admin.', 403);
    }

    // Check streak reset
    await checkAndResetStreak(user.id);

    const accessToken  = signAccessToken({ sub: user.id, role: user.role });
    const refreshToken = signRefreshToken({ sub: user.id });

    await supabase.from('refresh_tokens').insert({
      user_id:    user.id,
      token_hash: crypto.createHash('sha256').update(refreshToken).digest('hex'),
      expires_at: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
    });

    setRefreshCookie(res, refreshToken);

    return success(res, {
      user: formatUser(user),
      accessToken,
    }, 'Login successful');
  } catch (err) { next(err); }
};

// ── Refresh token ─────────────────────────────────────────────────────────────
const refresh = async (req, res, next) => {
  try {
    const token = req.cookies?.refreshToken;
    if (!token) return error(res, 'No refresh token.', 401);

    let decoded;
    try { decoded = verifyRefreshToken(token); }
    catch { return error(res, 'Invalid or expired refresh token.', 401); }

    const tokenHash = crypto.createHash('sha256').update(token).digest('hex');

    const { data: stored } = await supabase
      .from('refresh_tokens')
      .select('id, is_revoked, expires_at')
      .eq('token_hash', tokenHash)
      .eq('user_id', decoded.sub)
      .maybeSingle();

    if (!stored || stored.is_revoked || new Date(stored.expires_at) < new Date()) {
      return error(res, 'Refresh token invalid or expired.', 401);
    }

    const { data: user } = await supabase
      .from('users')
      .select('id, role, status')
      .eq('id', decoded.sub)
      .single();

    if (!user || user.status !== 'active') return error(res, 'Account not active.', 401);

    const newAccessToken = signAccessToken({ sub: user.id, role: user.role });

    return success(res, { accessToken: newAccessToken }, 'Token refreshed');
  } catch (err) { next(err); }
};

// ── Logout ────────────────────────────────────────────────────────────────────
const logout = async (req, res, next) => {
  try {
    const token = req.cookies?.refreshToken;
    if (token) {
      const tokenHash = crypto.createHash('sha256').update(token).digest('hex');
      await supabase.from('refresh_tokens').update({ is_revoked: true }).eq('token_hash', tokenHash);
    }
    res.clearCookie('refreshToken');
    return success(res, {}, 'Logged out successfully');
  } catch (err) { next(err); }
};

// ── Helper ────────────────────────────────────────────────────────────────────
function setRefreshCookie(res, token) {
  res.cookie('refreshToken', token, {
    httpOnly: true,
    secure:   process.env.NODE_ENV === 'production',
    sameSite: 'strict',
    maxAge:   7 * 24 * 60 * 60 * 1000,
    path:     '/api/auth',
  });
}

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

module.exports = { register, login, refresh, logout };
