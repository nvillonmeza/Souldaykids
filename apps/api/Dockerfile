FROM node:20-bookworm-slim

# Install openssl for Prisma
RUN apt-get update && apt-get install -y openssl libssl-dev && rm -rf /var/lib/apt/lists/*

WORKDIR /app

# Copy root and api package files
COPY package.json package-lock.json ./
COPY apps/api/package.json ./apps/api/
COPY packages ./packages/

# Install dependencies
RUN npm install

# Copy source
COPY . .

# Generate Prisma client
RUN npx prisma generate

# Build the api
RUN npm run build --workspace=@sistema-edu/api

EXPOSE 3200

# NestJS build from root usually puts it in apps/api/dist/src/main.js
CMD ["node", "apps/api/dist/src/main.js"]
