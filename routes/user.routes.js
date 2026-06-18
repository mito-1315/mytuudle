'use strict';

const express = require('express');
const router  = express.Router();
const { protect } = require('../middleware/auth.middleware');
const { handleUpload } = require('../middleware/upload.middleware');
const {
  getMe, updateMe, uploadAvatarHandler, removeAvatar, changePassword,
} = require('../controllers/user.controller');
const { updateMeValidation, changePasswordValidation } = require('../validations/user.validation');
const { validate } = require('../middleware/validate.middleware');

router.get('/',              protect, getMe);       // GET /api/users/me
router.patch('/',            protect, updateMeValidation, validate, updateMe);    // PATCH /api/users/me

// Avatar
router.post('/avatar',    protect, handleUpload, uploadAvatarHandler); // POST /api/users/me/avatar
router.delete('/avatar',  protect, removeAvatar);                      // DELETE /api/users/me/avatar

// Password
router.patch('/password', protect, changePasswordValidation, validate, changePassword); // PATCH /api/users/me/password

module.exports = router;
