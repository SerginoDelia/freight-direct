# Multi-stage build for Offers Service

# Stage 1: Build shared package
FROM node:20-alpine AS shared-builder
WORKDIR /app/shared
COPY services/shared/package*.json ./
RUN npm ci
COPY services/shared ./
RUN npm run build

# Stage 2: Build offers service
FROM node:20-alpine AS builder
WORKDIR /app

# Install OpenSSL for Prisma
RUN apk add --no-cache openssl

# Copy package files
COPY services/offers-service/package*.json ./

# Install dependencies
RUN npm ci

# Copy shared package AFTER npm ci
RUN mkdir -p node_modules/@freight-direct
COPY --from=shared-builder /app/shared node_modules/@freight-direct/shared

# Copy source
COPY services/offers-service ./
COPY prisma /app/prisma

# Generate Prisma client
RUN npx prisma generate

# Build application
RUN npm run build

# Stage 3: Production image
FROM node:20-alpine AS production
WORKDIR /app

# Install OpenSSL for Prisma
RUN apk add --no-cache openssl

# Install production dependencies only
COPY services/offers-service/package*.json ./
RUN npm ci --only=production

# Copy shared package
COPY --from=shared-builder /app/shared /app/node_modules/@freight-direct/shared

# Copy built application
COPY --from=builder /app/dist ./dist
COPY --from=builder /app/node_modules/.prisma ./node_modules/.prisma
COPY prisma ./prisma

# Create non-root user
RUN addgroup -g 1001 -S nodejs && \
    adduser -S nodejs -u 1001 && \
    mkdir -p logs && \
    chown -R nodejs:nodejs /app

USER nodejs

# Expose port
EXPOSE 3003

# Health check
HEALTHCHECK --interval=30s --timeout=3s --start-period=40s --retries=3 \
  CMD node -e "require('http').get('http://localhost:3003/health', (r) => {process.exit(r.statusCode === 200 ? 0 : 1)})"

# Start application
CMD ["node", "dist/server.js"]

