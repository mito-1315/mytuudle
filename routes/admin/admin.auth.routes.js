'use strict';

const express = require('express');
const router  = express.Router();
const { authLimiter } = require('../../middleware/rateLimit.middleware');
const { adminLogin, adminLogout, adminRefresh } = require('../../controllers/admin/admin.auth.controller');
const { adminLoginValidation } = require('../../validations/admin.validation');
const { validate } = require('../../middleware/validate.middleware');

router.post('/login',   authLimiter, adminLoginValidation, validate, adminLogin);
router.post('/logout',  adminLogout);
router.post('/refresh', adminRefresh);

module.exports = router;
