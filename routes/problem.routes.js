'use strict';

const express = require('express');
const router  = express.Router();
const { protect } = require('../middleware/auth.middleware');
const { getProblem, listProblems } = require('../controllers/problem.controller');
const { getProblemValidation } = require('../validations/problem.validation');
const { validate } = require('../middleware/validate.middleware');

router.get('/',    protect, listProblems);
router.get('/:id', protect, getProblemValidation, validate, getProblem);

module.exports = router;
