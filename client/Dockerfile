# Build stage
FROM node:20-alpine

# Set working directory
WORKDIR /app

# Copy package files
COPY package*.json ./

# Install dependencies
RUN npm install

# Copy the rest of the application code
COPY . .

# Expose the port (Vite default is 5173 or 3000 depends on config, but package.json says vite)
EXPOSE 5173

# Start the dev server with host flag to expose it
CMD ["npm", "run", "dev", "--", "--host"]
