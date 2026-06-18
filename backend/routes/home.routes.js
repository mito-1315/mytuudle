'use strict';

const express = require('express');
const router  = express.Router();
const { protect } = require('../middleware/auth.middleware');
const { getDaily } = require('../controllers/home.controller');

router.get('/daily', protect, getDaily);

module.exports = router;
