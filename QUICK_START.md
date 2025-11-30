# Quick Start Guide

## ✅ System Status: OPERATIONAL

All microservices are successfully containerized and running!

## Current Service Status

| Service | Status | Port | Health Endpoint |
|---------|--------|------|-----------------|
| **PostgreSQL** | 🟢 Healthy | 5432 | - |
| **Auth Service** | 🟢 Healthy | 3001 | http://localhost:3001/health |
| **Loads Service** | 🟢 Healthy | 3002 | http://localhost:3002/health |
| **Offers Service** | 🟢 Healthy | 3003 | http://localhost:3003/health |
| **API Gateway** | 🟢 Healthy | 3000 | http://localhost:3000/health |
| **Frontend** | 🟢 Running | 80 | http://localhost |

## Quick Commands

### Start All Services
```bash
docker-compose up -d
```

### Stop All Services
```bash
docker-compose down
```

### View Logs
```bash
# All services
docker-compose logs -f

# Specific service
docker-compose logs -f auth-service
```

### Check Service Health
```bash
# API Gateway (routes to all services)
curl http://localhost:3000/health

# Individual services
curl http://localhost:3001/health  # Auth
curl http://localhost:3002/health  # Loads
curl http://localhost:3003/health  # Offers
```

### Rebuild Services
```bash
# Quick rebuild all
./scripts/build-all.sh

# Rebuild and restart specific service
docker-compose build auth-service
docker-compose up -d auth-service
```

### Database Operations
```bash
# Run migrations
docker-compose exec auth-service npx prisma migrate deploy

# Seed database
./scripts/seed-database.sh

# Access PostgreSQL
docker-compose exec postgres psql -U freight_user -d freight_direct

# Prisma Studio (database GUI)
docker-compose exec auth-service npx prisma studio
```

## API Endpoints

### Through API Gateway (Recommended)
All requests should go through the API Gateway at `http://localhost:3000/api/v1`

**Authentication**
- `POST /api/v1/auth/register` - Register new user
- `POST /api/v1/auth/login` - Login user
- `GET /api/v1/auth/me` - Get current user
- `POST /api/v1/auth/refresh` - Refresh token
- `POST /api/v1/auth/logout` - Logout user

**Loads (Shipper)**
- `POST /api/v1/loads` - Create new load
- `GET /api/v1/loads` - Browse all loads
- `GET /api/v1/loads/my` - Get my loads
- `GET /api/v1/loads/:id` - Get load details
- `PUT /api/v1/loads/:id` - Update load
- `DELETE /api/v1/loads/:id` - Delete load

**Offers (Carrier)**
- `POST /api/v1/offers` - Create offer
- `GET /api/v1/offers/my` - Get my offers
- `GET /api/v1/offers/load/:loadId` - Get offers for load
- `GET /api/v1/offers/:id` - Get offer details
- `POST /api/v1/offers/counter` - Counter offer
- `POST /api/v1/offers/accept` - Accept offer
- `POST /api/v1/offers/reject` - Reject offer
- `POST /api/v1/offers/withdraw` - Withdraw offer

## Architecture Overview

```
┌─────────────┐
│   Browser   │
└──────┬──────┘
       │ http://localhost (port 80)
       │
┌──────▼──────────┐
│    Frontend     │
│   (React)       │
└──────┬──────────┘
       │ http://localhost:3000/api/v1
       │
┌──────▼──────────┐
│  API Gateway    │  ← Rate limiting, routing
└────┬─┬─┬────────┘
     │ │ │
     │ │ └────────┐
     │ │          │
┌────▼─▼────┐ ┌───▼────┐ ┌─────▼─────┐
│   Auth    │ │ Loads  │ │  Offers   │
│  Service  │ │Service │ │  Service  │
│  :3001    │ │ :3002  │ │   :3003   │
└────┬──────┘ └───┬────┘ └─────┬─────┘
     │            │            │
     └────────┬───┴────────────┘
              │
       ┌──────▼───────┐
       │  PostgreSQL  │
       │    :5432     │
       └──────────────┘
```

## Development Workflow

### 1. Make Code Changes
Edit files in:
- `services/auth-service/src/`
- `services/loads-service/src/`
- `services/offers-service/src/`
- `services/api-gateway/src/`
- `services/shared/src/`
- `frontend/src/`

### 2. Rebuild Affected Service
```bash
# For backend services
cd /Users/olorun/Freight-Direct
docker-compose build <service-name>
docker-compose up -d <service-name>

# For frontend
docker-compose build frontend
docker-compose up -d frontend
```

### 3. View Logs
```bash
docker-compose logs -f <service-name>
```

### 4. Test Changes
```bash
# Health check
curl http://localhost:3000/health

# Test specific endpoint
curl -X POST http://localhost:3000/api/v1/auth/register \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"password123","role":"SHIPPER"}'
```

## Troubleshooting

### Services Restarting
```bash
# Check logs
docker-compose logs <service-name>

# Common issues:
# 1. Database not ready - wait for postgres to be healthy
# 2. Missing environment variables - check .env file
# 3. Port conflicts - ensure ports 80, 3000-3003, 5432 are available
```

### Database Issues
```bash
# Reset database
docker-compose down -v  # Warning: deletes all data
docker-compose up -d postgres
docker-compose exec auth-service npx prisma migrate deploy
```

### Clean Rebuild
```bash
# Stop everything
docker-compose down

# Clean Docker cache
docker system prune -f

# Rebuild from scratch
./scripts/build-all.sh
docker-compose up -d
```

## Next Steps

1. **Run Database Migrations**
   ```bash
   docker-compose exec auth-service npx prisma migrate deploy
   ```

2. **Seed Test Data** (if needed)
   ```bash
   ./scripts/seed-database.sh
   ```

3. **Access Frontend**
   Open http://localhost in your browser

4. **Test API**
   Use Postman, curl, or the frontend to test the API

5. **Deploy to Production**
   Follow the deployment guide in `DEPLOYMENT.md`

## Configuration

### Environment Variables
Create a `.env` file in the root directory:

```env
# Database
POSTGRES_USER=freight_user
POSTGRES_PASSWORD=your_secure_password
POSTGRES_DB=freight_direct

# JWT
JWT_SECRET=your-super-secret-jwt-key
JWT_REFRESH_SECRET=your-super-secret-refresh-key
JWT_EXPIRES_IN=7d
JWT_REFRESH_EXPIRES_IN=30d

# Application
NODE_ENV=development
FRONTEND_URL=http://localhost:5173

# Rate Limiting
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX_REQUESTS=100
```

## Monitoring

### Health Checks
```bash
# Check all services
curl http://localhost:3000/health
curl http://localhost:3001/health
curl http://localhost:3002/health
curl http://localhost:3003/health
```

### Container Stats
```bash
docker stats
```

### Database Connections
```bash
docker-compose exec postgres psql -U freight_user -d freight_direct \
  -c "SELECT count(*) FROM pg_stat_activity WHERE datname = 'freight_direct';"
```

## Support

For issues and troubleshooting:
- See `TROUBLESHOOTING.md` for common problems and solutions
- Check `MICROSERVICES_ARCHITECTURE.md` for architecture details
- Review `DEPLOYMENT.md` for production deployment

## What Was Fixed

The application had issues starting due to:
1. ✅ **Fixed**: Missing OpenSSL libraries in Alpine Linux images
2. ✅ **Fixed**: Incorrect Prisma client management in shared package
3. ✅ **Fixed**: Obsolete docker-compose version attribute

All issues have been resolved and the system is now fully operational!
