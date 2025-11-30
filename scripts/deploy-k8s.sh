#!/bin/bash

# Deploy Freight Direct to Kubernetes

set -e

echo "🚀 Deploying Freight Direct to Kubernetes..."
echo ""

# Check if kubectl is installed
if ! command -v kubectl &> /dev/null; then
    echo "❌ kubectl is not installed. Please install kubectl first."
    exit 1
fi

# Check if connected to a cluster
if ! kubectl cluster-info &> /dev/null; then
    echo "❌ Not connected to a Kubernetes cluster"
    exit 1
fi

echo "📦 Building and pushing Docker images..."
./scripts/build-all.sh

# If using a container registry, tag and push images
# Uncomment and modify for your registry
# REGISTRY="your-registry.com"
# docker tag freight-direct/auth-service:latest $REGISTRY/freight-direct/auth-service:latest
# docker push $REGISTRY/freight-direct/auth-service:latest
# ... (repeat for other services)

echo "🗄️  Creating namespace..."
kubectl apply -f k8s/base/namespace.yaml

echo "⚙️  Creating ConfigMap..."
kubectl apply -f k8s/base/configmap.yaml

echo "🔐 Creating Secrets..."
echo "⚠️  WARNING: Update secrets in k8s/base/secrets.yaml before applying to production!"
kubectl apply -f k8s/base/secrets.yaml

echo "🗄️  Deploying PostgreSQL..."
kubectl apply -f k8s/base/postgres.yaml

# Wait for postgres to be ready
echo "⏳ Waiting for PostgreSQL to be ready..."
kubectl wait --for=condition=ready pod -l app=postgres -n freight-direct --timeout=120s

# Run migrations
echo "🔄 Running database migrations..."
kubectl run prisma-migrate --rm -i --restart=Never \
  --image=freight-direct/auth-service:latest \
  --namespace=freight-direct \
  --env="DATABASE_URL=$(kubectl get secret freight-secrets -n freight-direct -o jsonpath='{.data.DATABASE_URL}' | base64 -d)" \
  -- npx prisma migrate deploy

echo "🚀 Deploying microservices..."
kubectl apply -f k8s/base/auth-service.yaml
kubectl apply -f k8s/base/loads-service.yaml
kubectl apply -f k8s/base/offers-service.yaml
kubectl apply -f k8s/base/api-gateway.yaml
kubectl apply -f k8s/base/frontend.yaml

echo "🌐 Setting up Ingress..."
kubectl apply -f k8s/base/ingress.yaml

echo "📊 Setting up Horizontal Pod Autoscaling..."
kubectl apply -f k8s/base/hpa.yaml

echo ""
echo "✅ Deployment complete!"
echo ""
echo "To check status:"
echo "  kubectl get all -n freight-direct"
echo ""
echo "To view logs:"
echo "  kubectl logs -f deployment/api-gateway -n freight-direct"
echo ""
echo "To access services (port-forward):"
echo "  kubectl port-forward svc/frontend 8080:80 -n freight-direct"
echo "  kubectl port-forward svc/api-gateway 3000:3000 -n freight-direct"

