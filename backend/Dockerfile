FROM node:22-slim

# Install OpenJDK 17 JDK (headless) and build-essential for clean environments
RUN mkdir -p /usr/share/man/man1 && \
    apt-get update && \
    apt-get install -y --no-install-recommends openjdk-17-jdk-headless curl ca-certificates && \
    apt-get clean && \
    rm -rf /var/lib/apt/lists/*

# Verify installations
RUN node -v && npm -v && java -version && javac -version

WORKDIR /usr/src/app

# Copy dependency configs
COPY package*.json ./

# Install production dependencies
RUN npm ci --only=production

# Copy application files
COPY . .

# Ensure upload and temp directories exist
RUN mkdir -p uploads/java_tmp uploads/avatars logs && \
    chmod -R 777 uploads/java_tmp uploads/avatars logs

# Set production environment variables
ENV NODE_ENV=production
ENV PORT=5000

# Expose port
EXPOSE 5000

# Start command
CMD ["node", "server.js"]
