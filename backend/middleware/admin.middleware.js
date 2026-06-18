'use strict';

const { verifyAdminAccessToken } = require('../config/jwt');
const { error } = require('../utils/response');
const supabase = require('../config/supabase');

/**
 * Protect admin routes — completely separate from user auth.
 * Admin tokens are signed with ADMIN_JWT_SECRET, not JWT_SECRET.
 */
const protectAdmin = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return error(res, 'Admin authentication required.', 401);
    }

    const token = authHeader.split(' ')[1];
    let decoded;
    try {
      decoded = verifyAdminAccessToken(token);
    } catch (err) {
      if (err.name === 'TokenExpiredError') {
        return error(res, 'Admin session expired.', 401);
      }
      return error(res, 'Invalid admin token.', 401);
    }

    // Verify admin still exists in admin_users table
    const { data: admin, error: dbErr } = await supabase
      .from('admin_users')
      .select('id, email, name, role')
      .eq('id', decoded.sub)
      .single();

    if (dbErr || !admin) return error(res, 'Admin account not found.', 401);

    req.admin = admin;
    next();
  } catch (err) {
    next(err);
  }
};

module.exports = { protectAdmin };
