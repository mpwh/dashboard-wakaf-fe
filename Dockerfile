# Stage 1: Build
FROM node:24-alpine AS builder

WORKDIR /app

# Enable pnpm if needed, though we are using npm based on package-lock.json presence
# If you prefer pnpm or yarn, adjust accordingly. 
# Detecting package-lock.json implies npm.

COPY package.json package-lock.json ./

# Install dependencies
RUN npm ci

COPY . .

# Build the application
RUN npm run build

# Stage 2: Runtime
FROM node:24-alpine AS runner

WORKDIR /app

# Don't run as root
USER node

# Copy built artifacts from builder stage based on Nuxt 3 output structure
# .output/server/index.mjs is the entry point
COPY --from=builder --chown=node:node /app/.output ./.output

# Expose the listening port
EXPOSE 3000

# Set environment variables
ENV HOST=0.0.0.0
ENV PORT=3000
ENV NODE_ENV=production

# Start the application
CMD ["node", ".output/server/index.mjs"]
