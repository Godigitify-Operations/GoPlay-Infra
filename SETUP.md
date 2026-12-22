# Setup and running GoPlay Infra locally

This guide has two parts:

- **[Part 1: First time](#part-1-first-time-setup)**: you have never run this project on your computer.
- **[Part 2: Running it again](#part-2-running-it-again)**: you have set it up before and just want to start it.

What runs locally:

| Part              | What it is                          | Address                        |
| ----------------- | ----------------------------------- | ------------------------------ |
| Website and admin | Next.js (`apps/web`)                | http://localhost:3000          |
| API               | FastAPI (`apps/api`)                | http://localhost:8000/api/docs |
| Worker            | Background jobs (`apps/api`)        | no address (see its logs)      |
| Database          | PostgreSQL 17 (`goplay` / `goplay`) | localhost:5432                 |

All four run in Docker with one command. The worker sends emails, deletes removed files from
UploadThing and refreshes cached website pages after admin edits. The browser only talks to port 3000: Next.js passes
`/api/*` on to FastAPI.

---

## Part 1: First-time setup

### Step 1. Install the tools (once per computer)

| Tool                                                              | Version | Why                                   | Check               |
| ----------------------------------------------------------------- | ------- | ------------------------------------- | ------------------- |
| [Docker Desktop](https://www.docker.com/products/docker-desktop/) | recent  | Runs the website, API and database    | `docker --version`  |
| Git                                                               | any     | Gets the code                         | `git --version`     |
| Node.js                                                           | 24      | Editor support, lint and build checks | `node -v`           |
| pnpm                                                              | 12      | JavaScript packages                   | `pnpm -v`           |
| Python                                                            | 3.13    | API checks and tests                  | `python3 --version` |
| [uv](https://docs.astral.sh/uv/)                                  | recent  | Python packages                       | `uv --version`      |

On a Mac with Homebrew:

```bash
brew install --cask docker
brew install git uv python@3.13
# Node 24 through nvm (https://github.com/nvm-sh/nvm), then pnpm through corepack:
nvm install 24
corepack enable
```

Only Docker is needed to **run** the project. The others are needed to **work on** it (editor
hints, checks, tests).

### Step 2. Get the code

```bash
git clone <repo-url> goplay-infra
cd goplay-infra
```

Every command below is run from this folder (the project root) unless it says otherwise.

### Step 3. Create the `.env` file

```bash
cp .env.example .env
```

Then open `.env` and fill in the two secrets. Generate a value for each:

```bash
python3 -c "import secrets; print(secrets.token_urlsafe(48))"
```

| Variable                                           | Needed now?    | Notes                                                                                                       |
| -------------------------------------------------- | -------------- | ----------------------------------------------------------------------------------------------------------- |
| `SESSION_SECRET`                                   | **Yes**        | Paste a generated value. Logins don't work without it.                                                      |
| `INTERNAL_API_SECRET`                              | **Yes**        | Paste a different generated value. File uploads need it.                                                    |
| `DATABASE_URL`, `DIRECT_URL`                       | Already set    | Point at the local Docker database. Don't change them for local work.                                       |
| `SUPABASE_DATABASE_URL`, `SUPABASE_DIRECT_URL`     | Optional       | Set both to run the Docker api and worker on Supabase (see "Using Supabase" below). Empty = local database. |
| `UPLOADTHING_TOKEN`                                | For uploads    | UploadThing dashboard, API keys. Without it, uploads fail but everything else works.                        |
| `BREVO_API_KEY`                                    | For emails     | Brevo, SMTP & API. Without it, emails are only written to the worker log.                                   |
| `EMAIL_FROM`, `TEAM_EMAIL`                         | For emails     | Sender address and the inbox(es) that get new-enquiry alerts.                                               |
| `CAPTCHA_SECRET`, `NEXT_PUBLIC_TURNSTILE_SITE_KEY` | Live site only | Cloudflare Turnstile. Leave empty locally: forms work without the check.                                    |
| `PAYMENT_*`, `NEXT_PUBLIC_GA_ID`                   | Later          | Added in later build steps.                                                                                 |

Rules:

- **Never commit `.env`.** It is ignored by git on purpose.
- Anything starting with `NEXT_PUBLIC_` is visible in the browser, so never put a secret there.
- Ask a team member for the shared UploadThing and Brevo keys; don't create new accounts.

### Step 4. Install the packages (for your editor and the checks)

```bash
pnpm install
cd apps/api && uv sync && cd ../..
```

Docker installs its own copies, so this step is only for editor hints, lint and tests. You can
skip it if you only want to run the site.

### Step 5. Start everything

1. Open **Docker Desktop** and wait until it says it is running.
2. Run:

```bash
docker compose up --build
```

The first run takes a few minutes (it downloads and builds the images). You are ready when the
output shows `Ready` from `web-1` and `Uvicorn running` from `api-1`. To see emails that
would have been sent: `docker compose logs -f worker`.

On every start the API also:

- brings the database tables up to date (the `migrate` service runs the Prisma migrations
  first), and
- loads the starting data: 26 product categories, 18 services, 3 shop categories, the admin
  roles and the About, Privacy, Terms and Shipping pages (with `TODO(content)` text). This is safe to repeat; it never overwrites changes made in the admin.

Open http://localhost:3000 to check it works.

### Step 6. Create your admin login

Keep the project running. In a **second terminal**, in the project folder:

```bash
docker compose exec api uv run python -m app.cli create-admin --email you@example.com --name "Your Name"
```

It asks for a password (at least 12 characters, typed twice). Then log in at
http://localhost:3000/admin.

Other roles, if you need to test them: add `--role content`, `--role catalogue` or
`--role enquiry`. The default is `super_admin` (everything).

**First-time setup is done.** From now on, use Part 2.

---

## Part 2: Running it again

### Start

1. Open **Docker Desktop**.
2. In the project folder:

```bash
docker compose up
```

3. Open http://localhost:3000 (website) or http://localhost:3000/admin (admin).

Your data, admin login and uploads are kept between runs.

### Stop

Press `Ctrl + C` in that terminal, or from any terminal in the project folder:

```bash
docker compose down
```

### After pulling new code

```bash
git pull
docker compose up --build -V
```

`--build` rebuilds the images and `-V` refreshes the installed packages. Use this whenever
someone added a package (`package.json`, `pnpm-lock.yaml` or `uv.lock` changed). New database
migrations are applied automatically on start. If you also work outside Docker, run `pnpm install`
and `cd apps/api && uv sync` too.

### Everyday commands

| I want to...                                              | Command                                                                                 |
| --------------------------------------------------------- | --------------------------------------------------------------------------------------- |
| Start                                                     | `docker compose up`                                                                     |
| Start in the background (keep the terminal free)          | `docker compose up -d`                                                                  |
| See the logs (when running in the background)             | `docker compose logs -f` (only the API: `docker compose logs -f api`)                   |
| Stop                                                      | `docker compose down`                                                                   |
| Rebuild after a package change                            | `docker compose up --build -V`                                                          |
| Change an admin password                                  | `docker compose exec api uv run python -m app.cli set-password --email you@example.com` |
| Open the database console                                 | `docker compose exec db psql -U goplay -d goplay`                                       |
| Start with an empty database (**deletes all local data**) | `docker compose down -v`, then `docker compose up` and create your admin again          |

Code changes appear straight away (both apps reload by themselves); no restart needed.

---

## Before you push: run the checks

These are the same checks CI runs on every pull request.

```bash
# Website and shared packages
pnpm lint && pnpm typecheck && pnpm build

# API (the tests need the database running: docker compose up -d db)
cd apps/api
uv run ruff check . && uv run ruff format --check . && uv run mypy && uv run pytest
cd ../..
```

If you changed a FastAPI route or schema, regenerate the TypeScript types and commit both files:

```bash
pnpm gen:api
```

If you changed a table (full steps in README, "Database"):

```bash
# 1. edit packages/db/prisma/schema.prisma, then:
pnpm db:migrate --name what_changed
# 2. add RLS / CHECK SQL to the new migration.sql if needed
# 3. update the model in apps/api/app/models/, then run the API tests
```

The tests use their own database (`goplay_test`), so they never touch your local data.

---

## Running without Docker for the apps (optional)

Faster reloads when you're editing a lot. The database still runs in Docker.

```bash
docker compose up -d db                       # database only, in the background

# Terminal 1: API
cd apps/api
uv sync
pnpm db:deploy                                # migrations (from the project root)
uv run python -m app.db.seed
uv run uvicorn app.main:app --reload          # http://localhost:8000

# Terminal 2: website (from the project root)
pnpm install
pnpm dev                                      # http://localhost:3000

# Terminal 3 (optional): worker for emails and page refreshes
cd apps/api && uv run python -m app.worker
```

Create your admin with `cd apps/api && uv run python -m app.cli create-admin --email ... --name "..."`.

---

## Problems and fixes

| Problem                                                  | Fix                                                                                                                     |
| -------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------- |
| `Cannot connect to the Docker daemon`                    | Docker Desktop isn't running. Open it and wait.                                                                         |
| `port is already allocated` (3000, 8000 or 5432)         | Something else uses the port. Run `docker compose down`, close other dev servers or a local Postgres, and try again.    |
| `Module not found` or a missing package after `git pull` | `docker compose up --build -V`                                                                                          |
| Logins fail with a server error                          | `SESSION_SECRET` is empty or shorter than 32 characters in `.env`. Fill it in and restart.                              |
| "Too many login attempts"                                | Wait 15 minutes (8 tries per email, 20 per IP).                                                                         |
| The admin keeps sending you to the login page            | Your 12-hour session ended. Log in again.                                                                               |
| Upload fails                                             | `UPLOADTHING_TOKEN` or `INTERNAL_API_SECRET` is missing in `.env`. Add it and restart.                                  |
| API tests fail with `Connect call failed ... 5432`       | The database isn't running: `docker compose up -d db`.                                                                  |
| Something is badly stuck                                 | `docker compose down`, then `docker compose up --build -V`. Last resort (deletes local data): `docker compose down -v`. |

Still stuck? Run `docker compose logs api` or `docker compose logs web` and share the error with
the team.

## Using Supabase

1. In `.env`, set (replace the password; URL-encode characters such as `@ : / ? # %`):
   - `SUPABASE_DATABASE_URL`: the **transaction pooler** link (port 6543), plus `?ssl=require`. The app uses it.
   - `SUPABASE_DIRECT_URL`: the **session pooler** link (port 5432 on `pooler.supabase.com`), plus `?ssl=require`. Migrations use it. Supabase's "direct" link (`db.<ref>.supabase.co`) is IPv6-only, which Docker on Mac can't reach.
2. Recreate the containers: `docker compose up -d --force-recreate migrate api worker`. The `migrate` service applies the Prisma migrations on Supabase, then the api loads the seed.
3. Create your admin there: `docker compose exec api uv run python -m app.cli create-admin --email ... --name "..."`.
4. In the Supabase dashboard: switch the **Data API off** (Project settings > Data API). Only FastAPI connects. Row Level Security is already on for every table (the migrations do it). Don't use Supabase Auth, Storage or the JS client.

Leave both empty to go back to the local database. Tests always use the local `goplay_test` database.
