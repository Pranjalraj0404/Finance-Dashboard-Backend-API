const recordService = require('./record.service');
const { success, created, paginated } = require('../../utils/apiResponse');

const createRecord = async (req, res, next) => {
  try {
    const record = await recordService.createRecord(req.body, req.user);
    return created(res, record, 'Financial record created');
  } catch (error) {
    next(error);
  }
};

const getRecords = async (req, res, next) => {
  try {
    const result = await recordService.getRecords(req.query, req.user);
    return paginated(res, result.records, result.pagination, 'Records retrieved');
  } catch (error) {
    next(error);
  }
};

const getRecordById = async (req, res, next) => {
  try {
    const record = await recordService.getRecordById(req.params.id, req.user);
    return success(res, record, 'Record retrieved');
  } catch (error) {
    next(error);
  }
};

const updateRecord = async (req, res, next) => {
  try {
    const record = await recordService.updateRecord(req.params.id, req.body);
    return success(res, record, 'Record updated');
  } catch (error) {
    next(error);
  }
};

const deleteRecord = async (req, res, next) => {
  try {
    await recordService.deleteRecord(req.params.id);
    return res.status(204).send();
  } catch (error) {
    next(error);
  }
};

module.exports = { createRecord, getRecords, getRecordById, updateRecord, deleteRecord };
