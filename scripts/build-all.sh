#!/bin/bash

# Build all Docker images for Freight Direct microservices

set -e

echo "🚀 Building Freight Direct Microservices..."
echo ""

# Colors for output
GREEN='\033[0;32m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Build shared package first
echo -e "${BLUE}Building shared package...${NC}"
cd services/shared
npm install
npm run build
cd ../..

# Build services
echo -e "${BLUE}Building Auth Service...${NC}"
docker build -t freight-direct/auth-service:latest -f services/auth-service/Dockerfile .
echo -e "${GREEN}✓ Auth Service built${NC}"

echo -e "${BLUE}Building Loads Service...${NC}"
docker build -t freight-direct/loads-service:latest -f services/loads-service/Dockerfile .
echo -e "${GREEN}✓ Loads Service built${NC}"

echo -e "${BLUE}Building Offers Service...${NC}"
docker build -t freight-direct/offers-service:latest -f services/offers-service/Dockerfile .
echo -e "${GREEN}✓ Offers Service built${NC}"

echo -e "${BLUE}Building API Gateway...${NC}"
docker build -t freight-direct/api-gateway:latest -f services/api-gateway/Dockerfile .
echo -e "${GREEN}✓ API Gateway built${NC}"

echo -e "${BLUE}Building Frontend...${NC}"
docker build -t freight-direct/frontend:latest -f frontend/Dockerfile ./frontend
echo -e "${GREEN}✓ Frontend built${NC}"

echo ""
echo -e "${GREEN}🎉 All services built successfully!${NC}"
echo ""
echo "To start the services:"
echo "  docker-compose up -d"

