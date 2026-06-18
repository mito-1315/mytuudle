'use strict';

require('dotenv').config();

const http = require('http');
const app  = require('./app');
const logger = require('./utils/logger');
const fs = require('fs');
const path = require('path');

const PORT = process.env.PORT || 5000;

// ── Ensure temp directories exist ────────────────────────────────────────────
const dirs = [
  path.join(__dirname, 'uploads', 'java_tmp'),
  path.join(__dirname, 'uploads', 'avatars'),
  path.join(__dirname, 'logs'),
];
dirs.forEach(d => fs.mkdirSync(d, { recursive: true }));

// ── Create HTTP server ────────────────────────────────────────────────────────
const server = http.createServer(app);

server.listen(PORT, () => {
  logger.info(`✅ MyTuudle backend running on port ${PORT} [${process.env.NODE_ENV}]`);
});

// ── Graceful shutdown ─────────────────────────────────────────────────────────
const shutdown = (signal) => {
  logger.info(`${signal} received — shutting down gracefully`);
  server.close(() => {
    logger.info('HTTP server closed');
    process.exit(0);
  });
  setTimeout(() => { process.exit(1); }, 10_000);
};

process.on('SIGTERM', () => shutdown('SIGTERM'));
process.on('SIGINT',  () => shutdown('SIGINT'));

process.on('unhandledRejection', (reason, promise) => {
  logger.error('Unhandled Rejection', { promise, reason });
});

process.on('uncaughtException', (err) => {
  logger.error('Uncaught Exception', { error: err.message, stack: err.stack });
  process.exit(1);
});

module.exports = server;
