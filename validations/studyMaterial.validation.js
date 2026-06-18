'use strict';

const { body, param } = require('express-validator');

const getByDateValidation = [
  param('date').matches(/^\d{4}-\d{2}-\d{2}$/).withMessage('Date must be in YYYY-MM-DD format'),
];

const addLinkValidation = [
  param('id').isUUID().withMessage('Invalid study material ID format'),
  body('label').trim().notEmpty().withMessage('Label is required').isLength({ max: 100 }),
  body('url').trim().isURL().withMessage('A valid URL is required'),
];

const removeLinkValidation = [
  param('id').isUUID().withMessage('Invalid study material ID format'),
  param('linkId').isUUID().withMessage('Invalid link ID format'),
];

module.exports = { getByDateValidation, addLinkValidation, removeLinkValidation };
