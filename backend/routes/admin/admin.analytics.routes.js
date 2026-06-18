'use strict';

const express = require('express');
const router  = express.Router();
const { protectAdmin } = require('../../middleware/admin.middleware');
const {
  getOverview,
  getDau,
  getGrowth,
  getProblemStats,
  getSubmissionStats,
} = require('../../controllers/admin/admin.analytics.controller');

router.use(protectAdmin);

router.get('/overview', getOverview);
router.get('/dau', getDau);
router.get('/growth', getGrowth);
router.get('/problems', getProblemStats);
router.get('/submissions', getSubmissionStats);

module.exports = router;
