# Pinned to CI's BUN_VERSION (.github/workflows/ci.yml); bump both together.
FROM oven/bun:1.4.2-alpine AS builder
WORKDIR /app

COPY package.json bun.lock* ./
COPY apps/api/package.json ./apps/api/
COPY apps/web/package.json ./apps/web/
COPY apps/extensions/browser/package.json ./apps/extensions/browser/
COPY apps/extensions/gnome/time-tracker/package.json ./apps/extensions/gnome/time-tracker/
COPY packages/contracts/package.json ./packages/contracts/
COPY packages/client-features/package.json ./packages/client-features/
COPY packages/session-sync/package.json ./packages/session-sync/
COPY packages/micro-frontends/package.json ./packages/micro-frontends/
COPY apps/english-quiz/package.json ./apps/english-quiz/
# --ignore-scripts: the extension's postinstall (`wxt prepare`) needs its
# sources, which aren't copied yet — `wxt zip` below runs it anyway.
RUN bun install --ignore-scripts

COPY packages/contracts ./packages/contracts
COPY packages/client-features ./packages/client-features
COPY packages/session-sync ./packages/session-sync
COPY packages/micro-frontends ./packages/micro-frontends
COPY apps/api/src ./apps/api/src
COPY apps/api/tsconfig.json ./apps/api/
COPY apps/web ./apps/web
COPY apps/extensions/browser ./apps/extensions/browser
COPY apps/extensions/gnome/time-tracker ./apps/extensions/gnome/time-tracker

ARG VITE_API_URL=http://localhost:3000
ARG FRONTEND_WEB_URL=http://localhost:5173
ENV VITE_API_URL=$VITE_API_URL
# Sentry: the DSN turns error reporting on in the site, sent through the
# same-origin tunnel at SENTRY_TUNNEL_PATH (nginx, see the script below). With
# the `sentry_auth_token` build secret too, the build uploads source maps to
# SENTRY_ORG/SENTRY_PROJECT and deletes them from dist (vite.config.ts). The
# token is a secret mount, not an ARG, so it never lands in image metadata.
ARG VITE_SENTRY_DSN=
ARG SENTRY_ORG=
ARG SENTRY_PROJECT=
ARG SENTRY_TUNNEL_PATH=/relay
ENV VITE_SENTRY_DSN=$VITE_SENTRY_DSN

RUN --mount=type=secret,id=sentry_auth_token,required=false \
	SENTRY_AUTH_TOKEN="$(cat /run/secrets/sentry_auth_token 2>/dev/null)" \
	SENTRY_ORG="$SENTRY_ORG" SENTRY_PROJECT="$SENTRY_PROJECT" \
	VITE_SENTRY_TUNNEL="${VITE_SENTRY_DSN:+$SENTRY_TUNNEL_PATH}" \
	bun --filter web build:docker \
	&& sh apps/web/scripts/write-sentry-tunnel-conf.sh \
		"$VITE_SENTRY_DSN" "$SENTRY_TUNNEL_PATH" /app/sentry-tunnel.conf

# The extension zip ships inside this image, so the site always serves the
# build matching the EXTENSION_VERSION it advertises — no separate release step.
# Its URLs are baked in at build time: the web app's origin (the content script
# only talks to it — must match exactly, hence the trailing-slash trim) and the
# API including /api/v1 (the web client adds that prefix itself, the extension
# doesn't).
RUN cd apps/extensions/browser \
	&& export VITE_WEB_URL="${FRONTEND_WEB_URL%/}" \
	&& export VITE_API_URL="${VITE_API_URL%/}/api/v1" \
	&& bun --bun wxt zip \
	&& cp .output/*-chrome.zip ../../web/dist/my-time-extension.zip

# Build the GNOME download without installing a desktop environment.
RUN apk add --no-cache glib-dev zip \
	&& FRONTEND_WEB_URL="$FRONTEND_WEB_URL" bun apps/extensions/gnome/time-tracker/scripts/build.ts \
	&& cd apps/extensions/gnome/time-tracker/dist \
	&& zip -r ../../../../web/dist/my-time@my-time.local.shell-extension.zip .

FROM nginx:alpine
COPY --from=builder /app/apps/web/dist /usr/share/nginx/html
COPY apps/web/nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=builder /app/sentry-tunnel.conf /etc/nginx/snippets/sentry-tunnel.conf
EXPOSE 80
