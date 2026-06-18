'use strict';

const express = require('express');
const router  = express.Router();
const { protect } = require('../middleware/auth.middleware');
const { getChallenges, getDates } = require('../controllers/challenge.controller');

router.get('/',      protect, getChallenges);
router.get('/dates', protect, getDates);

module.exports = router;
