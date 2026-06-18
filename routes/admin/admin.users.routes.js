'use strict';

const express = require('express');
const router  = express.Router();
const { protectAdmin } = require('../../middleware/admin.middleware');
const {
  listUsers, getUser, updateUserStatus, deleteUser,
  getUserAnalyticsHandler, getUserHistory, getUserSubmissions,
} = require('../../controllers/admin/admin.users.controller');
const { uuidParamValidation, updateUserStatusValidation } = require('../../validations/admin.validation');
const { validate } = require('../../middleware/validate.middleware');

router.get('/',                  protectAdmin, listUsers);
router.get('/:id',               protectAdmin, uuidParamValidation('id'), validate, getUser);
router.patch('/:id/status',      protectAdmin, updateUserStatusValidation, validate, updateUserStatus);
router.delete('/:id',            protectAdmin, uuidParamValidation('id'), validate, deleteUser);
router.get('/:id/analytics',     protectAdmin, uuidParamValidation('id'), validate, getUserAnalyticsHandler);
router.get('/:id/history',       protectAdmin, uuidParamValidation('id'), validate, getUserHistory);
router.get('/:id/submissions',   protectAdmin, uuidParamValidation('id'), validate, getUserSubmissions);

module.exports = router;
