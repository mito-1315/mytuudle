'use strict';

const { getUserAnalytics, getHeatmap } = require('../services/analytics.service');
const { success } = require('../utils/response');

// GET /api/analytics/me?range=today|7d|30d|3m
const getMyAnalytics = async (req, res, next) => {
  try {
    const { range = '30d' } = req.query;
    const data = await getUserAnalytics(req.user.id, range);
    return success(res, data);
  } catch (err) { next(err); }
};

// GET /api/analytics/me/heatmap
const getMyHeatmap = async (req, res, next) => {
  try {
    const heatmap = await getHeatmap(req.user.id);
    return success(res, { heatmap });
  } catch (err) { next(err); }
};

module.exports = { getMyAnalytics, getMyHeatmap };
