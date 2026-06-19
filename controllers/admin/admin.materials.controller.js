'use strict';

const supabase = require('../../config/supabase');
const { success, error } = require('../../utils/response');

// GET /api/superUserAdmin/study-materials
const listMaterials = async (req, res, next) => {
  try {
    const { search = '', status, page = 1, limit = 20 } = req.query;
    const from = (page - 1) * limit;

    let query = supabase
      .from('study_materials')
      .select('*', { count: 'exact' })
      .order('created_at', { ascending: false })
      .range(from, from + parseInt(limit) - 1);

    if (status) query = query.eq('status', status);
    if (search) query = query.ilike('title', `%${search}%`);

    const { data: materials = [], count, error: dbErr } = await query;
    if (dbErr) return error(res, `Failed to retrieve study materials: ${dbErr.message}`, 500);

    const formatted = materials.map(m => ({
      id:            m.id,
      title:         m.title,
      difficulty:    m.difficulty,
      description:   m.description,
      codeExample:   m.code_example,
      keyTakeaways:  m.key_takeaways || [],
      commonMistakes:m.common_mistakes || [],
      importantNotes:m.important_notes,
      links:         m.reference_links || [],
      readTime:      m.read_time,
      status:        m.status,
      scheduledDate: m.scheduled_date,
      createdAt:     m.created_at,
    }));

    return success(res, { materials: formatted, total: count, page: parseInt(page) });
  } catch (err) { next(err); }
};

// GET /api/superUserAdmin/study-materials/:id
const getMaterial = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { data: m, error: dbErr } = await supabase
      .from('study_materials')
      .select('*')
      .eq('id', id)
      .maybeSingle();

    if (dbErr || !m) return error(res, 'Study material not found.', 404);

    return success(res, {
      material: {
        id:            m.id,
        title:         m.title,
        difficulty:    m.difficulty,
        description:   m.description,
        codeExample:   m.code_example,
        keyTakeaways:  m.key_takeaways || [],
        commonMistakes:m.common_mistakes || [],
        importantNotes:m.important_notes,
        links:         m.reference_links || [],
        readTime:      m.read_time,
        status:        m.status,
        scheduledDate: m.scheduled_date,
        createdAt:     m.created_at,
      }
    });
  } catch (err) { next(err); }
};

// POST /api/superUserAdmin/study-materials
const createMaterial = async (req, res, next) => {
  try {
    const {
      title, difficulty, description, codeExample, keyTakeaways,
      commonMistakes, importantNotes, links, readTime, status, scheduledDate,
    } = req.body;

    if (!title) return error(res, 'Title is required.', 400);

    const { data: material, error: dbErr } = await supabase
      .from('study_materials')
      .insert({
        title,
        difficulty:      difficulty || 'Beginner',
        description,
        code_example:    codeExample,
        key_takeaways:   keyTakeaways || [],
        common_mistakes: commonMistakes || [],
        important_notes: importantNotes,
        reference_links: links || [],
        read_time:       readTime ? parseInt(readTime) : 30,
        status:          status || 'draft',
        scheduled_date:  scheduledDate || null,
        created_by:      req.admin.id,
      })
      .select('*')
      .single();

    if (dbErr) return error(res, `Failed to create study material: ${dbErr.message}`, 500);

    return success(res, { material }, 'Study material created', 201);
  } catch (err) { next(err); }
};

// PATCH /api/superUserAdmin/study-materials/:id
const updateMaterial = async (req, res, next) => {
  try {
    const { id } = req.params;
    const allowed = [
      'title', 'difficulty', 'description', 'code_example', 'key_takeaways',
      'common_mistakes', 'important_notes', 'reference_links', 'read_time',
      'status', 'scheduled_date',
    ];

    const fieldMap = {
      codeExample:    'code_example',
      keyTakeaways:   'key_takeaways',
      commonMistakes: 'common_mistakes',
      importantNotes: 'important_notes',
      links:          'reference_links',
      readTime:       'read_time',
      scheduledDate:  'scheduled_date',
    };

    const updates = {};
    Object.keys(req.body).forEach(k => {
      const col = fieldMap[k] || k;
      if (allowed.includes(col)) {
        if (col === 'read_time') {
          updates[col] = req.body[k] ? parseInt(req.body[k]) : null;
        } else {
          updates[col] = req.body[k];
        }
      }
    });

    const { data: material, error: dbErr } = await supabase
      .from('study_materials')
      .update(updates)
      .eq('id', id)
      .select('*')
      .single();

    if (dbErr) return error(res, `Failed to update study material: ${dbErr.message}`, 500);

    return success(res, { material }, 'Study material updated');
  } catch (err) { next(err); }
};

// DELETE /api/superUserAdmin/study-materials/:id
const deleteMaterial = async (req, res, next) => {
  try {
    const { id } = req.params;

    // Verify the material exists
    const { data: existing } = await supabase
      .from('study_materials')
      .select('id')
      .eq('id', id)
      .maybeSingle();

    if (!existing) return error(res, 'Study material not found.', 404);

    // Null out daily_assignments that reference this material
    // (FK is ON DELETE SET NULL but Supabase may need explicit handling)
    const { error: assErr } = await supabase
      .from('daily_assignments')
      .update({ study_material_id: null })
      .eq('study_material_id', id);

    if (assErr) return error(res, `Failed to unlink assignments: ${assErr.message}`, 500);

    // Delete the material (cascades to user_study_links automatically)
    const { error: dbErr } = await supabase
      .from('study_materials')
      .delete()
      .eq('id', id);

    if (dbErr) return error(res, `Failed to delete study material: ${dbErr.message}`, 500);

    return success(res, {}, 'Study material deleted');
  } catch (err) { next(err); }
};

// PATCH /api/superUserAdmin/study-materials/:id/publish
const publishMaterial = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { data: material, error: dbErr } = await supabase
      .from('study_materials')
      .update({ status: 'published' })
      .eq('id', id)
      .select('*')
      .single();

    if (dbErr) return error(res, `Failed to publish study material: ${dbErr.message}`, 500);

    return success(res, { material }, 'Study material published');
  } catch (err) { next(err); }
};

// PATCH /api/superUserAdmin/study-materials/:id/schedule
const scheduleMaterial = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { date } = req.body;

    if (!date) return error(res, 'Schedule date is required.', 400);

    const { data: material, error: dbErr } = await supabase
      .from('study_materials')
      .update({ scheduled_date: date, status: 'published' })
      .eq('id', id)
      .select('*')
      .single();

    if (dbErr) return error(res, `Failed to schedule study material: ${dbErr.message}`, 500);

    return success(res, { material }, 'Study material scheduled');
  } catch (err) { next(err); }
};

module.exports = {
  listMaterials,
  getMaterial,
  createMaterial,
  updateMaterial,
  deleteMaterial,
  publishMaterial,
  scheduleMaterial,
};
