'use strict';

const { param } = require('express-validator');

const getProblemValidation = [
  param('id').isUUID().withMessage('Invalid problem ID format'),
];

module.exports = { getProblemValidation };
