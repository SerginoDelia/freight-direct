# Multi-stage build for API Gateway

# Stage 1: Build shared package
FROM node:20-alpine AS shared-builder
WORKDIR /app/shared
COPY services/shared/package*.json ./
RUN npm ci
COPY services/shared ./
RUN npm run build

# Stage 2: Build gateway
FROM node:20-alpine AS builder
WORKDIR /app

# Copy package files
COPY services/api-gateway/package*.json ./

# Install dependencies
RUN npm ci

# Copy shared package AFTER npm ci
RUN mkdir -p node_modules/@freight-direct
COPY --from=shared-builder /app/shared node_modules/@freight-direct/shared

# Copy source
COPY services/api-gateway ./

# Build application
RUN npm run build

# Stage 3: Production image
FROM node:20-alpine AS production
WORKDIR /app

# Install production dependencies only
COPY services/api-gateway/package*.json ./
RUN npm ci --only=production

# Copy shared package
COPY --from=shared-builder /app/shared /app/node_modules/@freight-direct/shared

# Copy built application
COPY --from=builder /app/dist ./dist

# Create non-root user
RUN addgroup -g 1001 -S nodejs && \
    adduser -S nodejs -u 1001 && \
    mkdir -p logs && \
    chown -R nodejs:nodejs /app

USER nodejs

# Expose port
EXPOSE 3000

# Health check
HEALTHCHECK --interval=30s --timeout=3s --start-period=40s --retries=3 \
  CMD node -e "require('http').get('http://localhost:3000/health', (r) => {process.exit(r.statusCode === 200 ? 0 : 1)})"

# Start application
CMD ["node", "dist/server.js"]

