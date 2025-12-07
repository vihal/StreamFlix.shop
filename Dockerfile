# Multi-stage build for Netflix streaming app
FROM node:20-alpine AS builder

# Install system dependencies required for building
RUN apk add --no-cache python3 make g++ ffmpeg

WORKDIR /app

# Copy package files
COPY package*.json ./

# Install ALL dependencies (including dev for building)
RUN npm ci

# Copy application source
COPY . .

# Build frontend
RUN npm run build

# Production stage
FROM node:20-alpine

# Install ffmpeg for video processing
RUN apk add --no-cache ffmpeg

WORKDIR /app

# Copy from builder
COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/dist ./dist
COPY --from=builder /app/server ./server
COPY --from=builder /app/package.json ./
COPY --from=builder /app/.env.example ./.env

# Create uploads directory
RUN mkdir -p uploads/videos uploads/thumbnails

# Expose port
EXPOSE 3000

# Health check
HEALTHCHECK --interval=30s --timeout=3s --start-period=40s \
  CMD node -e "require('http').get('http://localhost:3000/api/videos', (r) => { process.exit(r.statusCode === 401 ? 0 : 1); });"

# Start application
CMD ["node", "server/server.js"]
