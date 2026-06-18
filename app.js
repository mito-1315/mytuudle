'use strict';

require('dotenv').config();

const express = require('express');
const helmet = require('helmet');
const cors = require('cors');
const morgan = require('morgan');
const cookieParser = require('cookie-parser');
const compression = require('compression');
const xssClean = require('xss-clean');
const hpp = require('hpp');
const path = require('path');

const { globalLimiter } = require('./middleware/rateLimit.middleware');
const errorHandler = require('./middleware/error.middleware');
const logger = require('./utils/logger');

// ── Routes ──────────────────────────────────────────────────────────────────
const authRoutes         = require('./routes/auth.routes');
const userRoutes         = require('./routes/user.routes');
const homeRoutes         = require('./routes/home.routes');
const studyMaterialRoutes = require('./routes/studyMaterial.routes');
const challengeRoutes    = require('./routes/challenge.routes');
const problemRoutes      = require('./routes/problem.routes');
const draftRoutes        = require('./routes/draft.routes');
const submissionRoutes   = require('./routes/submission.routes');
const analyticsRoutes    = require('./routes/analytics.routes');

// ── Admin Routes ─────────────────────────────────────────────────────────────
const adminAuthRoutes      = require('./routes/admin/admin.auth.routes');
const adminUsersRoutes     = require('./routes/admin/admin.users.routes');
const adminProblemsRoutes  = require('./routes/admin/admin.problems.routes');
const adminMaterialsRoutes = require('./routes/admin/admin.materials.routes');
const adminSchedulerRoutes = require('./routes/admin/admin.scheduler.routes');
const adminAnalyticsRoutes = require('./routes/admin/admin.analytics.routes');

const app = express();

// ── Trust proxy (for rate limiting behind nginx) ────────────────────────────
app.set('trust proxy', 1);

// ── Security headers ─────────────────────────────────────────────────────────
app.use(helmet({
  crossOriginResourcePolicy: { policy: 'cross-origin' },
}));

// ── CORS ─────────────────────────────────────────────────────────────────────
const allowedOrigins = [
  process.env.FRONTEND_URL || 'http://localhost:5173',
  'http://127.0.0.1:5173',
];
app.use(cors({
  origin: (origin, cb) => {
    // Allow requests with no origin (e.g. mobile / Postman in dev)
    if (!origin) return cb(null, true);
    if (allowedOrigins.includes(origin)) return cb(null, true);
    
    // In development, allow any localhost or 127.0.0.1 port to support dynamic port assignments
    if (process.env.NODE_ENV === 'development') {
      const isLocalhost = /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin);
      if (isLocalhost) return cb(null, true);
    }
    
    cb(new Error(`CORS: Origin ${origin} not allowed`));
  },
  credentials: true,
  methods: ['GET', 'POST', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
}));

// ── Body parsing ──────────────────────────────────────────────────────────────
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));
app.use(cookieParser());

// ── XSS + HPP ────────────────────────────────────────────────────────────────
app.use(xssClean());
app.use(hpp());

// ── Compression ───────────────────────────────────────────────────────────────
app.use(compression());

// ── Logging ───────────────────────────────────────────────────────────────────
if (process.env.NODE_ENV === 'development') {
  app.use(morgan('dev'));
} else {
  app.use(morgan('combined', {
    stream: { write: (msg) => logger.info(msg.trim()) },
  }));
}

// ── Global rate limiter ───────────────────────────────────────────────────────
app.use(globalLimiter);

// ── Static uploads ────────────────────────────────────────────────────────────
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// ── Health check ──────────────────────────────────────────────────────────────
app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// ── User-facing API routes ────────────────────────────────────────────────────
app.use('/api/auth',            authRoutes);
app.use('/api/users',           userRoutes);
app.use('/api/home',            homeRoutes);
app.use('/api/study-materials', studyMaterialRoutes);
app.use('/api/challenges',      challengeRoutes);
app.use('/api/problems',        problemRoutes);
app.use('/api/problems',        draftRoutes);
app.use('/api/submissions',     submissionRoutes);
app.use('/api/analytics',       analyticsRoutes);

// ── Admin-only routes (completely isolated namespace) ─────────────────────────
app.use('/api/superUserAdmin',                    adminAuthRoutes);
app.use('/api/superUserAdmin/users',              adminUsersRoutes);
app.use('/api/superUserAdmin/problems',           adminProblemsRoutes);
app.use('/api/superUserAdmin/study-materials',    adminMaterialsRoutes);
app.use('/api/superUserAdmin/scheduler',          adminSchedulerRoutes);
app.use('/api/superUserAdmin/analytics',          adminAnalyticsRoutes);

// ── 404 handler ───────────────────────────────────────────────────────────────
app.use((_req, res) => {
  res.status(404).json({ success: false, message: 'Route not found' });
});

// ── Global error handler ──────────────────────────────────────────────────────
app.use(errorHandler);

module.exports = app;
