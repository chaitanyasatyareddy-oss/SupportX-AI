# ==============================================================================
# Multi-Stage Dockerfile for SupportX AI on Render
# ==============================================================================

# Stage 1: Build Frontend & Backend Dependencies
FROM node:20-alpine AS builder
WORKDIR /app

# Copy root, server, and client package files
COPY package*.json ./
COPY server/package*.json ./server/
COPY client/package*.json ./client/

# Install dependencies
RUN npm install --prefix server
RUN npm install --prefix client

# Copy application sources
COPY client/ ./client/
COPY server/ ./server/
COPY data/ ./data/

# Build Vite frontend production bundle
RUN npm run build --prefix client

# Stage 2: Production Runner
FROM node:20-alpine AS runner
WORKDIR /app
ENV NODE_ENV=production
ENV PORT=10000

# Copy root and server package files
COPY package*.json ./
COPY server/package*.json ./server/

# Install production dependencies only in server
RUN npm install --prefix server --omit=dev

# Copy server code, pre-built client assets, and default data
COPY --from=builder /app/server ./server
COPY --from=builder /app/client/dist ./client/dist
COPY --from=builder /app/data ./data

# Expose Render web port
EXPOSE 10000

# Health check
HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
  CMD wget --no-verbose --tries=1 --spider http://localhost:10000/api/health || exit 1

# Start SupportX server
CMD ["node", "server/src/server.js"]
