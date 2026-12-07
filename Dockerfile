# ==============================================================================
# PharmaLink Production Dockerfile (Multi-Stage Lightweight Image)
# Suitable for Railway, Render (Docker Runtime), Fly.io, or Google Cloud Run
# ==============================================================================

# Stage 1: Build Application
FROM node:22-alpine AS builder

WORKDIR /app

# Copy dependency manifests
COPY package.json package-lock.json* ./

# Install dependencies including dev tools for TypeScript & esbuild
RUN npm ci

# Copy source tree
COPY . .

# Build frontend and backend
RUN npm run build

# Stage 2: Production Minimal Runtime
FROM node:22-alpine AS runner

WORKDIR /app

ENV NODE_ENV=production
ENV PORT=4000

# Install production runtime dependencies only
COPY package.json package-lock.json* ./
RUN npm ci --omit=dev && npm cache clean --force

# Copy compiled backend and frontend assets from builder
COPY --from=builder /app/dist ./dist
COPY --from=builder /app/frontend/dist ./frontend/dist
COPY --from=builder /app/frontend/public ./frontend/public
COPY --from=builder /app/backend/database/schema.sql ./backend/database/schema.sql

# Non-root user for security
USER node

EXPOSE 4000

HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
  CMD wget --no-verbose --tries=1 --spider http://localhost:4000/health || exit 1

CMD ["node", "dist/server.js"]
