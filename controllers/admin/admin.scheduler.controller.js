'use strict';

const supabase = require('../../config/supabase');
const { success, error } = require('../../utils/response');

// GET /api/superUserAdmin/scheduler/today
const getTodayAssignments = async (req, res, next) => {
  try {
    const today = new Date().toISOString().split('T')[0];

    // Get concept
    const { data: assignment, error: assErr } = await supabase
      .from('daily_assignments')
      .select('id, assigned_date, study_material_id, study_materials(id, title, difficulty, read_time)')
      .eq('assigned_date', today)
      .maybeSingle();

    if (assErr) return error(res, `Failed to retrieve today's concept: ${assErr.message}`, 500);

    // Get challenges
    const { data: challenges = [], error: chalErr } = await supabase
      .from('daily_challenges')
      .select('id, assigned_date, order_index, problem_id, problems(id, title, difficulty)')
      .eq('assigned_date', today)
      .order('order_index', { ascending: true });

    if (chalErr) return error(res, `Failed to retrieve today's challenges: ${chalErr.message}`, 500);

    return success(res, {
      date: today,
      concept: assignment ? {
        id:         assignment.study_materials?.id,
        title:      assignment.study_materials?.title,
        difficulty: assignment.study_materials?.difficulty,
        readTime:   assignment.study_materials?.read_time,
      } : null,
      challenges: challenges.map(c => ({
        id:         c.problems?.id,
        title:      c.problems?.title,
        difficulty: c.problems?.difficulty,
        orderIndex: c.order_index,
      })),
    });
  } catch (err) { next(err); }
};

// POST /api/superUserAdmin/scheduler/concept
const setTodayConcept = async (req, res, next) => {
  try {
    const { studyMaterialId, date } = req.body;
    const assignedDate = date || new Date().toISOString().split('T')[0];

    // If studyMaterialId is falsy, clear/delete the assignment for this date
    if (!studyMaterialId) {
      const { error: delErr } = await supabase
        .from('daily_assignments')
        .delete()
        .eq('assigned_date', assignedDate);

      if (delErr) return error(res, `Failed to clear concept: ${delErr.message}`, 500);

      // Unschedule the study material that was assigned to this date
      await supabase
        .from('study_materials')
        .update({ scheduled_date: null })
        .eq('scheduled_date', assignedDate);

      return success(res, { assignedDate }, 'Concept cleared successfully');
    }

    // Verify study material exists
    const { data: material } = await supabase
      .from('study_materials')
      .select('id, title')
      .eq('id', studyMaterialId)
      .maybeSingle();

    if (!material) return error(res, 'Study material not found.', 404);

    // Upsert assignment
    const { error: upsertErr } = await supabase
      .from('daily_assignments')
      .upsert({
        assigned_date:     assignedDate,
        study_material_id: studyMaterialId,
        created_by:        req.admin.id,
      }, { onConflict: 'assigned_date' });

    if (upsertErr) return error(res, `Failed to assign concept: ${upsertErr.message}`, 500);

    // Update study material schedule date and publish it
    await supabase
      .from('study_materials')
      .update({ scheduled_date: assignedDate, status: 'published' })
      .eq('id', studyMaterialId);

    return success(res, { assignedDate, material }, 'Concept assigned successfully');
  } catch (err) { next(err); }
};

// POST /api/superUserAdmin/scheduler/challenges
const setTodayChallenges = async (req, res, next) => {
  try {
    const { problemIds = [], date } = req.body;
    const assignedDate = date || new Date().toISOString().split('T')[0];

    // Delete existing challenges for the date
    const { error: delErr } = await supabase
      .from('daily_challenges')
      .delete()
      .eq('assigned_date', assignedDate);

    if (delErr) return error(res, `Failed to clear previous challenges: ${delErr.message}`, 500);

    if (problemIds.length === 0) {
      return success(res, {}, 'Challenges cleared for today.');
    }

    // Insert new challenges
    const rows = problemIds.map((pId, idx) => ({
      assigned_date: assignedDate,
      problem_id:    pId,
      order_index:   idx,
      created_by:    req.admin.id,
    }));

    const { error: insErr } = await supabase
      .from('daily_challenges')
      .insert(rows);

    if (insErr) return error(res, `Failed to assign challenges: ${insErr.message}`, 500);

    return success(res, { assignedDate, count: problemIds.length }, 'Challenges assigned successfully');
  } catch (err) { next(err); }
};

