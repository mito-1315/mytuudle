'use strict';

const supabase = require('../../config/supabase');
const { hash, compare } = require('../../utils/hash');
const { signAdminAccessToken, signAdminRefreshToken, verifyAdminRefreshToken } = require('../../config/jwt');
const { success, error } = require('../../utils/response');
const crypto = require('crypto');

// POST /api/superUserAdmin/login
const adminLogin = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    const { data: admin } = await supabase
      .from('admin_users')
      .select('id, email, name, password_hash, role')
      .eq('email', email.toLowerCase().trim())
      .maybeSingle();

    if (!admin || !(await compare(password, admin.password_hash))) {
      return error(res, 'Invalid admin credentials.', 401);
    }

    const accessToken  = signAdminAccessToken({ sub: admin.id, role: admin.role });
    const refreshToken = signAdminRefreshToken({ sub: admin.id });

    await supabase.from('refresh_tokens').insert({
      admin_id:   admin.id,
      token_hash: crypto.createHash('sha256').update(refreshToken).digest('hex'),
      expires_at: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
    });

    res.cookie('adminRefreshToken', refreshToken, {
      httpOnly: true,
      secure:   process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      maxAge:   24 * 60 * 60 * 1000,
      path:     '/api/superUserAdmin',
    });

    return success(res, {
      admin: { id: admin.id, email: admin.email, name: admin.name, role: admin.role },
      accessToken,
    }, 'Admin login successful');
  } catch (err) { next(err); }
};

// POST /api/superUserAdmin/logout
const adminLogout = async (req, res, next) => {
  try {
    const token = req.cookies?.adminRefreshToken;
    if (token) {
      const tokenHash = crypto.createHash('sha256').update(token).digest('hex');
      await supabase.from('refresh_tokens').update({ is_revoked: true }).eq('token_hash', tokenHash);
    }
    res.clearCookie('adminRefreshToken');
    return success(res, {}, 'Admin logged out');
  } catch (err) { next(err); }
};

// POST /api/superUserAdmin/refresh
const adminRefresh = async (req, res, next) => {
  try {
    const token = req.cookies?.adminRefreshToken;
    if (!token) return error(res, 'No admin refresh token.', 401);

    let decoded;
    try { decoded = verifyAdminRefreshToken(token); }
    catch { return error(res, 'Invalid admin refresh token.', 401); }

    const tokenHash = crypto.createHash('sha256').update(token).digest('hex');
    const { data: stored } = await supabase
      .from('refresh_tokens')
      .select('id, is_revoked, expires_at')
      .eq('token_hash', tokenHash)
      .eq('admin_id', decoded.sub)
      .maybeSingle();

    if (!stored || stored.is_revoked || new Date(stored.expires_at) < new Date()) {
      return error(res, 'Admin refresh token invalid.', 401);
    }

    const { data: admin } = await supabase
      .from('admin_users')
      .select('id, role')
      .eq('id', decoded.sub)
      .single();

    if (!admin) return error(res, 'Admin not found.', 401);

    const newAccessToken = signAdminAccessToken({ sub: admin.id, role: admin.role });
    return success(res, { accessToken: newAccessToken }, 'Token refreshed');
  } catch (err) { next(err); }
};

module.exports = { adminLogin, adminLogout, adminRefresh };
