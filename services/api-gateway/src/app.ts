import express, { Application } from 'express';
import cors from 'cors';
import helmet from 'helmet';
import compression from 'compression';
import morgan from 'morgan';
import rateLimit from 'express-rate-limit';
import { createProxyMiddleware } from 'http-proxy-middleware';
import { logger, morganStream } from '@freight-direct/shared';
import { config } from './config';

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

  // Rate limiter
  const limiter = rateLimit({
    windowMs: config.rateLimit.windowMs,
    max: config.rateLimit.maxRequests,
    message: 'Too many requests from this IP, please try again later',
    standardHeaders: true,
    legacyHeaders: false,
  });

  app.use(limiter);

  // Health check
  app.get('/health', (req, res) => {
    res.status(200).json({
      success: true,
      service: 'api-gateway',
      message: 'API Gateway is healthy',
      timestamp: new Date().toISOString(),
      services: {
        auth: config.services.auth,
        loads: config.services.loads,
        offers: config.services.offers,
      },
    });
  });

  // API documentation
  app.get(`/api/${config.apiVersion}`, (req, res) => {
    res.json({
      success: true,
      message: 'Freight Direct API Gateway',
      version: config.apiVersion,
      endpoints: {
        auth: `/api/${config.apiVersion}/auth`,
        loads: `/api/${config.apiVersion}/loads`,
        offers: `/api/${config.apiVersion}/offers`,
      },
      documentation: 'https://docs.freightdirect.com',
    });
  });

  // Route proxies with proxy configuration
  app.use(
    `/api/${config.apiVersion}/auth`,
    createProxyMiddleware({
      target: config.services.auth,
      changeOrigin: true,
      pathRewrite: {
        [`^/api/${config.apiVersion}/auth`]: '/auth',
      },
      onProxyReq: (proxyReq: any, req: any, res: any) => {
        logger.debug(`Proxying ${req.method} ${req.path} to auth-service`);
      },
      onError: (err: any, req: any, res: any) => {
        logger.error('Proxy error (auth-service):', err);
        res.status(500).json({
          success: false,
          error: {
            message: 'Service temporarily unavailable',
            statusCode: 500,
          },
        });
      },
    } as any)
  );

  app.use(
    `/api/${config.apiVersion}/loads`,
    createProxyMiddleware({
      target: config.services.loads,
      changeOrigin: true,
      pathRewrite: {
        [`^/api/${config.apiVersion}/loads`]: '/loads',
      },
      onProxyReq: (proxyReq: any, req: any, res: any) => {
        logger.debug(`Proxying ${req.method} ${req.path} to loads-service`);
      },
      onError: (err: any, req: any, res: any) => {
        logger.error('Proxy error (loads-service):', err);
        res.status(500).json({
          success: false,
          error: {
            message: 'Service temporarily unavailable',
            statusCode: 500,
          },
        });
      },
    } as any)
  );

  app.use(
    `/api/${config.apiVersion}/offers`,
    createProxyMiddleware({
      target: config.services.offers,
      changeOrigin: true,
      pathRewrite: {
        [`^/api/${config.apiVersion}/offers`]: '/offers',
      },
      onProxyReq: (proxyReq: any, req: any, res: any) => {
        logger.debug(`Proxying ${req.method} ${req.path} to offers-service`);
      },
      onError: (err: any, req: any, res: any) => {
        logger.error('Proxy error (offers-service):', err);
        res.status(500).json({
          success: false,
          error: {
            message: 'Service temporarily unavailable',
            statusCode: 500,
          },
        });
      },
    } as any)
  );

  // 404 handler
  app.use((req, res) => {
    res.status(404).json({
      success: false,
      error: {
        message: `Route ${req.originalUrl} not found`,
        statusCode: 404,
      },
    });
  });

  logger.info('API Gateway configured');

  return app;
};

export default createApp;

