#!/bin/sh
set -eu

# Configure Nginx for SPA routing and optional /v1 API reverse proxying.
# Set API_BASE_URL (or VITE_API_BASE_URL) at container runtime to proxy /v1 requests
# to the backend gateway from the same origin.

RAW_UPSTREAM="${API_BASE_URL:-${VITE_API_BASE_URL:-}}"
UPSTREAM=$(printf '%s' "$RAW_UPSTREAM" | sed -e 's/^[[:space:]]*//' -e 's/[[:space:]]*$//' -e 's:/*$::' -e 's:/v1$::')

PROXY_BLOCK=""
if [ -n "$UPSTREAM" ]; then
  DNS_SERVER=$(awk '/^nameserver/ { print $2; exit }' /etc/resolv.conf 2>/dev/null || true)
  if [ -z "$DNS_SERVER" ]; then
    DNS_SERVER="127.0.0.11"
  fi

  PROXY_BLOCK=$(cat <<EOF
    resolver ${DNS_SERVER} valid=30s ipv6=off;
    location ^~ /v1 {
        set \$api_upstream "${UPSTREAM}";
        proxy_pass \$api_upstream\$request_uri;
        proxy_http_version 1.1;
        proxy_ssl_server_name on;
        proxy_set_header Host \$proxy_host;
        proxy_set_header X-Real-IP \$remote_addr;
        proxy_set_header X-Forwarded-For \$proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto \$scheme;
        proxy_connect_timeout 10s;
        proxy_read_timeout 60s;
        proxy_send_timeout 60s;
    }
EOF
)
fi

cat <<EOF >/etc/nginx/conf.d/default.conf
server {
    listen 80;
    server_name _;

    root /usr/share/nginx/html;
    index index.html;

    client_max_body_size 50m;

    gzip on;
    gzip_vary on;
    gzip_min_length 1024;
    gzip_types
        text/plain
        text/css
        text/javascript
        application/javascript
        application/json
        application/xml
        image/svg+xml;

    location = /healthz {
        access_log off;
        default_type text/plain;
        return 200 "ok\n";
    }

${PROXY_BLOCK}

    location /assets/ {
        expires 1y;
        add_header Cache-Control "public, max-age=31536000, immutable";
        try_files \$uri =404;
    }

    location = /index.html {
        add_header Cache-Control "no-cache";
    }

    location / {
        try_files \$uri \$uri/ /index.html;
    }
}
EOF
