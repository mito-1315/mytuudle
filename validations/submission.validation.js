'use strict';

const { body, param } = require('express-validator');

const runValidation = [
  body('problemId').isUUID().withMessage('Invalid problem ID format'),
  body('code').isString().notEmpty().withMessage('Code is required and must be a string'),
  body('stdin').optional().isString().withMessage('stdin must be a string'),
];

const submitValidation = [
  body('problemId').isUUID().withMessage('Invalid problem ID format'),
  body('code').isString().notEmpty().withMessage('Code is required and must be a string'),
];

const getHistoryValidation = [
  param('problemId').isUUID().withMessage('Invalid problem ID format'),
];

module.exports = { runValidation, submitValidation, getHistoryValidation };
