'use strict';

const express = require('express');
const router = express.Router();
const { getDraft, saveDraft } = require('../controllers/draft.controller');
const { protect } = require('../middleware/auth.middleware');
const { getDraftValidation, saveDraftValidation } = require('../validations/draft.validation');
const { validate } = require('../middleware/validate.middleware');

// Endpoints are sub-paths of /api/problems
router.get('/:problemId/draft', protect, getDraftValidation, validate, getDraft);
router.post('/:problemId/draft', protect, saveDraftValidation, validate, saveDraft);

module.exports = router;
