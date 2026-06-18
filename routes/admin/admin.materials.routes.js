'use strict';

const express = require('express');
const router  = express.Router();
const { protectAdmin } = require('../../middleware/admin.middleware');
const {
  listMaterials, getMaterial, createMaterial, updateMaterial,
  deleteMaterial, publishMaterial, scheduleMaterial,
} = require('../../controllers/admin/admin.materials.controller');

router.use(protectAdmin);

router.get('/', listMaterials);
router.get('/:id', getMaterial);
router.post('/', createMaterial);
router.patch('/:id', updateMaterial);
router.delete('/:id', deleteMaterial);
router.patch('/:id/publish', publishMaterial);
router.patch('/:id/schedule', scheduleMaterial);

module.exports = router;
