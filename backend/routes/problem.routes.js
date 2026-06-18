'use strict';

const express = require('express');
const router  = express.Router();
const { protect } = require('../middleware/auth.middleware');
const { getProblem, listProblems } = require('../controllers/problem.controller');

router.get('/',    protect, listProblems);
router.get('/:id', protect, getProblem);

module.exports = router;
