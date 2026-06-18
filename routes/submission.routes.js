'use strict';

const express = require('express');
const router  = express.Router();
const { protect } = require('../middleware/auth.middleware');
const { submitLimiter } = require('../middleware/rateLimit.middleware');
const { run, submit, getHistory } = require('../controllers/submission.controller');

router.post('/run',               protect, submitLimiter, run);
router.post('/submit',            protect, submitLimiter, submit);
router.get('/history/:problemId', protect, getHistory);

module.exports = router;