// POST /api/superUserAdmin/scheduler/schedule
// Schedules either a concept or dynamic challenge for a future date
const scheduleItem = async (req, res, next) => {
  try {
    const { type, targetId, date } = req.body;

    if (!type || !targetId || !date) {
      return error(res, 'type (concept/challenge), targetId and date are required.', 400);
    }

    if (type === 'concept') {
      const { data: material } = await supabase
        .from('study_materials')
        .select('id')
        .eq('id', targetId)
        .maybeSingle();

      if (!material) return error(res, 'Study material not found.', 404);

      const { error: upsertErr } = await supabase
        .from('daily_assignments')
        .upsert({
          assigned_date:     date,
          study_material_id: targetId,
          created_by:        req.admin.id,
        }, { onConflict: 'assigned_date' });

      if (upsertErr) return error(res, `Failed to schedule concept: ${upsertErr.message}`, 500);

      // Update study material schedule date and publish it
      await supabase
        .from('study_materials')
        .update({ scheduled_date: date, status: 'published' })
        .eq('id', targetId);

      return success(res, {}, 'Concept scheduled successfully');
    } else if (type === 'challenge') {
      // Find current max order index for that date
      const { data: existing } = await supabase
        .from('daily_challenges')
        .select('order_index')
        .eq('assigned_date', date)
        .order('order_index', { ascending: false })
        .limit(1);

      const nextOrder = existing && existing.length > 0 ? existing[0].order_index + 1 : 0;

      const { error: insErr } = await supabase
        .from('daily_challenges')
        .insert({
          assigned_date: date,
          problem_id:    targetId,
          order_index:   nextOrder,
          created_by:    req.admin.id,
        });

      if (insErr) return error(res, `Failed to schedule challenge: ${insErr.message}`, 500);

      return success(res, {}, 'Challenge scheduled successfully');
    } else {
      return error(res, "Invalid type. Must be 'concept' or 'challenge'.", 400);
    }
  } catch (err) { next(err); }
};

// GET /api/superUserAdmin/scheduler/calendar
const getCalendarData = async (req, res, next) => {
  try {
    // Get all scheduled concepts
    const { data: assignments = [], error: assErr } = await supabase
      .from('daily_assignments')
      .select('id, assigned_date, study_materials(id, title)');

    if (assErr) return error(res, `Failed to fetch calendar concepts: ${assErr.message}`, 500);

    // Get all scheduled challenges
    const { data: challenges = [], error: chalErr } = await supabase
      .from('daily_challenges')
      .select('id, assigned_date, problems(id, title)');

    if (chalErr) return error(res, `Failed to fetch calendar challenges: ${chalErr.message}`, 500);

    // Combine by date
    const calendar = {};

    assignments.forEach(a => {
      const date = a.assigned_date;
      if (!calendar[date]) calendar[date] = { concept: null, challenges: [] };
      calendar[date].concept = a.study_materials ? {
        id:    a.study_materials.id,
        title: a.study_materials.title,
      } : null;
    });

    challenges.forEach(c => {
      const date = c.assigned_date;
      if (!calendar[date]) calendar[date] = { concept: null, challenges: [] };
      if (c.problems) {
        calendar[date].challenges.push({
          id:    c.problems.id,
          title: c.problems.title,
        });
      }
    });

    // Format as list of objects
    const list = Object.keys(calendar).map(date => ({
      date,
      concept:    calendar[date].concept,
      challenges: calendar[date].challenges,
    }));

    return success(res, { calendar: list });
  } catch (err) { next(err); }
};

// DELETE /api/superUserAdmin/scheduler/reset
// Resets (clears) all assignments for a specific date: concept + challenges
const resetScheduler = async (req, res, next) => {
  try {
    const { date } = req.body;

    if (!date || !/^\d{4}-\d{2}-\d{2}$/.test(date)) {
      return error(res, 'A valid date in YYYY-MM-DD format is required.', 400);
    }

    // Delete the concept (daily_assignment) for the date
    const { error: assErr } = await supabase
      .from('daily_assignments')
      .delete()
      .eq('assigned_date', date);

    if (assErr) return error(res, `Failed to reset concept: ${assErr.message}`, 500);

    // Delete all challenges for the date
    const { error: chalErr } = await supabase
      .from('daily_challenges')
      .delete()
      .eq('assigned_date', date);

    if (chalErr) return error(res, `Failed to reset challenges: ${chalErr.message}`, 500);

    return success(res, { date }, `Schedule for ${date} has been reset successfully.`);
  } catch (err) { next(err); }
};

module.exports = {
  getTodayAssignments,
  setTodayConcept,
  setTodayChallenges,
  scheduleItem,
  getCalendarData,
  resetScheduler,
};
