#!/bin/bash

# Deploy Freight Direct using Docker Compose

set -e

echo "🚀 Deploying Freight Direct with Docker Compose..."
echo ""

# Check if .env file exists
if [ ! -f .env ]; then
    echo "⚠️  .env file not found. Creating from template..."
    if [ -f .env.docker ]; then
        cp .env.docker .env
        echo "✓ Created .env file from .env.docker"
        echo "⚠️  Please update the values in .env file before continuing!"
        exit 1
    else
        echo "❌ No .env.docker template found!"
        exit 1
    fi
fi

# Build images
echo "📦 Building Docker images..."
./scripts/build-all.sh

# Run database migrations
echo "🗄️  Running database migrations..."
docker-compose up -d postgres
sleep 10  # Wait for postgres to be ready
docker-compose run --rm auth-service npx prisma migrate deploy

# Start all services
echo "🚀 Starting all services..."
docker-compose up -d

echo ""
echo "✅ Deployment complete!"
echo ""
echo "Services:"
echo "  - Frontend:    http://localhost"
echo "  - API Gateway: http://localhost:3000"
echo "  - Auth Service: http://localhost:3001"
echo "  - Loads Service: http://localhost:3002"
echo "  - Offers Service: http://localhost:3003"
echo ""
echo "To view logs:"
echo "  docker-compose logs -f"
echo ""
echo "To stop services:"
echo "  docker-compose down"

