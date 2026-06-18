'use strict';

const rateLimit = require('express-rate-limit');
const { error } = require('../utils/response');

const handler = (_req, res) => {
  return error(res, 'Too many requests. Please try again later.', 429);
};

/** Global rate limiter for all routes */
const globalLimiter = rateLimit({
  windowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS) || 15 * 60 * 1000,
  max:      parseInt(process.env.RATE_LIMIT_MAX) || 100,
  standardHeaders: true,
  legacyHeaders:   false,
  handler,
});

/** Strict limiter for auth endpoints */
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max:      parseInt(process.env.AUTH_RATE_LIMIT_MAX) || 10,
  standardHeaders: true,
  legacyHeaders:   false,
  handler,
  keyGenerator: (req) => req.ip + ':auth',
});

/** Limiter for code submission endpoints */
const submitLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max:      parseInt(process.env.SUBMIT_RATE_LIMIT_MAX) || 20,
  standardHeaders: true,
  legacyHeaders:   false,
  handler,
  keyGenerator: (req) => (req.user?.id || req.ip) + ':submit',
});

module.exports = { globalLimiter, authLimiter, submitLimiter };
