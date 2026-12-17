# syntax=docker/dockerfile:1
FROM node:22-bookworm-slim AS builder
WORKDIR /app

COPY package.json package-lock.json ./
RUN npm ci

COPY index.html tsconfig.json tsconfig.app.json tsconfig.node.json tsconfig.test.json vite.config.ts ./
COPY public ./public
COPY src ./src

# Keep API_BASE empty so Nginx proxies /v1 on the same origin (required for HttpOnly cookies).
RUN npm run build
# Smallest gzip of every file, made once instead of on every request (nginx: gzip_static).
RUN find dist -type f \( -name '*.js' -o -name '*.css' -o -name '*.svg' -o -name '*.html' \) -size +1k -exec gzip -9 -k {} \;

FROM nginx:1.27-alpine AS runner
# Target backend API Gateway origin (must NOT end with a trailing slash).
ENV API_UPSTREAM=https://api.farmx.medimarg.in

COPY nginx.conf.template /etc/nginx/templates/default.conf.template
COPY --chmod=755 docker-entrypoint.d/15-upstream.envsh /docker-entrypoint.d/15-upstream.envsh
COPY --from=builder /app/dist /usr/share/nginx/html

EXPOSE 80
