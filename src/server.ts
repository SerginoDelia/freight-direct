import createApp from './app';
import config from '@config/index';
import logger from '@shared/utils/logger';
import prisma from '@shared/database/prisma';

/**
 * Bootstrap the application
 */
const startServer = async () => {
  try {
    // Test database connection
    await prisma.$connect();
    logger.info('Database connected successfully');

    // Create Express app
    const app = createApp();

    // Start server
    const server = app.listen(config.port, () => {
      logger.info(`
        ╔═══════════════════════════════════════════════════════════╗
        ║                                                           ║
        ║   🚚  Freight Direct API - Brokerless Marketplace  🚚    ║
        ║                                                           ║
        ║   Environment: ${config.env.padEnd(44)}║
        ║   Port:        ${config.port.toString().padEnd(44)}║
        ║   API Version: ${config.apiVersion.padEnd(44)}║
        ║                                                           ║
        ║   Health:      http://localhost:${config.port}/health${' '.repeat(17)}║
        ║   API Docs:    http://localhost:${config.port}/api${' '.repeat(20)}║
        ║                                                           ║
        ╚═══════════════════════════════════════════════════════════╝
      `);
    });

    // Graceful shutdown
    const gracefulShutdown = async (signal: string) => {
      logger.info(`${signal} received, shutting down gracefully...`);
      
      server.close(async () => {
        logger.info('HTTP server closed');
        
        // Disconnect from database
        await prisma.$disconnect();
        logger.info('Database disconnected');
        
        process.exit(0);
      });

      // Force shutdown after 10 seconds
      setTimeout(() => {
        logger.error('Forcing shutdown after timeout');
        process.exit(1);
      }, 10000);
    };

    // Handle shutdown signals
    process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));
    process.on('SIGINT', () => gracefulShutdown('SIGINT'));

    // Handle uncaught exceptions
    process.on('uncaughtException', (error) => {
      logger.error('Uncaught Exception:', error);
      gracefulShutdown('uncaughtException');
    });

    // Handle unhandled promise rejections
    process.on('unhandledRejection', (reason, promise) => {
      logger.error('Unhandled Rejection at:', promise, 'reason:', reason);
      gracefulShutdown('unhandledRejection');
    });

  } catch (error) {
    logger.error('Failed to start server:', error);
    process.exit(1);
  }
};

// Start the server
startServer();

