# syntax=docker/dockerfile:1.7
# GoPlay Infra server (FastAPI) image. Build from the repo root:
#   docker build -f docker/server.Dockerfile --target runtime .
# Multi-stage: dependencies are built with uv; the runtime image has only the
# virtualenv and the app code, running as non-root.

FROM ghcr.io/astral-sh/uv:0.14-python3.13-trixie-slim AS builder
ENV UV_COMPILE_BYTECODE=1 UV_LINK_MODE=copy UV_PYTHON_DOWNLOADS=0
WORKDIR /app
RUN --mount=type=cache,target=/root/.cache/uv \
    --mount=type=bind,source=server/uv.lock,target=uv.lock \
    --mount=type=bind,source=server/pyproject.toml,target=pyproject.toml \
    uv sync --locked --no-install-project --no-dev
COPY server/ /app
RUN --mount=type=cache,target=/root/.cache/uv \
    uv sync --locked --no-dev

# Local development target (used by docker-compose): includes dev tools, reloads on change.
FROM builder AS dev
RUN --mount=type=cache,target=/root/.cache/uv uv sync --locked
ENV PATH="/app/.venv/bin:$PATH"
CMD ["uvicorn", "main:app", "--host", "0.0.0.0", "--port", "8000", "--reload"]

# Applies the Prisma migrations in server/prisma, then exits (compose `migrate`; also
# usable as the release step).
FROM node:24-trixie-slim AS migrate
ENV PNPM_HOME=/pnpm PATH=/pnpm:$PATH
RUN corepack enable
WORKDIR /prisma
COPY server/prisma/package.json server/prisma/pnpm-lock.yaml server/prisma/pnpm-workspace.yaml ./
RUN --mount=type=cache,id=pnpm,target=/pnpm/store pnpm install --frozen-lockfile
COPY server/prisma/ ./
CMD ["pnpm", "exec", "prisma", "migrate", "deploy"]

FROM python:3.13-slim-trixie AS runtime
RUN groupadd --system app && useradd --system --gid app --home /app app
WORKDIR /app
COPY --from=builder --chown=app:app /app /app
ENV PATH="/app/.venv/bin:$PATH" PYTHONUNBUFFERED=1
USER app
EXPOSE 8000
HEALTHCHECK --interval=30s --timeout=3s --start-period=10s \
  CMD python -c "import os,urllib.request,sys; sys.exit(0 if urllib.request.urlopen('http://127.0.0.1:'+os.environ.get('PORT','8000')+'/api/health').status==200 else 1)"
# The visitor IP comes from CLIENT_IP_HEADER (see server/.env.example), not uvicorn proxy headers.
# Many hosts choose the port through PORT. The worker uses this same image with the
# command `python -m app.worker` (and no HTTP health check).
CMD ["sh", "-c", "exec uvicorn main:app --host 0.0.0.0 --port ${PORT:-8000}"]
