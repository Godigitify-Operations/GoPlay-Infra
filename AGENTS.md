# GoPlay Infra: project brief for AI agents

Website, shop and admin for a sports and play infrastructure company.

- `client/`: Next.js 16 (pnpm). Public site in `src/app/(site)` (SSR), admin in `src/app/admin` (CSR),
  customer area in `src/app/(customer)`. No database code: everything goes through FastAPI.
- `server/`: FastAPI (uv). Entry point `main.py`; routers → services → repositories → `prisma.models`.
  Owns the database (Supabase Postgres), auth, enquiries, emails and the audit log.
- `docker/`, `docker-compose.yml`: local development. `docs/`: README, SETUP and project documents.

## Rules

- Keep the root minimal: new code, config and dependencies go inside `client/` or `server/`.
- Read `client/AGENTS.md` before writing Next.js code (this version differs from older ones).
- All database schema lives in `server/prisma/`, nowhere else: tables, relations and status values in
  `schema.prisma`, SQL in `migrations/`. `models.py` (SQLAlchemy, for FastAPI queries) is generated
  from it by `pnpm generate`: never edit it, never define tables in `server/app/`. There is no Prisma
  Client. New tables need row level security. Never edit an applied migration.
- `server/app/schemas/` is not database schema: it is the Pydantic shapes of API requests/responses.
- After changing a FastAPI route or schema: `cd client && pnpm gen:api`. Never edit
  `client/src/lib/api/types.ts` by hand.
- `client/src/components`: `ui` (shadcn/ui), `layout` (header, footer, page shell), `sections`,
  `forms`, `webgl`, `motion`, `admin`.
- Brand colours only in `client/src/styles/globals.css`; no hex colours in components.
- Images, documents and videos go to UploadThing through the admin, not into the repo.
- No Turborepo and no Redis (rate limits, sessions and jobs live in Postgres).
- No lorem ipsum: mark missing client content with `TODO(content)`.
- Secrets only in `client/.env` and `server/.env`. Never commit them. Tests must never use Supabase.

## Git

- Never run `git commit`, `git push`, merge, or open a pull request: the owner does it. When work is
  ready, run the checks and give the exact commands to copy, with a commit message.
- No AI attribution in commit messages or pull requests (no `Co-Authored-By`, no "Generated with").

## Checks

    cd client && pnpm format:check && pnpm lint && pnpm typecheck && pnpm build
    docker compose --profile test up -d test-db
    cd server && uv run ruff check . && uv run ruff format --check . && uv run mypy && uv run pytest
