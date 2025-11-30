import dotenv from 'dotenv';
import { PrismaClient } from '@prisma/client';
import createApp from './app';
import { logger } from '@freight-direct/shared';

const prisma = new PrismaClient();

// Load environment variables
dotenv.config();

const PORT = process.env.OFFERS_SERVICE_PORT || 3003;

const startServer = async () => {
  try {
    // Test database connection
    await prisma.$connect();
    logger.info('Database connected successfully');

    // Create Express app
    const app = createApp();

    // Start server
    const server = app.listen(PORT, () => {
      logger.info(`
        ╔═══════════════════════════════════════════════════════════╗
        ║                                                           ║
        ║             💼  Offers Service - Running  💼             ║
        ║                                                           ║
        ║   Port:        ${PORT.toString().padEnd(44)}║
        ║   Environment: ${(process.env.NODE_ENV || 'development').padEnd(44)}║
        ║                                                           ║
        ║   Health:      http://localhost:${PORT}/health${' '.repeat(20)}║
        ║                                                           ║
        ╚═══════════════════════════════════════════════════════════╝
      `);
    });

    // Graceful shutdown
    const gracefulShutdown = async (signal: string) => {
      logger.info(`${signal} received, shutting down gracefully...`);
      
      server.close(async () => {
        logger.info('HTTP server closed');
        
        await prisma.$disconnect();
        logger.info('Database disconnected');
        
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

