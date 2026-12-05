# syntax=docker/dockerfile:1

FROM node:22-alpine AS builder
WORKDIR /app

# Install dependencies cleanly from lockfile
COPY package.json package-lock.json ./
RUN npm ci

# Copy source and build static bundle
COPY . .

# Set VITE_DEMO=true in Dokploy build arguments to build with sample demo data
ARG VITE_DEMO=false
ENV VITE_DEMO=${VITE_DEMO}

RUN npm run build

FROM nginx:1.27-alpine AS runner

# Remove default nginx config and install SPA + runtime /v1 proxy generator
RUN rm -f /etc/nginx/conf.d/default.conf

COPY --from=builder /app/dist /usr/share/nginx/html
COPY docker/40-api-proxy.sh /docker-entrypoint.d/40-api-proxy.sh
RUN sed -i 's/\r$//' /docker-entrypoint.d/40-api-proxy.sh && \
    chmod +x /docker-entrypoint.d/40-api-proxy.sh

EXPOSE 80

HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
    CMD wget -qO- http://127.0.0.1/healthz >/dev/null || exit 1
