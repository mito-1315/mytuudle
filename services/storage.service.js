'use strict';

const supabase = require('../config/supabase');
const fs = require('fs');
const path = require('path');

/**
 * Upload avatar to Supabase Storage.
 * @param {string} userId
 * @param {string} filePath — local disk path from multer
 * @param {string} mimetype
 * @returns {string} public URL
 */
async function uploadAvatar(userId, filePath, mimetype) {
  const bucket = process.env.PROFILE_PICTURES_BUCKET || 'profile-pictures';
  const ext    = path.extname(filePath);
  const key    = `avatars/${userId}${ext}`;

  try {
    const fileBuffer = fs.readFileSync(filePath);

    const { error } = await supabase.storage
      .from(bucket)
      .upload(key, fileBuffer, {
        contentType: mimetype,
        upsert: true,
      });

    if (error) throw new Error(`Storage upload failed: ${error.message}`);

    const { data } = supabase.storage.from(bucket).getPublicUrl(key);
    return data.publicUrl;
  } finally {
    // Cleanup local temp file under all circumstances
    try { fs.unlinkSync(filePath); } catch (_) {}
  }
}

/**
 * Delete avatar from Supabase Storage.
 * @param {string} userId
 */
async function deleteAvatar(userId) {
  const bucket = process.env.PROFILE_PICTURES_BUCKET || 'profile-pictures';

  // Try common extensions
  for (const ext of ['.jpg', '.jpeg', '.png', '.webp']) {
    const key = `avatars/${userId}${ext}`;
    try {
      await supabase.storage.from(bucket).remove([key]);
    } catch (_) {}
  }
}

module.exports = { uploadAvatar, deleteAvatar };
