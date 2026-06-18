'use strict';

const express = require('express');
const router  = express.Router();
const { protectAdmin } = require('../../middleware/admin.middleware');
const {
  listUsers, getUser, updateUserStatus, deleteUser,
  getUserAnalyticsHandler, getUserHistory, getUserSubmissions,
} = require('../../controllers/admin/admin.users.controller');

router.get('/',                  protectAdmin, listUsers);
router.get('/:id',               protectAdmin, getUser);
router.patch('/:id/status',      protectAdmin, updateUserStatus);
router.delete('/:id',            protectAdmin, deleteUser);
router.get('/:id/analytics',     protectAdmin, getUserAnalyticsHandler);
router.get('/:id/history',       protectAdmin, getUserHistory);
router.get('/:id/submissions',   protectAdmin, getUserSubmissions);

module.exports = router;
