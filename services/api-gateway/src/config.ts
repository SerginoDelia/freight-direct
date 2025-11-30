export const config = {
  port: parseInt(process.env.PORT || '3000', 10),
  env: process.env.NODE_ENV || 'development',
  apiVersion: process.env.API_VERSION || 'v1',
  
  services: {
    auth: process.env.AUTH_SERVICE_URL || 'http://localhost:3001',
    loads: process.env.LOADS_SERVICE_URL || 'http://localhost:3002',
    offers: process.env.OFFERS_SERVICE_URL || 'http://localhost:3003',
  },
  
  frontend: {
    url: process.env.FRONTEND_URL || 'http://localhost:5173',
  },
  
  rateLimit: {
    windowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS || '900000', 10), // 15 minutes
    maxRequests: parseInt(process.env.RATE_LIMIT_MAX_REQUESTS || '100', 10),
  },
};

