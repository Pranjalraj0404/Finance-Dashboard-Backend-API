const { Router } = require('express');
const dashboardController = require('./dashboard.controller');
const { authenticate } = require('../../middleware/authenticate');
const { authorizeRoles } = require('../../middleware/authorize');

const router = Router();

/**
 * @swagger
 * /dashboard/summary:
 *   get:
 *     tags: [Dashboard]
 *     summary: Get financial summary with aggregated statistics
 *     description: |
 *       Returns: totalIncome, totalExpense, netBalance, categoryTotals,
 *       last5Transactions, topSpendingCategories, averageTransactionValue.
 *       VIEWER: sees own data only. ANALYST/ADMIN: see all appropriate data.
 *     responses:
 *       200:
 *         description: Dashboard summary data
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success: { type: boolean }
 *                 data:
 *                   type: object
 *                   properties:
 *                     totalIncome: { type: number }
 *                     totalExpense: { type: number }
 *                     netBalance: { type: number }
 *                     averageTransactionValue: { type: number }
 */
router.get(
  '/summary',
  authenticate,
  authorizeRoles('VIEWER', 'ANALYST', 'ADMIN'),
  dashboardController.getSummary
);

/**
 * @swagger
 * /dashboard/trends:
 *   get:
 *     tags: [Dashboard]
 *     summary: Get monthly income vs expense trends
 *     description: |
 *       Returns monthly grouped data with income, expense, net balance,
 *       and month-over-month growth percentages.
 *     responses:
 *       200:
 *         description: Monthly trend data
 */
router.get(
  '/trends',
  authenticate,
  authorizeRoles('VIEWER', 'ANALYST', 'ADMIN'),
  dashboardController.getTrends
);

module.exports = router;
