'use strict';

const express = require('express');
const router  = express.Router();
const { register, login, refresh, logout } = require('../controllers/auth.controller');
const { registerValidation, loginValidation } = require('../validations/auth.validation');
const { validate } = require('../middleware/validate.middleware');
const { authLimiter } = require('../middleware/rateLimit.middleware');

router.post('/register', authLimiter, registerValidation, validate, register);
router.post('/login',    authLimiter, loginValidation,    validate, login);
router.post('/refresh',  refresh);
router.post('/logout',   logout);

module.exports = router;
