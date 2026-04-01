const { z } = require('zod');

const createRecordSchema = z.object({
  userId: z.string().regex(/^[0-9a-fA-F]{24}$/, 'Invalid user ID').optional(),
  amount: z.number().positive('Amount must be greater than 0'),
  type: z.enum(['INCOME', 'EXPENSE']),
  category: z.enum([
    'Salary', 'Freelance', 'Investment', 'Food', 'Transport',
    'Utilities', 'Entertainment', 'Healthcare', 'Education',
    'Shopping', 'Rent', 'Other',
  ]),
  date: z.string().datetime({ offset: true }).or(z.string().regex(/^\d{4}-\d{2}-\d{2}$/)).optional(),
  note: z.string().max(500).optional(),
});

const updateRecordSchema = z.object({
  amount: z.number().positive('Amount must be greater than 0').optional(),
  type: z.enum(['INCOME', 'EXPENSE']).optional(),
  category: z.enum([
    'Salary', 'Freelance', 'Investment', 'Food', 'Transport',
    'Utilities', 'Entertainment', 'Healthcare', 'Education',
    'Shopping', 'Rent', 'Other',
  ]).optional(),
  date: z.string().datetime({ offset: true }).or(z.string().regex(/^\d{4}-\d{2}-\d{2}$/)).optional(),
  note: z.string().max(500).optional(),
}).refine((data) => Object.keys(data).length > 0, {
  message: 'At least one field must be provided for update',
});

const recordQuerySchema = z.object({
  page: z.coerce.number().int().positive().default(1).optional(),
  limit: z.coerce.number().int().positive().max(100).default(10).optional(),
  type: z.enum(['INCOME', 'EXPENSE']).optional(),
  category: z.string().optional(),
  startDate: z.string().datetime({ offset: true }).or(z.string().regex(/^\d{4}-\d{2}-\d{2}$/)).optional(),
  endDate: z.string().datetime({ offset: true }).or(z.string().regex(/^\d{4}-\d{2}-\d{2}$/)).optional(),
});

const recordIdParamSchema = z.object({
  id: z.string().regex(/^[0-9a-fA-F]{24}$/, 'Invalid record ID format'),
});

module.exports = { createRecordSchema, updateRecordSchema, recordQuerySchema, recordIdParamSchema };
