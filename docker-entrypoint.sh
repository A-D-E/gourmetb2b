#!/bin/sh

# Set default values if not provided
API_BASE_URL=${API_BASE_URL:-"https://ae-gourmet-b2b.dokploy.dev.q23.de"}
API_HOST=${API_HOST:-"ae-gourmet-b2b.dokploy.dev.q23.de"}
FRONTEND_DOMAIN=${FRONTEND_DOMAIN:-"gourmet-b2b.dokploy.dev.q23.de"}

# Substitute environment variables in nginx config
envsubst '${API_BASE_URL} ${API_HOST} ${FRONTEND_DOMAIN}' < /etc/nginx/nginx.conf.template > /etc/nginx/nginx.conf

# Start nginx
exec nginx -g 'daemon off;'