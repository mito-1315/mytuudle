'use strict';

const express = require('express');
const router = express.Router();
const { getDraft, saveDraft } = require('../controllers/draft.controller');
const { protect } = require('../middleware/auth.middleware');

// Endpoints are sub-paths of /api/problems
router.get('/:problemId/draft', protect, getDraft);
router.post('/:problemId/draft', protect, saveDraft);

module.exports = router;
