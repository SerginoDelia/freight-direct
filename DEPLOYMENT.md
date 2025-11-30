# Freight Direct - Deployment Guide

## 📋 Prerequisites

### For Docker Deployment
- Docker (20.10+)
- Docker Compose (2.0+)
- 8GB+ RAM
- 20GB+ free disk space

### For Kubernetes Deployment
- Kubernetes cluster (1.24+)
- kubectl configured
- 16GB+ RAM across nodes
- 50GB+ storage
- Ingress controller (nginx recommended)
- Metrics server (for HPA)

## 🐳 Docker Deployment

### Step 1: Clone Repository
```bash
git clone https://github.com/your-org/freight-direct.git
cd freight-direct
```

### Step 2: Configure Environment
```bash
# Copy environment template
cp .env.docker .env

# Edit .env with your values
nano .env
```

Required environment variables:
```env
POSTGRES_USER=freight_user
POSTGRES_PASSWORD=your_secure_password
POSTGRES_DB=freight_direct
JWT_SECRET=your_jwt_secret_key
JWT_REFRESH_SECRET=your_refresh_secret_key
```

### Step 3: Build Images
```bash
# Make scripts executable
chmod +x scripts/*.sh

# Build all Docker images
./scripts/build-all.sh
```

### Step 4: Deploy
```bash
# Deploy with Docker Compose
./scripts/deploy-docker.sh
```

### Step 5: Verify Deployment
```bash
# Check running containers
docker-compose ps

# Check logs
docker-compose logs -f

# Access services
# Frontend: http://localhost
# API Gateway: http://localhost:3000
# Auth Service: http://localhost:3001
# Loads Service: http://localhost:3002
# Offers Service: http://localhost:3003
```

### Step 6: Run Migrations
```bash
# Migrations run automatically in deploy script
# To run manually:
docker-compose exec auth-service npx prisma migrate deploy
```

### Step 7: Seed Database (Optional)
```bash
./scripts/seed-database.sh docker
```

### Managing Docker Deployment

**Stop all services:**
```bash
docker-compose down
```

**Stop and remove volumes:**
```bash
docker-compose down -v
```

**View logs:**
```bash
# All services
docker-compose logs -f

# Specific service
docker-compose logs -f api-gateway
```

**Restart a service:**
```bash
docker-compose restart auth-service
```

**Scale a service:**
```bash
docker-compose up -d --scale api-gateway=3
```

## ☸️ Kubernetes Deployment

### Step 1: Prepare Cluster
```bash
# Verify cluster connection
kubectl cluster-info

# Create namespace
kubectl apply -f k8s/base/namespace.yaml
```

### Step 2: Configure Secrets
```bash
# IMPORTANT: Update k8s/base/secrets.yaml with real values
# DO NOT use default values in production!

# Or create secrets from command line
kubectl create secret generic freight-secrets \
  --from-literal=DATABASE_URL='postgresql://user:password@postgres:5432/db' \
  --from-literal=JWT_SECRET='your-jwt-secret' \
  --from-literal=JWT_REFRESH_SECRET='your-refresh-secret' \
  --from-literal=POSTGRES_USER='freight_user' \
  --from-literal=POSTGRES_PASSWORD='your_password' \
  --from-literal=POSTGRES_DB='freight_direct' \
  --namespace freight-direct
```

### Step 3: Build and Push Images

**For Docker Hub:**
```bash
# Tag images
docker tag freight-direct/auth-service:latest yourusername/freight-auth:latest
docker tag freight-direct/loads-service:latest yourusername/freight-loads:latest
docker tag freight-direct/offers-service:latest yourusername/freight-offers:latest
docker tag freight-direct/api-gateway:latest yourusername/freight-gateway:latest
docker tag freight-direct/frontend:latest yourusername/freight-frontend:latest

# Push images
docker push yourusername/freight-auth:latest
docker push yourusername/freight-loads:latest
docker push yourusername/freight-offers:latest
docker push yourusername/freight-gateway:latest
docker push yourusername/freight-frontend:latest

# Update image names in k8s manifests
```

