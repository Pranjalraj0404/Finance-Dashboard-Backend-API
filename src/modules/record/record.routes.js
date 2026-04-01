const { Router } = require('express');
const recordController = require('./record.controller');
const { authenticate } = require('../../middleware/authenticate');
const { authorizeRoles } = require('../../middleware/authorize');
const { validate } = require('../../middleware/validate');
const {
  createRecordSchema,
  updateRecordSchema,
  recordQuerySchema,
  recordIdParamSchema,
} = require('./record.schema');

const router = Router();

/**
 * @swagger
 * /records:
 *   post:
 *     tags: [Financial Records]
 *     summary: Create a new financial record (ADMIN only)
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [amount, type, category]
 *             properties:
 *               userId:
 *                 type: string
 *                 description: Target user ID (optional, defaults to current user)
 *               amount:
 *                 type: number
 *                 example: 5000
 *               type:
 *                 type: string
 *                 enum: [INCOME, EXPENSE]
 *               category:
 *                 type: string
 *                 example: Salary
 *               date:
 *                 type: string
 *                 format: date
 *               note:
 *                 type: string
 *     responses:
 *       201:
 *         description: Record created
 *       403:
 *         description: Forbidden
 */
router.post(
  '/',
  authenticate,
  authorizeRoles('ADMIN'),
  validate(createRecordSchema),
  recordController.createRecord
);

/**
 * @swagger
 * /records:
 *   get:
 *     tags: [Financial Records]
 *     summary: Get all records (ANALYST, ADMIN)
 *     description: ANALYST sees own records; ADMIN sees all records
 *     parameters:
 *       - in: query
 *         name: page
 *         schema: { type: integer, default: 1 }
 *       - in: query
 *         name: limit
 *         schema: { type: integer, default: 10 }
 *       - in: query
 *         name: type
 *         schema: { type: string, enum: [INCOME, EXPENSE] }
 *       - in: query
 *         name: category
 *         schema: { type: string }
 *       - in: query
 *         name: startDate
 *         schema: { type: string, format: date }
 *       - in: query
 *         name: endDate
 *         schema: { type: string, format: date }
 *     responses:
 *       200:
 *         description: Paginated list of records
 */
router.get(
  '/',
  authenticate,
  authorizeRoles('ANALYST', 'ADMIN'),
  validate(recordQuerySchema, 'query'),
  recordController.getRecords
);

/**
 * @swagger
 * /records/{id}:
 *   get:
 *     tags: [Financial Records]
 *     summary: Get a single record by ID
 *     description: Ownership enforced for non-ADMIN users
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200:
 *         description: Record details
 *       403:
 *         description: Not owner
 *       404:
 *         description: Not found
 */
router.get(
  '/:id',
  authenticate,
  authorizeRoles('ANALYST', 'ADMIN'),
  validate(recordIdParamSchema, 'params'),
  recordController.getRecordById
);

/**
 * @swagger
 * /records/{id}:
 *   put:
 *     tags: [Financial Records]
 *     summary: Update a record (ADMIN only)
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               amount: { type: number }
 *               type: { type: string, enum: [INCOME, EXPENSE] }
 *               category: { type: string }
 *               date: { type: string, format: date }
 *               note: { type: string }
 *     responses:
 *       200:
 *         description: Record updated
 */
router.put(
  '/:id',
  authenticate,
  authorizeRoles('ADMIN'),
  validate(recordIdParamSchema, 'params'),
  validate(updateRecordSchema),
  recordController.updateRecord
);

/**
 * @swagger
 * /records/{id}:
 *   delete:
 *     tags: [Financial Records]
 *     summary: Soft-delete a record (ADMIN only)
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200:
 *         description: Record soft-deleted
 */
router.delete(
  '/:id',
  authenticate,
  authorizeRoles('ADMIN'),
  validate(recordIdParamSchema, 'params'),
  recordController.deleteRecord
);

module.exports = router;
