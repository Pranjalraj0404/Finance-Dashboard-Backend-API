const dashboardService = require('./dashboard.service');
const { success } = require('../../utils/apiResponse');

const getSummary = async (req, res, next) => {
  try {
    const summary = await dashboardService.getSummary(req.user);
    return success(res, summary, 'Dashboard summary retrieved');
  } catch (error) {
    next(error);
  }
};

const getTrends = async (req, res, next) => {
  try {
    const trends = await dashboardService.getTrends(req.user);
    return success(res, trends, 'Dashboard trends retrieved');
  } catch (error) {
    next(error);
  }
};

module.exports = { getSummary, getTrends };
