FROM node:22-slim

# Install OpenJDK 17 JDK (headless) and clean up caches to keep size minimal
RUN mkdir -p /usr/share/man/man1 && \
    apt-get update && \
    apt-get install -y --no-install-recommends openjdk-17-jdk-headless curl ca-certificates && \
    apt-get clean && \
    rm -rf /var/lib/apt/lists/*

# Set up app directory
WORKDIR /usr/src/app

# Ensure logs, uploads, avatars and java_tmp exist with correct permissions for node user
RUN mkdir -p uploads/java_tmp uploads/avatars logs && \
    chown -R node:node /usr/src/app

# Copy package files first for caching
COPY --chown=node:node package*.json ./

# Switch to non-root node user
USER node

# Install production dependencies only
RUN npm ci --only=production

# Copy rest of application code and set ownership
COPY --chown=node:node . .

# Expose port
EXPOSE 5000

# Set production environment variables
ENV NODE_ENV=production
ENV PORT=5000

# Start application
CMD ["node", "server.js"]
