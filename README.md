# GoPlay Infra

Website, shop and admin for GoPlay Infra. A monorepo with two apps:

| Path                  | What                                                                     | Stack                                              |
| --------------------- | ------------------------------------------------------------------------ | -------------------------------------------------- |
| `apps/web`            | Public site (SSR), shop, customer area and admin (CSR)                   | Next.js 16, React, TypeScript, shadcn/ui, Tailwind |
| `apps/api`            | Data, auth and business rules. The only thing that talks to the database | FastAPI, SQLAlchemy, Alembic, Pydantic             |
| `packages/ui`         | shadcn/ui components and the brand theme tokens                          |                                                    |
| `packages/api-client` | TypeScript types generated from the FastAPI OpenAPI spec                 | openapi-typescript, openapi-fetch                  |
| `packages/config`     | Shared ESLint and tsconfig                                               |                                                    |

The browser only talks to the Next.js origin: Next.js rewrites `/api/*` to FastAPI, so session
cookies stay first-party and no CORS is needed.

> **New here?** Follow [SETUP.md](SETUP.md): first-time setup, then how to run it every day.

## Requirements

- Node 24 (`nvm use`) and pnpm 12 (`corepack enable`)
- Python 3.13 and [uv](https://docs.astral.sh/uv/)
- Docker Desktop (for the full local stack)

## Run locally

```bash
cp .env.example .env
pnpm install
docker compose up --build        # web :3000, api :8000; database: Supabase (.env)
```

Open http://localhost:3000. API docs: http://localhost:8000/api/docs.

`DATABASE_URL` and `DIRECT_URL` in `.env` must hold the Supabase links (SETUP.md, "Supabase
connection"). There is no local database. Without Docker for the apps:

```bash
(cd apps/api && uv sync && uv run uvicorn app.main:app --reload)
pnpm dev
```

## Admin panel

Open http://localhost:3000/admin. Create your own admin login first (it asks for the password,
at least 12 characters):

```bash
docker compose exec api uv run python -m app.cli create-admin --email you@example.com --name "Your Name"
# without Docker: cd apps/api && uv run python -m app.cli create-admin ...
# change a password: ... python -m app.cli set-password --email you@example.com
```

Roles: `super_admin` (everything), `content`, `catalogue`, `enquiry` (`--role`). Admin sessions last
12 hours. Logins are limited to 8 tries per email and 20 per IP every 15 minutes.

Sections: enquiries inbox (status, assignee, notes), catalogue (categories, products,
services), work (projects, industries), content (pages, FAQs, redirects) and media. Saving
anything public queues a refresh of the cached website pages (done by the worker).

File uploads need `UPLOADTHING_TOKEN` (UploadThing dashboard → API keys) and
`INTERNAL_API_SECRET` in `.env`.

**Uploads, by page and section.** Every image, document and video is uploaded to
UploadThing, the logo included; only `favicon.ico`, `icon.png` and `apple-icon.png`
(in `apps/web/src/app/`) ship with the code. Folders follow the website:

```
brand/                          logo files
home/<section>                  hero, sports, clients, testimonials, certifications
about/<section>                 hero, leadership, team, office, milestones
products/<category>/banner
products/<category>/<product>/<section>   gallery, documents, share
services/<service>/<section>    hero, gallery, applications, brochure, video, share
projects/<project>/<section>    before, after, gallery, video, share
industries/<industry>/<section> hero, packages, share
contact/  shop/  misc/          misc = not sorted yet
```

UploadThing has no real folders, so
each file's name on UploadThing starts with its folder (search the UploadThing dashboard
for `products/cricket` to see those files). Each picker in an edit form opens and uploads
into its own section folder; the Media page can move files, and the worker renames them on
UploadThing to match.

## Database

Prisma owns the schema and migrations: `packages/db/prisma/schema.prisma` and
`packages/db/prisma/migrations/`. FastAPI is still the only thing that connects (SQLAlchemy
models in `apps/api/app/models/`); there is no Prisma Client.

Docker Compose applies the migrations (the `migrate` service) and the API loads the seed every
time it starts. Without Docker:

```bash
pnpm db:deploy                                  # apply migrations (uses DIRECT_URL)
cd apps/api && uv run python -m app.db.seed     # load starting data (safe to repeat)
```

To change a table:

1. Edit `packages/db/prisma/schema.prisma`, then `pnpm db:migrate --name what_changed` (needs
   `docker compose --profile test up -d test-db`). It writes a new folder in
   `prisma/migrations/` and touches no database but the throwaway test-db.
2. Add what Prisma can't express to that `migration.sql` before committing: `ALTER TABLE ...
ENABLE ROW LEVEL SECURITY` for a new table, and CHECK constraints (statuses, amounts).
3. Update the matching SQLAlchemy model in `apps/api/app/models/`.
4. Run the API tests: `test_schema_sync.py` fails if the models and the migrated database
   differ, or a table has no RLS. `pnpm db:check` (CI too) fails if `schema.prisma` and the
   migrations differ.

- Never edit a migration that has been applied anywhere; add a new one.
- A migration that creates a table must also enable RLS on it (a test checks this).
- Money is stored in paise (integers), never as decimals or floats.
- Statuses are text columns with a check constraint, not Postgres enums.
- Production runs `pnpm db:deploy` (with `DIRECT_URL` set to the Supabase session pooler) as a
  release step before the new API starts; it never runs the seed automatically.
- Apply migrations with `pnpm db:deploy` (or `docker compose up`: the `migrate` service).
  Commit the migration first, so everyone's code matches the shared database.
- API tests use the throwaway `test-db` container (`docker compose --profile test up -d
test-db`) and refuse to run against Supabase.
- After adding a Python package, `docker compose up` picks it up without a rebuild. After adding
  an npm package, run `docker compose up --build -V`.

## Checks (same as CI)

```bash
pnpm lint && pnpm typecheck && pnpm build              # web + packages
cd apps/api && uv run ruff check . && uv run mypy && uv run pytest
```

CI runs only what changed: `.github/workflows/web.yml` and `.github/workflows/api.yml`.

## API types

After changing a FastAPI route or schema, regenerate the client and commit both files:

```bash
pnpm gen:api    # writes packages/api-client/openapi.json and src/schema.d.ts
```

## Branches

`main` = production · `develop` = staging · `feature/*` branches merge into `develop` through pull
requests.

## Rules worth knowing

- Brand colours live only in `packages/ui/src/styles/globals.css`. Lint blocks hex colours in components.
- No lorem ipsum: mark missing client content with `TODO(content)`.
- Secrets only in server env vars. Never commit `.env`.
