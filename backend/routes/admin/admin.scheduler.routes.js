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
} = require('../../controllers/admin/admin.scheduler.controller');

router.use(protectAdmin);

router.get('/today', getTodayAssignments);
router.post('/concept', setTodayConcept);
router.post('/challenges', setTodayChallenges);
router.post('/schedule', scheduleItem);
router.get('/calendar', getCalendarData);

module.exports = router;