**For Private Registry:**
```bash
# Login to registry
docker login your-registry.com

# Tag and push
docker tag freight-direct/auth-service:latest your-registry.com/freight-auth:latest
docker push your-registry.com/freight-auth:latest
# ... repeat for other services

# Create registry secret
kubectl create secret docker-registry regcred \
  --docker-server=your-registry.com \
  --docker-username=your-username \
  --docker-password=your-password \
  --namespace freight-direct

# Add imagePullSecrets to deployments
```

### Step 4: Deploy to Kubernetes
```bash
# Deploy using script
./scripts/deploy-k8s.sh

# Or manually deploy each component
kubectl apply -f k8s/base/configmap.yaml
kubectl apply -f k8s/base/secrets.yaml
kubectl apply -f k8s/base/postgres.yaml
kubectl apply -f k8s/base/auth-service.yaml
kubectl apply -f k8s/base/loads-service.yaml
kubectl apply -f k8s/base/offers-service.yaml
kubectl apply -f k8s/base/api-gateway.yaml
kubectl apply -f k8s/base/frontend.yaml
kubectl apply -f k8s/base/ingress.yaml
kubectl apply -f k8s/base/hpa.yaml
```

### Step 5: Verify Deployment
```bash
# Check all resources
kubectl get all -n freight-direct

# Check pod status
kubectl get pods -n freight-direct

# Check services
kubectl get svc -n freight-direct

# Check ingress
kubectl get ingress -n freight-direct

# View logs
kubectl logs -f deployment/api-gateway -n freight-direct
```

### Step 6: Access Services

**Using Port Forwarding (Development):**
```bash
# Frontend
kubectl port-forward svc/frontend 8080:80 -n freight-direct

# API Gateway
kubectl port-forward svc/api-gateway 3000:3000 -n freight-direct

# Access at http://localhost:8080
```

**Using Ingress (Production):**
```bash
# Get ingress IP/hostname
kubectl get ingress -n freight-direct

# Configure DNS to point to ingress
# Access at http://your-domain.com
```

### Managing Kubernetes Deployment

**Scale deployments:**
```bash
kubectl scale deployment api-gateway --replicas=5 -n freight-direct
```

**Update image:**
```bash
kubectl set image deployment/auth-service \
  auth-service=yourusername/freight-auth:v2 \
  -n freight-direct
```

**Rollback deployment:**
```bash
kubectl rollout undo deployment/auth-service -n freight-direct
```

**View rollout status:**
```bash
kubectl rollout status deployment/auth-service -n freight-direct
```

**Execute command in pod:**
```bash
# Get pod name
kubectl get pods -n freight-direct

# Execute command
kubectl exec -it <pod-name> -n freight-direct -- /bin/sh
```

**Run migrations:**
```bash
POD=$(kubectl get pod -l app=auth-service -n freight-direct -o jsonpath="{.items[0].metadata.name}")
kubectl exec -it $POD -n freight-direct -- npx prisma migrate deploy
```

## 🔧 Configuration

### Environment Variables

**Auth Service:**
- `AUTH_SERVICE_PORT`: Port number (default: 3001)
- `DATABASE_URL`: PostgreSQL connection string
- `JWT_SECRET`: Secret for access tokens
- `JWT_REFRESH_SECRET`: Secret for refresh tokens
- `JWT_EXPIRES_IN`: Access token expiry (default: 7d)
- `JWT_REFRESH_EXPIRES_IN`: Refresh token expiry (default: 30d)

**Loads Service:**
- `LOADS_SERVICE_PORT`: Port number (default: 3002)
- `DATABASE_URL`: PostgreSQL connection string
- `JWT_SECRET`: Secret for token validation

**Offers Service:**
- `OFFERS_SERVICE_PORT`: Port number (default: 3003)
- `DATABASE_URL`: PostgreSQL connection string
- `JWT_SECRET`: Secret for token validation

**API Gateway:**
- `PORT`: Port number (default: 3000)
- `API_VERSION`: API version (default: v1)
- `AUTH_SERVICE_URL`: Auth service URL
- `LOADS_SERVICE_URL`: Loads service URL
- `OFFERS_SERVICE_URL`: Offers service URL
- `RATE_LIMIT_WINDOW_MS`: Rate limit window
- `RATE_LIMIT_MAX_REQUESTS`: Max requests per window

