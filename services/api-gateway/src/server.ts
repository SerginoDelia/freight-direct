import dotenv from 'dotenv';
import createApp from './app';
import { logger } from '@freight-direct/shared';
import { config } from './config';

// Load environment variables
dotenv.config();

const startServer = async () => {
  try {
    // Create Express app
    const app = createApp();

    // Start server
    const server = app.listen(config.port, () => {
      logger.info(`
        ╔═══════════════════════════════════════════════════════════╗
        ║                                                           ║
        ║          🚪  API Gateway - Running  🚪                   ║
        ║                                                           ║
        ║   Port:        ${config.port.toString().padEnd(44)}║
        ║   Environment: ${config.env.padEnd(44)}║
        ║   API Version: ${config.apiVersion.padEnd(44)}║
        ║                                                           ║
        ║   Health:      http://localhost:${config.port}/health${' '.repeat(17)}║
        ║   API Docs:    http://localhost:${config.port}/api/${config.apiVersion}${' '.repeat(14)}║
        ║                                                           ║
        ║   Services:                                               ║
        ║     - Auth:   ${config.services.auth.padEnd(42)}║
        ║     - Loads:  ${config.services.loads.padEnd(42)}║
        ║     - Offers: ${config.services.offers.padEnd(42)}║
        ║                                                           ║
        ╚═══════════════════════════════════════════════════════════╝
      `);
    });

    // Graceful shutdown
    const gracefulShutdown = (signal: string) => {
      logger.info(`${signal} received, shutting down gracefully...`);
      
      server.close(() => {
        logger.info('HTTP server closed');
        process.exit(0);
      });

      setTimeout(() => {
        logger.error('Forcing shutdown after timeout');
        process.exit(1);
      }, 10000);
    };

    process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));
    process.on('SIGINT', () => gracefulShutdown('SIGINT'));

    process.on('uncaughtException', (error) => {
      logger.error('Uncaught Exception:', error);
      gracefulShutdown('uncaughtException');
    });

    process.on('unhandledRejection', (reason, promise) => {
      logger.error('Unhandled Rejection at:', promise, 'reason:', reason);
      gracefulShutdown('unhandledRejection');
    });

  } catch (error) {
    logger.error('Failed to start server:', error);
    process.exit(1);
  }
};

startServer();

