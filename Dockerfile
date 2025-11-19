# Dockerfile
FROM node:18-alpine

# Set working directory
WORKDIR /usr/src/app

# Copy package manifests first for caching
COPY package.json package-lock.json ./

# Install production dependencies
RUN npm ci --only=production

# Copy rest of the app
COPY . .

# Environment defaults
ENV NODE_ENV=production
ENV PORT=3000

EXPOSE 3000

CMD ["node", "server.js"]
