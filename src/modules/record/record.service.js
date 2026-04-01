const { FinancialRecord } = require('../../models/financialRecord.model');
const { ApiError } = require('../../utils/apiError');

// Enforce data ownership so non-admins only see their own records.
const buildFilter = (query, user) => {
  const filter = { deletedAt: null }; // Exclude soft-deleted

  // Data ownership: non-ADMIN users can only access their own records
  if (user.role !== 'ADMIN') {
    filter.userId = user._id;
  }

  if (query.type) filter.type = query.type;
  if (query.category) filter.category = query.category;

  if (query.startDate || query.endDate) {
    filter.date = {};
    if (query.startDate) filter.date.$gte = new Date(query.startDate);
    if (query.endDate) filter.date.$lte = new Date(query.endDate);
  }

  return filter;
};


const createRecord = async (data, adminUser) => {
  // Prevent assigning records to non-existent users
  if (data.userId) {
    const mongoose = require('mongoose');
    const { User } = require('../../models/user.model');
    const targetUser = await User.findById(data.userId);
    if (!targetUser) {
      throw ApiError.notFound('Target user for this record does not exist');
    }
  }

  const record = await FinancialRecord.create({
    ...data,
    userId: data.userId || adminUser._id,
    date: data.date ? new Date(data.date) : new Date(),
  });

  return record;
};


const getRecords = async (query, user) => {
  const page = query.page || 1;
  const limit = query.limit || 10;
  const skip = (page - 1) * limit;

  const filter = buildFilter(query, user);

  const [records, total] = await Promise.all([
    FinancialRecord.find(filter)
      .populate('userId', 'name email role')
      .sort({ date: -1 })
      .skip(skip)
      .limit(limit),
    FinancialRecord.countDocuments(filter),
  ]);

  return {
    records,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    },
  };
};


const getRecordById = async (id, user) => {
  const record = await FinancialRecord.findOne({ _id: id, deletedAt: null }).populate(
    'userId',
    'name email role'
  );

  if (!record) {
    throw ApiError.notFound('Record not found');
  }

  // Data ownership check
  if (user.role !== 'ADMIN' && record.userId._id.toString() !== user._id.toString()) {
    throw ApiError.forbidden('You can only access your own records');
  }

  return record;
};


const updateRecord = async (id, data) => {
  const record = await FinancialRecord.findOneAndUpdate(
    { _id: id, deletedAt: null },
    { ...data, ...(data.date && { date: new Date(data.date) }) },
    { new: true, runValidators: true }
  );

  if (!record) {
    throw ApiError.notFound('Record not found');
  }

  return record;
};


const deleteRecord = async (id) => {
  const record = await FinancialRecord.findOneAndUpdate(
    { _id: id, deletedAt: null },
    { deletedAt: new Date() },
    { new: true }
  );

  if (!record) {
    throw ApiError.notFound('Record not found');
  }

  return record;
};

module.exports = { createRecord, getRecords, getRecordById, updateRecord, deleteRecord };
