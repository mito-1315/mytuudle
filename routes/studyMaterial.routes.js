'use strict';

const express = require('express');
const router  = express.Router();
const { protect } = require('../middleware/auth.middleware');
const { getAll, getByDate, addLink, removeLink } = require('../controllers/studyMaterial.controller');
const { getByDateValidation, addLinkValidation, removeLinkValidation } = require('../validations/studyMaterial.validation');
const { validate } = require('../middleware/validate.middleware');

router.get('/',                          protect, getAll);
router.get('/date/:date',                protect, getByDateValidation, validate, getByDate);
router.post('/:id/links',                protect, addLinkValidation, validate, addLink);
router.delete('/:id/links/:linkId',      protect, removeLinkValidation, validate, removeLink);

module.exports = router;
