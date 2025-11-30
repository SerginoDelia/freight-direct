# Freight Direct - Microservices Architecture

## 🏗️ Architecture Overview

Freight Direct has been converted from a monolithic application to a microservices architecture with the following components:

```
┌─────────────────────────────────────────────────────────────┐
│                         Frontend (React)                     │
│                     Nginx + Vite (Port 80)                   │
└──────────────────────────┬──────────────────────────────────┘
                           │
                           ▼
┌─────────────────────────────────────────────────────────────┐
│                    API Gateway (Port 3000)                   │
│              Express + http-proxy-middleware                 │
│                  Routes: /api/v1/{service}                   │
└──────────────────────────┬──────────────────────────────────┘
                           │
        ┌──────────────────┼──────────────────┐
        ▼                  ▼                  ▼
┌──────────────┐  ┌──────────────┐  ┌──────────────┐
│Auth Service  │  │Loads Service │  │Offers Service│
│  Port 3001   │  │  Port 3002   │  │  Port 3003   │
└──────┬───────┘  └──────┬───────┘  └──────┬───────┘
       │                 │                  │
       └─────────────────┼──────────────────┘
                         ▼
                ┌─────────────────┐
                │   PostgreSQL    │
                │    Port 5432    │
                └─────────────────┘
```

## 📦 Services

### 1. **Auth Service** (Port 3001)
- **Responsibility**: User authentication, registration, JWT token management
- **Endpoints**:
  - `POST /auth/register` - Register new user
  - `POST /auth/login` - User login
  - `GET /auth/me` - Get current user
  - `POST /auth/refresh` - Refresh access token
  - `POST /auth/logout` - Logout user
- **Database Access**: Users, Tokens, ShipperProfile, CarrierProfile

### 2. **Loads Service** (Port 3002)
- **Responsibility**: Freight load management
- **Endpoints**:
  - `GET /loads` - List all loads (with filters)
  - `GET /loads/my` - Get shipper's loads
  - `GET /loads/:id` - Get load details
  - `POST /loads` - Create new load
  - `PATCH /loads/:id` - Update load
  - `DELETE /loads/:id` - Delete load
- **Database Access**: Loads, ShipperProfile

### 3. **Offers Service** (Port 3003)
- **Responsibility**: Offer management, negotiations, contracts
- **Endpoints**:
  - `GET /offers/my` - Get carrier's offers
  - `GET /offers/load/:loadId` - Get offers for a load
  - `GET /offers/:id` - Get offer details
  - `POST /offers` - Create new offer
  - `POST /offers/:id/counter` - Counter offer
  - `POST /offers/:id/accept` - Accept offer
  - `POST /offers/:id/reject` - Reject offer
  - `POST /offers/:id/withdraw` - Withdraw offer
- **Database Access**: Offers, Contracts, Payments, Shipments, CarrierProfile

### 4. **API Gateway** (Port 3000)
- **Responsibility**: Single entry point, request routing, rate limiting
- **Features**:
  - Request routing to appropriate services
  - Rate limiting (100 req/15min by default)
  - CORS handling
  - Health checks
  - Request/response logging

### 5. **Frontend** (Port 80)
- **Technology**: React + Vite + TypeScript + Tailwind CSS
- **Served by**: Nginx
- **Features**:
  - SPA with client-side routing
  - Gzip compression
  - Static asset caching
  - Health check endpoint

### 6. **Shared Package**
- **Purpose**: Common utilities used across all services
- **Contents**:
  - Error classes (AppError, NotFoundError, etc.)
  - Middleware (auth, validate, errorHandler)
  - Logger (Winston)
  - Database client (Prisma)

## 🗄️ Database Strategy

**Current**: Shared PostgreSQL database
- All services connect to the same database
- Simpler for development and transactions
- Good for initial microservices migration

**Future**: Database per service (optional)
- Each service could have its own database
- Better isolation and independence
- Requires event-driven communication

## 🔐 Authentication Flow

```
1. User → Frontend: Login credentials
2. Frontend → API Gateway → Auth Service: POST /auth/login
3. Auth Service → Database: Verify credentials
4. Auth Service → Frontend: JWT access token + refresh token
5. Frontend stores tokens in local storage
6. Frontend → API Gateway: Requests with Authorization: Bearer <token>
7. Each Service: Validates JWT independently (shared secret)
```

## 🚀 Inter-Service Communication

**Current**: Synchronous HTTP via API Gateway
- Client → API Gateway → Service
- Services don't communicate directly
- Simple and straightforward

**Future Options**:
- Service-to-service HTTP calls
- Message queue (RabbitMQ, Kafka)
- Event-driven architecture
- gRPC for internal communication

## 📊 Scaling Strategy

### Horizontal Pod Autoscaling (HPA)
Each service can scale independently based on:
- CPU utilization (target: 70%)
- Memory utilization (target: 80%)

### Scaling Configuration
- **API Gateway**: 3-10 replicas
- **Auth Service**: 2-8 replicas
- **Loads Service**: 2-8 replicas
- **Offers Service**: 2-8 replicas
- **Frontend**: 3-10 replicas

## 🔍 Monitoring & Health Checks

Each service exposes:
- **Health endpoint**: `GET /health`
- **Liveness probe**: Ensures service is running
- **Readiness probe**: Ensures service is ready to accept traffic

## 🛡️ Security Features

1. **Helmet**: Security headers
2. **CORS**: Configured for specific origins
3. **Rate Limiting**: Prevents abuse
4. **JWT Authentication**: Secure token-based auth
5. **Input Validation**: Zod schema validation
6. **Non-root containers**: Docker best practice

## 📈 Benefits of This Architecture

✅ **Independent Deployment**: Deploy services separately
✅ **Technology Flexibility**: Use different tech stacks per service
✅ **Scalability**: Scale services independently based on load
✅ **Fault Isolation**: Failure in one service doesn't crash others
✅ **Team Autonomy**: Different teams can own different services
✅ **Easier Maintenance**: Smaller codebases are easier to understand

## 🔄 Migration Path

### Phase 1: Monolith → Microservices (✅ Complete)
- Extract business logic into separate services
- Create API Gateway
- Containerize all components

### Phase 2: Production Deployment
- Deploy to Kubernetes
- Set up monitoring (Prometheus, Grafana)
- Configure logging aggregation (ELK stack)
- Set up CI/CD pipelines

### Phase 3: Advanced Features
- Implement service mesh (Istio, Linkerd)
- Add distributed tracing (Jaeger, Zipkin)
- Event-driven communication
- Separate databases per service

## 📝 API Versioning

Current: `/api/v1/{service}/{endpoint}`

This allows for:
- Breaking changes in v2 without affecting v1 clients
- Gradual migration of clients
- Backward compatibility

## 🧪 Testing Strategy

- **Unit Tests**: Test individual functions
- **Integration Tests**: Test service endpoints
- **Contract Tests**: Ensure services communicate correctly
- **End-to-End Tests**: Test entire user flows
- **Load Tests**: Verify performance under load

## 📚 Documentation

- **API Documentation**: Swagger/OpenAPI (TODO)
- **Architecture Diagrams**: This document
- **Deployment Guides**: DEPLOYMENT.md
- **Development Setup**: README.md

