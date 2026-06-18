'use strict';

const supabase = require('../config/supabase');
const { success, error } = require('../utils/response');

// GET /api/problems/:problemId/draft
const getDraft = async (req, res, next) => {
  try {
    const { problemId } = req.params;
    const userId = req.user.id;

    const { data: draft, error: dbErr } = await supabase
      .from('user_problem_drafts')
      .select('draft_code, language, last_saved_at, updated_at')
      .eq('user_id', userId)
      .eq('problem_id', problemId)
      .maybeSingle();

    if (dbErr) return error(res, 'Failed to fetch draft.', 500);

    return success(res, { draft: draft || null });
  } catch (err) { next(err); }
};

// POST /api/problems/:problemId/draft
const saveDraft = async (req, res, next) => {
  try {
    const { problemId } = req.params;
    const { draftCode } = req.body;
    const userId = req.user.id;

    if (!draftCode && draftCode !== '') {
      return error(res, 'Draft code is required.', 400);
    }

    const { data: draft, error: dbErr } = await supabase
      .from('user_problem_drafts')
      .upsert({
        user_id: userId,
        problem_id: problemId,
        draft_code: draftCode,
        language: 'Java',
        last_saved_at: new Date().toISOString()
      }, { onConflict: 'user_id,problem_id' })
      .select()
      .single();

    if (dbErr) {
      return error(res, `Failed to save draft: ${dbErr.message}`, 500);
    }

    return success(res, { draft });
  } catch (err) { next(err); }
};

module.exports = { getDraft, saveDraft };
