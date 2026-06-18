'use strict';

const express = require('express');
const router  = express.Router();
const { protect } = require('../middleware/auth.middleware');
const { getAll, getByDate, addLink, removeLink } = require('../controllers/studyMaterial.controller');

router.get('/',                          protect, getAll);
router.get('/date/:date',                protect, getByDate);
router.post('/:id/links',                protect, addLink);
router.delete('/:id/links/:linkId',      protect, removeLink);

module.exports = router;
