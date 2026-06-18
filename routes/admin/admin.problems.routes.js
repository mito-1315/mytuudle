'use strict';

const express = require('express');
const router  = express.Router();
const { protectAdmin } = require('../../middleware/admin.middleware');
const {
  listProblems, getProblem, createProblem, updateProblem,
  deleteProblem, publishProblem, archiveProblem,
} = require('../../controllers/admin/admin.problems.controller');

router.get('/',               protectAdmin, listProblems);
router.post('/',              protectAdmin, createProblem);
router.get('/:id',            protectAdmin, getProblem);
router.patch('/:id',          protectAdmin, updateProblem);
router.delete('/:id',         protectAdmin, deleteProblem);
router.patch('/:id/publish',  protectAdmin, publishProblem);
router.patch('/:id/archive',  protectAdmin, archiveProblem);

module.exports = router;
