# Troubleshooting Guide

## Issue Fixed: Prisma Client Initialization Error

### Problem
When initially starting the microservices with Docker Compose, all backend services (auth-service, loads-service, offers-service) were failing with the following error:

```
PrismaClientInitializationError: Unable to require(`/app/node_modules/.prisma/client/libquery_engine-linux-musl.so.node`).
Error loading shared library libssl.so.1.1: No such file or directory
```

### Root Causes

1. **Missing OpenSSL Library**: Alpine Linux (node:20-alpine) doesn't include OpenSSL libraries by default, which are required by Prisma's query engine.

2. **Incorrect Prisma Client Management**: The shared package was trying to export a Prisma client instance, but Prisma client should be instantiated per service, not shared globally.

### Solutions Implemented

#### 1. Fixed Prisma Client Architecture
- **Removed** Prisma client from the shared package (`services/shared/src/database/prisma.ts`)
- **Updated** each service to create its own Prisma client instance:
  - `services/auth-service/src/auth.service.ts`
  - `services/auth-service/src/server.ts`
  - `services/loads-service/src/loads.service.ts`
  - `services/loads-service/src/server.ts`
  - `services/offers-service/src/offers.service.ts`
  - `services/offers-service/src/server.ts`

#### 2. Added OpenSSL to Dockerfiles
Updated all three service Dockerfiles to install OpenSSL:

**services/auth-service/Dockerfile**
**services/loads-service/Dockerfile**
**services/offers-service/Dockerfile**

Added to both builder and production stages:
```dockerfile
# Install OpenSSL for Prisma
RUN apk add --no-cache openssl
```

#### 3. Cleaned Shared Package
- Removed Prisma dependencies from `services/shared/package.json`
- Rebuilt the shared package without Prisma
- Ensured clean build artifacts

#### 4. Fixed docker-compose.yml
- Removed obsolete `version: '3.8'` attribute (no longer needed in Docker Compose v2+)

### Verification

All services are now healthy and responding:

```bash
# API Gateway
curl http://localhost:3000/health
# {"success":true,"service":"api-gateway","message":"API Gateway is healthy",...}

# Auth Service
curl http://localhost:3001/health
# {"success":true,"service":"auth-service","message":"Auth service is healthy",...}

# Loads Service
curl http://localhost:3002/health
# {"success":true,"service":"loads-service","message":"Loads service is healthy",...}

# Offers Service
curl http://localhost:3003/health
# {"success":true,"service":"offers-service","message":"Offers service is healthy",...}
```

### Service Status

```
NAME                     STATUS                   PORTS
freight-api-gateway      Up (healthy)             0.0.0.0:3000->3000/tcp
freight-auth-service     Up (healthy)             0.0.0.0:3001->3001/tcp
freight-frontend         Up (health: starting)    0.0.0.0:80->80/tcp
freight-loads-service    Up (healthy)             0.0.0.0:3002->3002/tcp
freight-offers-service   Up (healthy)             0.0.0.0:3003->3003/tcp
freight-postgres         Up (healthy)             0.0.0.0:5432->5432/tcp
```

## Common Commands

### Check Service Status
```bash
docker-compose ps
```

### View Logs
```bash
# All services
docker-compose logs -f

# Specific service
docker-compose logs -f auth-service
docker-compose logs -f loads-service
docker-compose logs -f offers-service
docker-compose logs -f api-gateway
```

### Run Database Migrations
```bash
docker-compose exec auth-service npx prisma migrate deploy
```

### Rebuild Services
```bash
# Rebuild all services
./scripts/build-all.sh

# Rebuild specific services with docker-compose
docker-compose build --no-cache auth-service loads-service offers-service

# Restart services
docker-compose down
docker-compose up -d
```

### Access Service Shell
```bash
docker-compose exec auth-service sh
docker-compose exec loads-service sh
docker-compose exec offers-service sh
```

### Database Access
```bash
# Connect to PostgreSQL
docker-compose exec postgres psql -U freight_user -d freight_direct

# Or using Prisma Studio (from a service)
docker-compose exec auth-service npx prisma studio
```

## Future Considerations

### Production Deployment
When deploying to production:

1. **Use specific OpenSSL version** in Dockerfiles for reproducibility
2. **Set up proper secrets management** (don't use default JWT secrets)
3. **Configure resource limits** in Kubernetes manifests
4. **Set up monitoring** and logging aggregation
5. **Implement distributed tracing** for request tracking across services

### Performance Optimization
- Consider connection pooling for database connections
- Implement caching layer (Redis) for frequently accessed data
- Use CDN for frontend static assets
- Enable Prisma query caching

### Security Hardening
- Run containers as non-root users (already implemented)
- Implement network policies in Kubernetes
- Use secrets for sensitive environment variables
- Enable HTTPS/TLS for all services
- Implement rate limiting (already in API Gateway)

## Additional Resources

- [Prisma with Docker](https://www.prisma.io/docs/guides/deployment/deployment-guides/deploying-to-docker)
- [Docker Compose Documentation](https://docs.docker.com/compose/)
- [Kubernetes Best Practices](https://kubernetes.io/docs/concepts/configuration/overview/)
- [Microservices Architecture](./MICROSERVICES_ARCHITECTURE.md)
- [Deployment Guide](./DEPLOYMENT.md)

