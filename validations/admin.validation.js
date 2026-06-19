'use strict';

const { body, param } = require('express-validator');

const adminLoginValidation = [
  body('email').trim().isEmail().withMessage('Valid email is required').normalizeEmail(),
  body('password').notEmpty().withMessage('Password is required'),
];

const uuidParamValidation = (paramName = 'id') => [
  param(paramName).isUUID().withMessage(`Invalid ${paramName} format`),
];

const updateUserStatusValidation = [
  param('id').isUUID().withMessage('Invalid user ID format'),
  body('status').isIn(['active', 'inactive']).withMessage('Status must be active or inactive'),
];

const createProblemValidation = [
  body('title').trim().notEmpty().withMessage('Title is required').isLength({ max: 150 }),
  body('statement').trim().notEmpty().withMessage('Statement is required'),
  body('difficulty').isIn(['Easy', 'Medium', 'Hard']).withMessage('Difficulty must be Easy, Medium, or Hard'),
  body('timeLimit').optional().isInt({ min: 1, max: 10 }).withMessage('Time limit must be an integer between 1 and 10 seconds'),
  body('memoryLimit').optional().isInt({ min: 32, max: 1024 }).withMessage('Memory limit must be between 32 and 1024 MB'),
  body('className').optional().trim().matches(/^[a-zA-Z0-9_]+$/).withMessage('Class name must be alphanumeric'),
  body('methodName').optional().trim().matches(/^[a-zA-Z0-9_]+$/).withMessage('Method name must be alphanumeric'),
  body('returnType').optional().trim().notEmpty().withMessage('Return type must be specified'),
  body('parameters').optional().isArray().withMessage('Parameters must be an array'),
  body('sampleCases').optional().isArray().withMessage('Sample cases must be an array'),
];

const updateProblemValidation = [
  param('id').isUUID().withMessage('Invalid problem ID format'),
  body('title').optional().trim().notEmpty().withMessage('Title cannot be empty').isLength({ max: 150 }),
  body('statement').optional().trim().notEmpty().withMessage('Statement cannot be empty'),
  body('difficulty').optional().isIn(['Easy', 'Medium', 'Hard']).withMessage('Difficulty must be Easy, Medium, or Hard'),
  body('timeLimit').optional().isInt({ min: 1, max: 10 }).withMessage('Time limit must be an integer between 1 and 10 seconds'),
  body('memoryLimit').optional().isInt({ min: 32, max: 1024 }).withMessage('Memory limit must be between 32 and 1024 MB'),
];

const createMaterialValidation = [
  body('title').trim().notEmpty().withMessage('Title is required').isLength({ max: 150 }),
  body('description').optional().trim(),
  body('difficulty').isIn(['Easy', 'Medium', 'Hard']).withMessage('Difficulty must be Easy, Medium, or Hard'),
  body('readTime').optional().isInt({ min: 1 }).withMessage('Read time must be a positive integer'),
  body('scheduledDate').optional().matches(/^\d{4}-\d{2}-\d{2}$/).withMessage('Scheduled date must be YYYY-MM-DD'),
];

const updateMaterialValidation = [
  param('id').isUUID().withMessage('Invalid material ID format'),
  body('title').optional().trim().notEmpty().withMessage('Title cannot be empty').isLength({ max: 150 }),
  body('difficulty').optional().isIn(['Easy', 'Medium', 'Hard']).withMessage('Difficulty must be Easy, Medium, or Hard'),
];

const scheduleMaterialValidation = [
  param('id').isUUID().withMessage('Invalid material ID format'),
  body('scheduledDate').matches(/^\d{4}-\d{2}-\d{2}$/).withMessage('Scheduled date must be YYYY-MM-DD'),
];

const setConceptValidation = [
  body('studyMaterialId').optional({ checkFalsy: true }).isUUID().withMessage('Invalid study material ID format'),
  body('date').optional().matches(/^\d{4}-\d{2}-\d{2}$/).withMessage('Date must be YYYY-MM-DD'),
];

const setChallengesValidation = [
  body('problemIds').isArray().withMessage('problemIds must be an array'),
  body('problemIds.*').optional().isUUID().withMessage('Each problem ID must be a valid UUID'),
  body('date').optional().matches(/^\d{4}-\d{2}-\d{2}$/).withMessage('Date must be YYYY-MM-DD'),
];

const scheduleItemValidation = [
  body('itemType').isIn(['concept', 'challenge']).withMessage('Item type must be concept or challenge'),
  body('itemId').isUUID().withMessage('Invalid item ID format'),
  body('scheduledDate').matches(/^\d{4}-\d{2}-\d{2}$/).withMessage('Scheduled date must be YYYY-MM-DD'),
];

module.exports = {
  adminLoginValidation,
  uuidParamValidation,
  updateUserStatusValidation,
  createProblemValidation,
  updateProblemValidation,
  createMaterialValidation,
  updateMaterialValidation,
  scheduleMaterialValidation,
  setConceptValidation,
  setChallengesValidation,
  scheduleItemValidation,
};
