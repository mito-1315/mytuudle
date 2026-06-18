'use strict';

const { verifyAccessToken } = require('../config/jwt');
const { error } = require('../utils/response');
const supabase = require('../config/supabase');

/**
 * Protect user routes — verifies Bearer JWT and attaches req.user.
 */
const protect = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return error(res, 'Not authenticated. Please log in.', 401);
    }

    const token = authHeader.split(' ')[1];
    let decoded;
    try {
      decoded = verifyAccessToken(token);
    } catch (err) {
      if (err.name === 'TokenExpiredError') {
        return error(res, 'Session expired. Please refresh your token.', 401);
      }
      return error(res, 'Invalid token.', 401);
    }

    // Fetch fresh user from DB (ensure account still active)
    const { data: user, error: dbErr } = await supabase
      .from('users')
      .select('id, email, username, first_name, last_name, role, status, pfp_link')
      .eq('id', decoded.sub)
      .single();

    if (dbErr || !user) return error(res, 'User not found.', 401);
    if (user.status !== 'active') return error(res, 'Account is inactive or banned.', 403);

    req.user = user;
    next();
  } catch (err) {
    next(err);
  }
};

module.exports = { protect };
