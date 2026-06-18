'use strict';

const express = require('express');
const router  = express.Router();
const { protect } = require('../middleware/auth.middleware');
const { getMyAnalytics, getMyHeatmap } = require('../controllers/analytics.controller');

router.get('/me',         protect, getMyAnalytics);
router.get('/me/heatmap', protect, getMyHeatmap);

module.exports = router;
