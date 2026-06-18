'use strict';

const express = require('express');
const router  = express.Router();
const { authLimiter } = require('../../middleware/rateLimit.middleware');
const { adminLogin, adminLogout, adminRefresh } = require('../../controllers/admin/admin.auth.controller');

router.post('/login',   authLimiter, adminLogin);
router.post('/logout',  adminLogout);
router.post('/refresh', adminRefresh);

module.exports = router;
