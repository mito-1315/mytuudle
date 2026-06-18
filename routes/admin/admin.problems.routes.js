'use strict';

const express = require('express');
const router  = express.Router();
const { protectAdmin } = require('../../middleware/admin.middleware');
const {
  listProblems, getProblem, createProblem, updateProblem,
  deleteProblem, publishProblem, archiveProblem,
} = require('../../controllers/admin/admin.problems.controller');
const { uuidParamValidation, createProblemValidation, updateProblemValidation } = require('../../validations/admin.validation');
const { validate } = require('../../middleware/validate.middleware');

router.get('/',               protectAdmin, listProblems);
router.post('/',              protectAdmin, createProblemValidation, validate, createProblem);
router.get('/:id',            protectAdmin, uuidParamValidation('id'), validate, getProblem);
router.patch('/:id',          protectAdmin, updateProblemValidation, validate, updateProblem);
router.delete('/:id',         protectAdmin, uuidParamValidation('id'), validate, deleteProblem);
router.patch('/:id/publish',  protectAdmin, uuidParamValidation('id'), validate, publishProblem);
router.patch('/:id/archive',  protectAdmin, uuidParamValidation('id'), validate, archiveProblem);

module.exports = router;
