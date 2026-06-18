'use strict';

const { body, param } = require('express-validator');

const getDraftValidation = [
  param('problemId').isUUID().withMessage('Invalid problem ID format'),
];

const saveDraftValidation = [
  param('problemId').isUUID().withMessage('Invalid problem ID format'),
  body('code').isString().notEmpty().withMessage('Code is required and must be a string'),
];

module.exports = { getDraftValidation, saveDraftValidation };
