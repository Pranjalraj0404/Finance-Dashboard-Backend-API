const app = require('./app');
const { connectDB } = require('./config/db');
const { env } = require('./config/env');
const { logger } = require('./config/logger');

const startServer = async () => {
  // Connect to MongoDB
  await connectDB();

  const server = app.listen(env.PORT, () => {
    logger.info(` Server running on port ${env.PORT} in ${env.NODE_ENV} mode`);
    logger.info(` API Docs: http://localhost:${env.PORT}/api-docs`);
    logger.info(`  Health:   http://localhost:${env.PORT}/health`);
  });

  const shutdown = (signal) => {
    logger.info(`${signal} received. Shutting down gracefully...`);
    server.close(() => {
      logger.info('HTTP server closed');
      const mongoose = require('mongoose');
      mongoose.connection.close(false, () => {
        logger.info('MongoDB connection closed');
        process.exit(0);
      });
    });

    // Force close after 10s
    setTimeout(() => {
      logger.error('Could not close connections in time, forcefully shutting down');
      process.exit(1);
    }, 10000);
  };

  process.on('SIGTERM', () => shutdown('SIGTERM'));
  process.on('SIGINT', () => shutdown('SIGINT'));

  process.on('unhandledRejection', (reason) => {
    logger.error({ err: reason }, 'Unhandled Rejection');
    shutdown('UNHANDLED_REJECTION');
  });

  process.on('uncaughtException', (error) => {
    logger.error({ err: error }, 'Uncaught Exception');
    shutdown('UNCAUGHT_EXCEPTION');
  });
};

startServer();
