'use strict';

const express = require('express');
const router  = express.Router();
const { protectAdmin } = require('../../middleware/admin.middleware');
const {
  getTodayAssignments,
  setTodayConcept,
  setTodayChallenges,
  scheduleItem,
  getCalendarData,
  resetScheduler,
} = require('../../controllers/admin/admin.scheduler.controller');
const { setConceptValidation, setChallengesValidation, scheduleItemValidation } = require('../../validations/admin.validation');
const { validate } = require('../../middleware/validate.middleware');

router.use(protectAdmin);

router.get('/today', getTodayAssignments);
router.post('/concept', setConceptValidation, validate, setTodayConcept);
router.post('/challenges', setChallengesValidation, validate, setTodayChallenges);
router.post('/schedule', scheduleItemValidation, validate, scheduleItem);
router.get('/calendar', getCalendarData);
router.delete('/reset', resetScheduler);

module.exports = router;
