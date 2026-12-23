# GoPlay Infra

Website, shop and admin for GoPlay Infra. One repo, two apps:

| Path      | What                                                                     | Stack                                              |
| --------- | ------------------------------------------------------------------------ | -------------------------------------------------- |
| `client/` | Public site (SSR), shop, customer area and admin (CSR)                   | Next.js 16, React, TypeScript, shadcn/ui, Tailwind |
| `server/` | Data, auth and business rules. The only thing that talks to the database | FastAPI, SQLAlchemy, Prisma, Pydantic              |
| `docker/` | Dockerfiles for both (`docker-compose.yml` at the root runs them)        |                                                    |
| `docs/`   | This file, SETUP.md, DEPLOY.md and project documents                     |                                                    |

Each app keeps its own `.env`, lock file and dependencies. Run pnpm commands in `client/` and uv
commands in `server/`.

The browser only talks to the Next.js origin: Next.js rewrites `/api/*` to FastAPI, so session
cookies stay first-party and no CORS is needed.

> **New here?** Follow [SETUP.md](SETUP.md): first-time setup, then how to run it every day.

## Requirements

- Node 24 (`nvm use`) and pnpm 12 (`corepack enable`)
- Python 3.13 and [uv](https://docs.astral.sh/uv/)
- Docker Desktop (for the full local stack)

## Run locally

```bash
cp client/.env.example client/.env
cp server/.env.example server/.env
docker compose up --build        # client :3000, server :8000; database: Supabase (server/.env)
```

Open http://localhost:3000. API docs: http://localhost:8000/api/docs.

`DATABASE_URL` and `DIRECT_URL` in `server/.env` must hold the Supabase links (SETUP.md, "Supabase
connection"). There is no local database.

### Run client and server separately

The two apps share no code. Each needs only the other's URL and the same `INTERNAL_API_SECRET`.

The normal way, one terminal for each part, from the project folder:

```bash
# Terminal 1: server (http://localhost:8000/api/docs)
cd server
uv sync                                # first time, or after a package change
uv run uvicorn main:app --reload

# Terminal 2: client (http://localhost:3000)
cd client
pnpm install                           # first time, or after a package change
pnpm dev

# Terminal 3: worker (sends emails, shows admin edits on the website)
cd server
uv run python -m app.worker
```

Or with Docker (add `--build` the first time and after a package change):

```bash
docker compose up server worker        # terminal 1: API, worker and migrations
docker compose up --no-deps client     # terminal 2: website and admin
```

Start the server first: client pages that need data show an error until it is up. Don't run the same
part both ways at once (the ports clash). One part in Docker and the other outside it: see SETUP.md,
"Running client and server separately".

### Deploy

Client and server can go to different hosts: see [DEPLOY.md](DEPLOY.md).

## Admin panel

Open http://localhost:3000/admin. Create your own admin login first (it asks for the password,
at least 12 characters):

```bash
docker compose exec server uv run python -m app.cli create-admin --email you@example.com --name "Your Name"
# without Docker: cd server && uv run python -m app.cli create-admin ...
# change a password: ... python -m app.cli set-password --email you@example.com
```

Roles: `super_admin` (everything), `content`, `catalogue`, `enquiry` (`--role`). Admin sessions last
12 hours. Logins are limited to 8 tries per email and 20 per IP every 15 minutes.

Sections: enquiries inbox (status, assignee, notes), catalogue (categories, products,
services), work (projects, industries), content (pages, FAQs, redirects) and media. Saving
anything public queues a refresh of the cached website pages (done by the worker).

File uploads need `UPLOADTHING_TOKEN` (UploadThing dashboard → API keys) and
`INTERNAL_API_SECRET` (same values in `client/.env` and `server/.env`).

**Uploads, by page and section.** Every image, document and video is uploaded to
UploadThing, the logo included; only `favicon.ico`, `icon.png` and `apple-icon.png`
(in `client/src/app/`) ship with the code. Folders follow the website:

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

All database schema is in `server/prisma/` and nowhere else:

- `schema.prisma`: every table, relation and status value. The only file you edit.
- `migrations/`: the SQL that applies it.
- `models.py`: SQLAlchemy classes that FastAPI queries with, **generated** from `schema.prisma` by
  `generate.py`. Never edit it by hand.

FastAPI is the only thing that connects at run time; there is no Prisma Client.
(`server/app/schemas/` is not database schema: it is the shape of API requests and responses.)

With Docker, the `migrate` service applies new migrations and the server loads the seed on every
start. Without:

```bash
(cd server/prisma && pnpm install && pnpm migrate:deploy)    # apply migrations (uses DIRECT_URL)
(cd server && uv run python -m app.db.seed)                  # load starting data (safe to repeat)
```

To change a table:

1. Edit `server/prisma/schema.prisma`, then in `server/prisma/` run
   `pnpm migrate:new --name what_changed` (needs `docker compose --profile test up -d test-db`). It
   updates `models.py`, writes a new folder in `migrations/` and touches no database but the throwaway test-db.
2. Add what Prisma can't express to that `migration.sql` before committing: `ALTER TABLE ... ENABLE
   ROW LEVEL SECURITY` for a new table, and CHECK constraints (statuses, amounts).
3. Run the server tests: `test_schema_sync.py` fails if `models.py` is out of date, the models and the
   migrated database differ, or a table has no row level security. `pnpm check` in `server/prisma/` (CI too) fails if
   `schema.prisma` and the migrations differ.

- Never edit a migration that has been applied anywhere; add a new one.
- Everyone shares the Supabase database and `docker compose up` applies pending migrations to it,
  so review and commit a migration before starting the server with it.
- Money is stored in paise (integers), never as decimals or floats.
- Statuses are text columns with a check constraint, not Postgres enums.
- Production runs `pnpm migrate:deploy` (with `DIRECT_URL` set to the Supabase session pooler) as a
  release step before the new server starts; it never runs the seed automatically.
- Tests use the throwaway `test-db` container (`docker compose --profile test up -d test-db`) and
  refuse to run against Supabase.
- After adding a Python package, `docker compose up` picks it up without a rebuild. After adding an
  npm package, run `docker compose up --build -V`.

## Checks (same as CI)

```bash
cd client && pnpm format:check && pnpm lint && pnpm typecheck && pnpm build
cd server && uv run ruff check . && uv run mypy && uv run pytest
```

CI runs only what changed: `.github/workflows/client.yml` and `.github/workflows/server.yml`.

## API types

After changing a FastAPI route or schema, regenerate the client types and commit them:

```bash
cd client && pnpm gen:api    # writes client/src/lib/api/types.ts
```

## Branches

`main` is the only long-lived branch. Work on a `feature/*` branch, merge it into `main` through a pull
request once CI passes, then delete it.

## Rules worth knowing

- Brand colours live only in `client/src/styles/globals.css`. Lint blocks hex colours in components.
- No lorem ipsum: mark missing client content with `TODO(content)`.
- Secrets only in server env vars. Never commit `.env`.
