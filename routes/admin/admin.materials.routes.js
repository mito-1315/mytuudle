'use strict';

const express = require('express');
const router  = express.Router();
const { protectAdmin } = require('../../middleware/admin.middleware');
const {
  listMaterials, getMaterial, createMaterial, updateMaterial,
  deleteMaterial, publishMaterial, scheduleMaterial,
} = require('../../controllers/admin/admin.materials.controller');
const { uuidParamValidation, createMaterialValidation, updateMaterialValidation, scheduleMaterialValidation } = require('../../validations/admin.validation');
const { validate } = require('../../middleware/validate.middleware');

router.use(protectAdmin);

router.get('/', listMaterials);
router.get('/:id', uuidParamValidation('id'), validate, getMaterial);
router.post('/', createMaterialValidation, validate, createMaterial);
router.patch('/:id', updateMaterialValidation, validate, updateMaterial);
router.delete('/:id', uuidParamValidation('id'), validate, deleteMaterial);
router.patch('/:id/publish', uuidParamValidation('id'), validate, publishMaterial);
router.patch('/:id/schedule', scheduleMaterialValidation, validate, scheduleMaterial);

module.exports = router;
