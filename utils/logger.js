'use strict';

const winston = require('winston');
const path = require('path');

const { combine, timestamp, printf, colorize, errors } = winston.format;

function redact(obj) {
  if (typeof obj === 'string') {
    // Redact Bearer tokens
    let res = obj.replace(/Bearer\s+[A-Za-z0-9-_=]+\.[A-Za-z0-9-_=]+\.?[A-Za-z0-9-_.+/=]*/gi, 'Bearer [REDACTED]');
    // Redact password, secrets, keys, and tokens pattern
    res = res.replace(/(password|token|secret|jwt|key|authorization|password_hash|currentPassword|newPassword|identifier)\b([^:\n]*?:\s*["'])([^"'\n]+)(["'])/gi, '$1$2[REDACTED]$4');
    return res;
  }
  if (obj && typeof obj === 'object') {
    const redacted = Array.isArray(obj) ? [] : {};
    for (const key of Object.keys(obj)) {
      const lowerKey = key.toLowerCase();
      if (
        lowerKey.includes('password') ||
        lowerKey.includes('token') ||
        lowerKey.includes('secret') ||
        lowerKey.includes('jwt') ||
        lowerKey.includes('key') ||
        lowerKey.includes('auth') ||
        lowerKey.includes('credential') ||
        lowerKey.includes('pfp_link') ||
        lowerKey.includes('avatar')
      ) {
        redacted[key] = '[REDACTED]';
      } else if (typeof obj[key] === 'object') {
        redacted[key] = redact(obj[key]);
      } else {
        redacted[key] = obj[key];
      }
    }
    return redacted;
  }
  return obj;
}

const redactFormat = winston.format((info) => {
  info.message = redact(info.message);
  if (info.stack) {
    info.stack = redact(info.stack);
  }
  for (const key of Object.keys(info)) {
    if (key !== 'level' && key !== 'timestamp') {
      info[key] = redact(info[key]);
    }
  }
  return info;
});

const logFormat = printf(({ level, message, timestamp, stack }) => {
  return `${timestamp} [${level}]: ${stack || message}`;
});

const transports = [
  new winston.transports.Console({
    format: combine(colorize(), timestamp({ format: 'HH:mm:ss' }), logFormat),
  }),
];

if (process.env.NODE_ENV !== 'production') {
  transports.push(
    new winston.transports.File({
      filename: path.join(__dirname, '../logs/error.log'),
      level: 'error',
    }),
    new winston.transports.File({
      filename: path.join(__dirname, '../logs/combined.log'),
    })
  );
}

const logger = winston.createLogger({
  level: process.env.NODE_ENV === 'production' ? 'info' : 'debug',
  format: combine(
    timestamp({ format: 'YYYY-MM-DD HH:mm:ss' }),
    errors({ stack: true }),
    redactFormat(),
    logFormat
  ),
  transports,
});

module.exports = logger;
