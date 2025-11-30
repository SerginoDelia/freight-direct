# Kubernetes Deployment Guide

## Overview

This directory contains Kubernetes manifests for deploying the Freight Direct microservices application to a Kubernetes cluster.

## Directory Structure

```
k8s/
├── base/                          # Base manifests for all environments
│   ├── namespace.yaml             # Namespace definition
│   ├── configmap.yaml             # Application configuration
│   ├── secrets.yaml               # Sensitive data (template)
│   ├── postgres.yaml              # PostgreSQL database
│   ├── db-migration-job.yaml     # Database migration job
│   ├── auth-service.yaml          # Auth microservice
│   ├── loads-service.yaml         # Loads microservice
│   ├── offers-service.yaml        # Offers microservice
│   ├── api-gateway.yaml           # API Gateway
│   ├── frontend.yaml              # React frontend
│   ├── ingress.yaml               # Ingress rules
│   └── hpa.yaml                   # Horizontal Pod Autoscalers
├── overlays/
│   ├── development/               # Development-specific configs
│   │   ├── kustomization.yaml
│   │   ├── configmap-patch.yaml
│   │   └── replica-patch.yaml
│   └── production/                # Production-specific configs
│       ├── kustomization.yaml
│       └── resource-limits-patch.yaml
└── kustomization.yaml             # Root kustomization file

```

## Prerequisites

### Required Tools
- `kubectl` (v1.24+)
- `kustomize` (v4.0+) or use `kubectl apply -k`
- Access to a Kubernetes cluster (v1.24+)

### Required Cluster Components
1. **Ingress Controller** - NGINX Ingress Controller recommended
   ```bash
   kubectl apply -f https://raw.githubusercontent.com/kubernetes/ingress-nginx/controller-v1.8.1/deploy/static/provider/cloud/deploy.yaml
   ```

2. **Metrics Server** - Required for HPA (Horizontal Pod Autoscaler)
   ```bash
   kubectl apply -f https://github.com/kubernetes-sigs/metrics-server/releases/latest/download/components.yaml
   ```

3. **Storage Class** - Ensure a default storage class exists
   ```bash
   kubectl get storageclass
   ```

4. **Cert Manager** (Optional) - For automatic TLS certificates
   ```bash
   kubectl apply -f https://github.com/cert-manager/cert-manager/releases/download/v1.13.0/cert-manager.yaml
   ```

## Configuration

### 1. Update Secrets

**CRITICAL**: Never commit actual secrets to version control!

Edit `base/secrets.yaml` and replace placeholder values:

```yaml
stringData:
  DATABASE_URL: "postgresql://user:STRONG_PASSWORD@postgres:5432/freight_direct"
  JWT_SECRET: "GENERATE_STRONG_RANDOM_SECRET"
  JWT_REFRESH_SECRET: "GENERATE_DIFFERENT_STRONG_RANDOM_SECRET"
  POSTGRES_USER: "freight_user"
  POSTGRES_PASSWORD: "STRONG_DATABASE_PASSWORD"
  POSTGRES_DB: "freight_direct"
```

**Better approach**: Use external secret management:
```bash
# Using kubectl create secret
kubectl create secret generic freight-secrets \
  --from-literal=DATABASE_URL='postgresql://user:password@postgres:5432/freight_direct' \
  --from-literal=JWT_SECRET='your-secret-here' \
  --from-literal=JWT_REFRESH_SECRET='your-refresh-secret-here' \
  --from-literal=POSTGRES_USER='freight_user' \
  --from-literal=POSTGRES_PASSWORD='strong-password' \
  --from-literal=POSTGRES_DB='freight_direct' \
  --namespace freight-direct
```

### 2. Update Ingress Domain

Edit `base/ingress.yaml` and replace domains:

```yaml
rules:
  - host: freightdirect.com           # Replace with your domain
  - host: api.freightdirect.com       # Replace with your API domain
```

### 3. Configure TLS/SSL

Uncomment the TLS section in `base/ingress.yaml`:

