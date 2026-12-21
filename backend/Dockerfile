# Dockerfile backend REST API (Node.js + Express + mysql2)
FROM node:22-alpine AS base
WORKDIR /app

COPY package*.json ./
RUN npm ci

# Target pengembangan: hot reload dengan node --watch
FROM base AS development
ENV NODE_ENV=development
COPY . .
EXPOSE 3000
CMD ["npm", "run", "dev"]

# Target produksi: hanya dependensi produksi dan berjalan sebagai user non-root
FROM base AS production
ENV NODE_ENV=production
COPY . .
RUN npm prune --omit=dev && chown -R node:node /app
USER node
EXPOSE 3000
CMD ["node", "src/server.js"]
