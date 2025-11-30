import express, { Application } from 'express';
import cors from 'cors';
import helmet from 'helmet';
import compression from 'compression';
import morgan from 'morgan';
import { errorHandler, notFoundHandler, logger, morganStream } from '@freight-direct/shared';
import loadsRoutes from './loads.routes';

const createApp = (): Application => {
  const app = express();

  // Security middleware
  app.use(helmet());

  // CORS
  app.use(
    cors({
      origin: process.env.FRONTEND_URL || 'http://localhost:5173',
      credentials: true,
    })
  );

  // Body parsing middleware
  app.use(express.json({ limit: '10mb' }));
  app.use(express.urlencoded({ extended: true, limit: '10mb' }));

  // Compression
  app.use(compression());

  // HTTP request logging
  if (process.env.NODE_ENV === 'development') {
    app.use(morgan('dev', { stream: morganStream }));
  } else {
    app.use(morgan('combined', { stream: morganStream }));
  }

  // Health check
  app.get('/health', (req, res) => {
    res.status(200).json({
      success: true,
      service: 'loads-service',
      message: 'Loads service is healthy',
      timestamp: new Date().toISOString(),
    });
  });

  // Routes
  app.use('/loads', loadsRoutes);

  // 404 handler
  app.use(notFoundHandler);

  // Global error handler
  app.use(errorHandler);

  logger.info('Loads Service configured');

  return app;
};

export default createApp;