```yaml
spec:
  tls:
  - hosts:
    - freightdirect.com
    - api.freightdirect.com
    secretName: freight-direct-tls
```

### 4. Update Image Tags (Production)

Edit `overlays/production/kustomization.yaml` to use specific version tags instead of `latest`:

```yaml
images:
  - name: freight-direct/auth-service
    newTag: v1.2.3  # Use semantic versioning
```

## Deployment

### Development Deployment

```bash
# Build and push images to your registry
cd /path/to/Freight-Direct
./scripts/build-all.sh

# Tag and push to registry (if using remote cluster)
docker tag freight-direct/auth-service:latest myregistry.com/freight-direct/auth-service:dev
docker push myregistry.com/freight-direct/auth-service:dev
# ... repeat for other services

# Deploy to development
kubectl apply -k k8s/overlays/development

# Check deployment status
kubectl get pods -n freight-direct
kubectl get svc -n freight-direct
kubectl get ingress -n freight-direct
```

### Production Deployment

```bash
# Update image tags in overlays/production/kustomization.yaml

# Deploy to production
kubectl apply -k k8s/overlays/production

# Monitor rollout
kubectl rollout status deployment/auth-service -n freight-direct
kubectl rollout status deployment/loads-service -n freight-direct
kubectl rollout status deployment/offers-service -n freight-direct
kubectl rollout status deployment/api-gateway -n freight-direct
kubectl rollout status deployment/frontend -n freight-direct
```

### Base Deployment (All Environments)

If you don't need environment-specific configs:

```bash
kubectl apply -k k8s/
```

## Database Migration

The database migration job runs automatically when you deploy, but you can manually trigger it:

```bash
# Delete existing job (if it exists)
kubectl delete job db-migration -n freight-direct

# Re-apply the migration job
kubectl apply -f k8s/base/db-migration-job.yaml

# Watch the migration logs
kubectl logs -f job/db-migration -n freight-direct

# Check job status
kubectl get jobs -n freight-direct
```

## Verification

### Check Pod Status
```bash
kubectl get pods -n freight-direct
```

Expected output:
```
NAME                              READY   STATUS    RESTARTS   AGE
auth-service-xxx-yyy              1/1     Running   0          5m
loads-service-xxx-yyy             1/1     Running   0          5m
offers-service-xxx-yyy            1/1     Running   0          5m
api-gateway-xxx-yyy               1/1     Running   0          5m
frontend-xxx-yyy                  1/1     Running   0          5m
postgres-xxx-yyy                  1/1     Running   0          5m
```

### Check Services
```bash
kubectl get svc -n freight-direct
```

### Check Ingress
```bash
kubectl get ingress -n freight-direct
kubectl describe ingress freight-direct-ingress -n freight-direct
```

### Test Health Endpoints
```bash
# Port-forward to test locally
kubectl port-forward svc/api-gateway 3000:3000 -n freight-direct

# In another terminal
curl http://localhost:3000/health
```

### Check HPA Status
```bash
kubectl get hpa -n freight-direct
```

### View Logs
```bash
# All pods
kubectl logs -f -l app=auth-service -n freight-direct

# Specific service
kubectl logs -f deployment/auth-service -n freight-direct
kubectl logs -f deployment/loads-service -n freight-direct
kubectl logs -f deployment/offers-service -n freight-direct
kubectl logs -f deployment/api-gateway -n freight-direct
```

## Scaling

### Manual Scaling
```bash
# Scale a deployment
kubectl scale deployment auth-service --replicas=5 -n freight-direct

# Scale all backend services
kubectl scale deployment auth-service loads-service offers-service --replicas=3 -n freight-direct
```

### Auto-Scaling
HPA is configured to automatically scale based on CPU and memory:
- **API Gateway**: 3-10 replicas
- **Auth Service**: 2-8 replicas
- **Loads Service**: 2-8 replicas
- **Offers Service**: 2-8 replicas
- **Frontend**: 3-10 replicas

Monitor auto-scaling:
```bash
kubectl get hpa -n freight-direct -w
```

