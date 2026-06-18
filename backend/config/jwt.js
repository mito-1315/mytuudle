'use strict';

const jwt = require('jsonwebtoken');

// ── User tokens ───────────────────────────────────────────────────────────────
const signAccessToken = (payload) =>
  jwt.sign(payload, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_ACCESS_EXPIRES || '15m',
    issuer: 'mytuudle',
    audience: 'user',
  });

const signRefreshToken = (payload) =>
  jwt.sign(payload, process.env.JWT_REFRESH_SECRET, {
    expiresIn: process.env.JWT_REFRESH_EXPIRES || '7d',
    issuer: 'mytuudle',
    audience: 'user',
  });

const verifyAccessToken = (token) =>
  jwt.verify(token, process.env.JWT_SECRET, {
    issuer: 'mytuudle',
    audience: 'user',
  });

const verifyRefreshToken = (token) =>
  jwt.verify(token, process.env.JWT_REFRESH_SECRET, {
    issuer: 'mytuudle',
    audience: 'user',
  });

// ── Admin tokens (completely separate secrets) ────────────────────────────────
const signAdminAccessToken = (payload) =>
  jwt.sign(payload, process.env.ADMIN_JWT_SECRET, {
    expiresIn: process.env.ADMIN_JWT_ACCESS_EXPIRES || '30m',
    issuer: 'mytuudle-admin',
    audience: 'admin',
  });

const signAdminRefreshToken = (payload) =>
  jwt.sign(payload, process.env.ADMIN_JWT_REFRESH_SECRET, {
    expiresIn: process.env.ADMIN_JWT_REFRESH_EXPIRES || '1d',
    issuer: 'mytuudle-admin',
    audience: 'admin',
  });

const verifyAdminAccessToken = (token) =>
  jwt.verify(token, process.env.ADMIN_JWT_SECRET, {
    issuer: 'mytuudle-admin',
    audience: 'admin',
  });

const verifyAdminRefreshToken = (token) =>
  jwt.verify(token, process.env.ADMIN_JWT_REFRESH_SECRET, {
    issuer: 'mytuudle-admin',
    audience: 'admin',
  });

module.exports = {
  signAccessToken,
  signRefreshToken,
  verifyAccessToken,
  verifyRefreshToken,
  signAdminAccessToken,
  signAdminRefreshToken,
  verifyAdminAccessToken,
  verifyAdminRefreshToken,
};
