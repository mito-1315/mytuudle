'use strict';

const supabase = require('../config/supabase');
const { success, error } = require('../utils/response');

// GET /api/study-materials  — list all published materials (calendar)
const getAll = async (req, res, next) => {
  try {
    const { data: materials = [] } = await supabase
      .from('study_materials')
      .select('id, title, difficulty, description, scheduled_date, read_time')
      .eq('status', 'published')
      .order('scheduled_date', { ascending: false });

    return success(res, { materials });
  } catch (err) { next(err); }
};

// GET /api/study-materials/date/:date
const getByDate = async (req, res, next) => {
  try {
    const { date } = req.params;
    const userId   = req.user.id;

    const { data: material } = await supabase
      .from('study_materials')
      .select('*')
      .eq('scheduled_date', date)
      .eq('status', 'published')
      .maybeSingle();

    if (!material) return error(res, 'No material scheduled for this date.', 404);

    // User's custom links for this material
    const { data: userLinks = [] } = await supabase
      .from('user_study_links')
      .select('id, label, url, created_at')
      .eq('user_id', userId)
      .eq('study_material_id', material.id)
      .order('created_at', { ascending: true });

    return success(res, { material, userLinks });
  } catch (err) { next(err); }
};

// POST /api/study-materials/:id/links
const addLink = async (req, res, next) => {
  try {
    const { id: materialId } = req.params;
    const { label, url }     = req.body;
    const userId = req.user.id;

    if (!label || !url) return error(res, 'Label and URL are required.', 400);

    const { data: link, error: dbErr } = await supabase
      .from('user_study_links')
      .insert({ user_id: userId, study_material_id: materialId, label, url })
      .select('id, label, url, created_at')
      .single();

    if (dbErr) return error(res, 'Failed to add link.', 500);

    return success(res, { link }, 'Link added', 201);
  } catch (err) { next(err); }
};

// DELETE /api/study-materials/:id/links/:linkId
const removeLink = async (req, res, next) => {
  try {
    const { linkId } = req.params;
    const userId = req.user.id;

    const { error: dbErr } = await supabase
      .from('user_study_links')
      .delete()
      .eq('id', linkId)
      .eq('user_id', userId);  // ensures user can only delete their own links

    if (dbErr) return error(res, 'Failed to remove link.', 500);

    return success(res, {}, 'Link removed');
  } catch (err) { next(err); }
};

module.exports = { getAll, getByDate, addLink, removeLink };
