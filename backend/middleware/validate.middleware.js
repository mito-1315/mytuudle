'use strict';

const { validationResult } = require('express-validator');
const { validationError } = require('../utils/response');

/**
 * Run after express-validator chains. Collects errors and responds 400 if any.
 */
const validate = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    const formatted = errors.array().map(e => ({
      field: e.path,
      message: e.msg,
    }));
    return validationError(res, formatted);
  }
  next();
};

module.exports = { validate };
