import express, { Application } from 'express';
import cors from 'cors';
import helmet from 'helmet';
import compression from 'compression';
import morgan from 'morgan';
import config from '@config/index';
import logger, { morganStream } from '@shared/utils/logger';
import { errorHandler, notFoundHandler } from '@shared/middleware/errorHandler';
import { apiLimiter } from '@shared/middleware/rateLimiter';

// Import routes
import authRoutes from '@modules/auth/auth.routes';
import loadsRoutes from '@modules/loads/loads.routes';
import offersRoutes from '@modules/offers/offers.routes';

/**
 * Create Express application
 */
const createApp = (): Application => {
  const app = express();

  // Security middleware
  app.use(helmet());

  // CORS
  app.use(
    cors({
      origin: config.frontend.url,
      credentials: true,
    })
  );

  // Body parsing middleware
  app.use(express.json({ limit: '10mb' }));
  app.use(express.urlencoded({ extended: true, limit: '10mb' }));

  // Compression
  app.use(compression());

  // HTTP request logging
  if (config.env === 'development') {
    app.use(morgan('dev', { stream: morganStream }));
  } else {
    app.use(morgan('combined', { stream: morganStream }));
  }

  // Health check
  app.get('/health', (req, res) => {
    res.status(200).json({
      success: true,
      message: 'Server is healthy',
      timestamp: new Date().toISOString(),
      environment: config.env,
    });
  });

  // API routes
  const apiRouter = express.Router();

  // Apply rate limiter to all API routes
  apiRouter.use(apiLimiter);

  // Mount module routes
  apiRouter.use('/auth', authRoutes);
  apiRouter.use('/loads', loadsRoutes);
  apiRouter.use('/offers', offersRoutes);

  // Mount API router
  app.use(`/api/${config.apiVersion}`, apiRouter);

  // API documentation route
  app.get('/api', (req, res) => {
    res.json({
      success: true,
      message: 'Freight Direct API',
      version: config.apiVersion,
      endpoints: {
        auth: `/api/${config.apiVersion}/auth`,
        loads: `/api/${config.apiVersion}/loads`,
        offers: `/api/${config.apiVersion}/offers`,
      },
      documentation: 'https://docs.freightdirect.com', // TODO: Add actual docs
    });
  });

  // 404 handler
  app.use(notFoundHandler);

  // Global error handler (must be last)
  app.use(errorHandler);

  logger.info('Express application configured');

  return app;
};

export default createApp;

