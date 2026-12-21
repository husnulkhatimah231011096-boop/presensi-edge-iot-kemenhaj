# Dockerfile frontend React (Vite + Tailwind CSS) dengan Nginx untuk produksi
FROM node:22-alpine AS base
WORKDIR /app

COPY package*.json ./
RUN npm ci

# Target pengembangan: Vite dev server
FROM base AS development
ENV CHOKIDAR_USEPOLLING=true
COPY . .
EXPOSE 5173
CMD ["npm", "run", "dev", "--", "--host", "0.0.0.0"]

# Tahap build aset statis
FROM base AS build
COPY . .
ARG VITE_API_BASE_URL=/api
ENV VITE_API_BASE_URL=$VITE_API_BASE_URL
RUN npm run build

# Target produksi: sajikan aset statis dan proxy /api ke backend
FROM nginx:1.27-alpine AS production
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist /usr/share/nginx/html
EXPOSE 80
HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
  CMD wget -q --spider http://127.0.0.1/ || exit 1
CMD ["nginx", "-g", "daemon off;"]
