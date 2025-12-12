FROM node:18-alpine

WORKDIR /app

# Copy package files
COPY package*.json ./

# Install dependencies - CHANGED LINE
RUN npm install --only=production    # Changed from "npm ci --only=production"

# Copy application code
COPY . .

# Create a public directory for static files
RUN mkdir -p public

# Expose port
EXPOSE 3000

# Start the application
CMD ["node", "server.js"]