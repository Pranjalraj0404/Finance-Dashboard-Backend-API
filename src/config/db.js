const mongoose = require('mongoose');
const { env } = require('./env');
const { logger } = require('./logger');

const connectDB = async () => {
  try {
    await mongoose.connect(env.MONGODB_URI);
    logger.info(' MongoDB connected successfully');
  } catch (error) {
    logger.error({ err: error }, ' MongoDB connection failed');
    process.exit(1);
  }

  mongoose.connection.on('error', (err) => {
    logger.error({ err }, 'MongoDB connection error');
  });

  mongoose.connection.on('disconnected', () => {
    logger.warn('MongoDB disconnected');
  });
};

module.exports = { connectDB };