## 🔒 SSL/TLS Configuration

### For Kubernetes with cert-manager

1. **Install cert-manager:**
```bash
kubectl apply -f https://github.com/cert-manager/cert-manager/releases/download/v1.13.0/cert-manager.yaml
```

2. **Create ClusterIssuer:**
```yaml
apiVersion: cert-manager.io/v1
kind: ClusterIssuer
metadata:
  name: letsencrypt-prod
spec:
  acme:
    server: https://acme-v02.api.letsencrypt.org/directory
    email: your-email@example.com
    privateKeySecretRef:
      name: letsencrypt-prod
    solvers:
    - http01:
        ingress:
          class: nginx
```

3. **Update Ingress:**
```yaml
metadata:
  annotations:
    cert-manager.io/cluster-issuer: "letsencrypt-prod"
spec:
  tls:
  - hosts:
    - freightdirect.com
    - api.freightdirect.com
    secretName: freight-direct-tls
```

## 📊 Monitoring Setup

### Prometheus & Grafana (Kubernetes)

```bash
# Add Helm repo
helm repo add prometheus-community https://prometheus-community.github.io/helm-charts
helm repo update

# Install Prometheus
helm install prometheus prometheus-community/kube-prometheus-stack \
  --namespace monitoring --create-namespace

# Access Grafana
kubectl port-forward svc/prometheus-grafana 3000:80 -n monitoring
# Default credentials: admin/prom-operator
```

### Logging with ELK Stack

```bash
# Install Elasticsearch
helm repo add elastic https://helm.elastic.co
helm install elasticsearch elastic/elasticsearch -n logging --create-namespace

# Install Kibana
helm install kibana elastic/kibana -n logging

# Install Filebeat
helm install filebeat elastic/filebeat -n logging
```

## 🔄 CI/CD Pipeline

### GitHub Actions Example

```yaml
name: Build and Deploy

on:
  push:
    branches: [ main ]

jobs:
  build-and-push:
    runs-on: ubuntu-latest
    steps:
    - uses: actions/checkout@v3
    
    - name: Build images
      run: ./scripts/build-all.sh
    
    - name: Push to registry
      run: |
        echo ${{ secrets.DOCKER_PASSWORD }} | docker login -u ${{ secrets.DOCKER_USERNAME }} --password-stdin
        docker push yourusername/freight-auth:latest
        # ... push other images
    
    - name: Deploy to Kubernetes
      run: |
        kubectl set image deployment/auth-service auth-service=yourusername/freight-auth:${{ github.sha }} -n freight-direct
```

## 🆘 Troubleshooting

### Docker Issues

**Containers won't start:**
```bash
# Check logs
docker-compose logs <service-name>

# Check resource usage
docker stats

# Recreate containers
docker-compose up -d --force-recreate
```

**Database connection issues:**
```bash
# Check if postgres is ready
docker-compose exec postgres pg_isready

# Check connection from service
docker-compose exec auth-service ping postgres
```

### Kubernetes Issues

**Pods in CrashLoopBackOff:**
```bash
# View logs
kubectl logs <pod-name> -n freight-direct

# Describe pod
kubectl describe pod <pod-name> -n freight-direct

# Check events
kubectl get events -n freight-direct --sort-by='.lastTimestamp'
```

**ImagePullBackOff:**
```bash
# Check if image exists
docker pull <image-name>

# Check imagePullSecrets
kubectl get secrets -n freight-direct
```

**Service not accessible:**
```bash
# Check service endpoints
kubectl get endpoints -n freight-direct

# Port forward to test
kubectl port-forward svc/<service-name> 8080:80 -n freight-direct
```

## 📚 Additional Resources

- [Docker Documentation](https://docs.docker.com/)
- [Kubernetes Documentation](https://kubernetes.io/docs/)
- [Prisma Documentation](https://www.prisma.io/docs)
- [Express.js Best Practices](https://expressjs.com/en/advanced/best-practice-performance.html)

