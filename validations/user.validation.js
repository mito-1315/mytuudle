'use strict';

const { body } = require('express-validator');

const updateMeValidation = [
  body('firstName').optional().trim().notEmpty().withMessage('First name cannot be empty').isLength({ max: 50 }),
  body('lastName').optional().trim().notEmpty().withMessage('Last name cannot be empty').isLength({ max: 50 }),
  body('bio').optional().trim().isLength({ max: 250 }).withMessage('Bio cannot exceed 250 characters'),
  body('year').optional().isInt({ min: 1, max: 4 }).withMessage('Year must be between 1 and 4'),
  body('section').optional().trim().isLength({ max: 10 }).withMessage('Section must be short'),
  body('department').optional().trim().isLength({ max: 100 }).withMessage('Department must be a valid name'),
];

const changePasswordValidation = [
  body('currentPassword').notEmpty().withMessage('Current password is required'),
  body('newPassword').isLength({ min: 8 }).withMessage('New password must be at least 8 characters')
    .matches(/^(?=.*[A-Z])(?=.*[0-9])/).withMessage('New password must contain an uppercase letter and a number'),
];

module.exports = { updateMeValidation, changePasswordValidation };
