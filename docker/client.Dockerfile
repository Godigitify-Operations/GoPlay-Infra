# syntax=docker/dockerfile:1.7
# GoPlay Infra client (Next.js) image. Build from the repo root:
#   docker build -f docker/client.Dockerfile --target runtime \
#     --build-arg API_INTERNAL_URL=https://api.example.com \
#     --build-arg NEXT_PUBLIC_SITE_URL=https://www.example.com .
# Targets: `dev` (docker-compose) and `runtime` (production). See docs/DEPLOY.md.

FROM node:24-trixie-slim AS dev
ENV PNPM_HOME=/pnpm PATH=/pnpm:$PATH NEXT_TELEMETRY_DISABLED=1
RUN corepack enable
WORKDIR /app

# Install from the manifests only, so the dependency layer caches well.
COPY client/package.json client/pnpm-lock.yaml client/pnpm-workspace.yaml ./
RUN --mount=type=cache,id=pnpm,target=/pnpm/store pnpm install --frozen-lockfile

EXPOSE 3000
CMD ["pnpm", "dev", "--hostname", "0.0.0.0"]

FROM dev AS builder
# Next.js writes these into the build, so changing one needs a new build. No secrets here.
ARG API_INTERNAL_URL
ARG NEXT_PUBLIC_SITE_URL
ARG NEXT_PUBLIC_TURNSTILE_SITE_KEY=""
ARG NEXT_PUBLIC_GA_ID=""
RUN test -n "$API_INTERNAL_URL" && test -n "$NEXT_PUBLIC_SITE_URL" || \
  (echo "Set --build-arg API_INTERNAL_URL and NEXT_PUBLIC_SITE_URL" >&2; exit 1)
COPY client/ ./
# BUILD_WITHOUT_API: the server doesn't have to be running (or deployed) to build the client.
RUN mkdir -p public && BUILD_STANDALONE=1 BUILD_WITHOUT_API=1 pnpm build

FROM node:24-trixie-slim AS runtime
ARG API_INTERNAL_URL
ARG NEXT_PUBLIC_SITE_URL
ENV NODE_ENV=production NEXT_TELEMETRY_DISABLED=1 HOSTNAME=0.0.0.0 PORT=3000 \
    API_INTERNAL_URL=$API_INTERNAL_URL NEXT_PUBLIC_SITE_URL=$NEXT_PUBLIC_SITE_URL
WORKDIR /app
COPY --from=builder --chown=node:node /app/.next/standalone ./
COPY --from=builder --chown=node:node /app/.next/static ./.next/static
COPY --from=builder --chown=node:node /app/public ./public
USER node
EXPOSE 3000
# INTERNAL_API_SECRET and UPLOADTHING_TOKEN are given when the container starts.
CMD ["node", "server.js"]
