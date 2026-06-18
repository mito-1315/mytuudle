'use strict';

const express = require('express');
const router  = express.Router();
const { protect } = require('../middleware/auth.middleware');
const { submitLimiter } = require('../middleware/rateLimit.middleware');
const { run, submit, getHistory } = require('../controllers/submission.controller');
const { runValidation, submitValidation, getHistoryValidation } = require('../validations/submission.validation');
const { validate } = require('../middleware/validate.middleware');

router.post('/run',               protect, submitLimiter, runValidation, validate, run);
router.post('/submit',            protect, submitLimiter, submitValidation, validate, submit);
router.get('/history/:problemId', protect, getHistoryValidation, validate, getHistory);

module.exports = router;
