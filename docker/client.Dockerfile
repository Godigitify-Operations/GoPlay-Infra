# Local development image for the Next.js app (docker-compose only).
# Production runs on the Next.js host, not from this image.
FROM node:24-trixie-slim
ENV PNPM_HOME=/pnpm PATH=/pnpm:$PATH NEXT_TELEMETRY_DISABLED=1
RUN corepack enable
WORKDIR /app

# Install from the manifests only, so the dependency layer caches well.
COPY client/package.json client/pnpm-lock.yaml client/pnpm-workspace.yaml ./
RUN --mount=type=cache,id=pnpm,target=/pnpm/store pnpm install --frozen-lockfile

EXPOSE 3000
CMD ["pnpm", "dev", "--hostname", "0.0.0.0"]