## Updates and Rollbacks

### Rolling Update
```bash
# Update image
kubectl set image deployment/auth-service auth-service=freight-direct/auth-service:v2.0.0 -n freight-direct

# Watch rollout
kubectl rollout status deployment/auth-service -n freight-direct
```

### Rollback
```bash
# Rollback to previous version
kubectl rollout undo deployment/auth-service -n freight-direct

# Rollback to specific revision
kubectl rollout history deployment/auth-service -n freight-direct
kubectl rollout undo deployment/auth-service --to-revision=2 -n freight-direct
```

## Troubleshooting

### Pod Not Starting
```bash
# Describe pod for events
kubectl describe pod <pod-name> -n freight-direct

# Check logs
kubectl logs <pod-name> -n freight-direct

# Check previous logs if container restarted
kubectl logs <pod-name> --previous -n freight-direct
```

### Service Connection Issues
```bash
# Check service endpoints
kubectl get endpoints -n freight-direct

# Test service connectivity from another pod
kubectl run -it --rm debug --image=alpine --restart=Never -n freight-direct -- sh
# Inside the pod:
apk add curl
curl http://auth-service:3001/health
```

### Database Connection Issues
```bash
# Check PostgreSQL pod
kubectl logs deployment/postgres -n freight-direct

# Connect to PostgreSQL
kubectl exec -it deployment/postgres -n freight-direct -- psql -U freight_user -d freight_direct

# Test connection from service pod
kubectl exec -it deployment/auth-service -n freight-direct -- sh
# Inside the pod:
npx prisma db pull
```

### Ingress Not Working
```bash
# Check ingress controller
kubectl get pods -n ingress-nginx

# Check ingress events
kubectl describe ingress freight-direct-ingress -n freight-direct

# Check ingress controller logs
kubectl logs -n ingress-nginx deployment/ingress-nginx-controller
```

## Cleanup

### Delete All Resources
```bash
# Development
kubectl delete -k k8s/overlays/development

# Production
kubectl delete -k k8s/overlays/production

# Base (WARNING: This deletes everything including data)
kubectl delete -k k8s/

# Delete namespace (WARNING: This deletes everything)
kubectl delete namespace freight-direct
```

### Delete Specific Resources
```bash
# Delete a deployment
kubectl delete deployment auth-service -n freight-direct

# Delete a service
kubectl delete service auth-service -n freight-direct

# Delete the database migration job
kubectl delete job db-migration -n freight-direct
```

## Production Checklist

Before deploying to production, ensure:

- [ ] Updated all secrets with strong random values
- [ ] Configured proper domain names in Ingress
- [ ] Set up TLS/SSL certificates
- [ ] Updated image tags to specific versions (not `latest`)
- [ ] Configured resource limits appropriately
- [ ] Set up monitoring and alerting
- [ ] Configured backup strategy for PostgreSQL
- [ ] Tested all endpoints and health checks
- [ ] Reviewed security policies
- [ ] Set up logging aggregation
- [ ] Documented disaster recovery procedures

## Best Practices

1. **Use Specific Image Tags**: Never use `latest` in production
2. **Resource Limits**: Always set CPU and memory limits
3. **Health Checks**: Configure liveness and readiness probes
4. **Secrets Management**: Use external secret management in production
5. **Backup Strategy**: Regular database backups
6. **Monitoring**: Set up Prometheus and Grafana
7. **Logging**: Use ELK stack or similar for log aggregation
8. **Network Policies**: Implement network policies for security
9. **Pod Security**: Use Pod Security Standards
10. **GitOps**: Use tools like ArgoCD or Flux for deployment automation

## Additional Resources

- [Kubernetes Documentation](https://kubernetes.io/docs/)
- [Kustomize Documentation](https://kustomize.io/)
- [NGINX Ingress Controller](https://kubernetes.github.io/ingress-nginx/)
- [Cert Manager](https://cert-manager.io/)
- [Prisma Deployment](https://www.prisma.io/docs/guides/deployment)

