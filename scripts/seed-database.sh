#!/bin/bash

# Seed the database with initial data

set -e

echo "🌱 Seeding database..."

# For Docker Compose
if [ "$1" == "docker" ]; then
    docker-compose exec auth-service npm run db:seed
# For Kubernetes
elif [ "$1" == "k8s" ]; then
    POD=$(kubectl get pod -l app=auth-service -n freight-direct -o jsonpath="{.items[0].metadata.name}")
    kubectl exec -it $POD -n freight-direct -- npm run db:seed
# For local development
else
    cd services/auth-service
    npm run db:seed
fi

echo "✅ Database seeded successfully!"

