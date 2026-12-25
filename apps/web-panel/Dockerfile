FROM node:20-bookworm-slim

WORKDIR /app

# Copy lockfiles and package.json
COPY package.json package-lock.json ./
COPY apps/web-panel/package.json ./apps/web-panel/
COPY packages ./packages

# Install dependencies
RUN npm install

# Copy source
COPY . .

# Build the web panel using Next.js 16
ARG NEXT_PUBLIC_API_URL
ENV NEXT_PUBLIC_API_URL=${NEXT_PUBLIC_API_URL}

RUN npm run build --workspace=@sistema-edu/web-panel

EXPOSE 3100

# We'll use a custom command to make it listen on 3100
CMD ["npm", "run", "start", "--workspace=@sistema-edu/web-panel", "--", "-p", "3100"]
