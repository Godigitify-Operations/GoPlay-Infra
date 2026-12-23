# Setup and running GoPlay Infra locally

This guide has two parts:

- **[Part 1: First time](#part-1-first-time-setup)**: you have never run this project on your computer.
- **[Part 2: Running it again](#part-2-running-it-again)**: you have set it up before and just want to start it.

What runs locally:

| Part              | What it is                     | Address                        |
| ----------------- | ------------------------------ | ------------------------------ |
| Website and admin | Next.js (`client/`)            | http://localhost:3000          |
| API               | FastAPI (`server/`)            | http://localhost:8000/api/docs |
| Worker            | Background jobs (`server/`)    | no address (see its logs)      |
| Database          | Supabase (Postgres 17), online | `DATABASE_URL` in `server/.env` |

The first three run in Docker with one command, or [separately](#running-client-and-server-separately). There is no local database: everyone works
on the Supabase database, so what you change in the admin is real shared data. The worker sends emails, deletes removed files from
UploadThing and refreshes cached website pages after admin edits. The browser only talks to port 3000: Next.js passes
`/api/*` on to FastAPI.

---

## Part 1: First-time setup

### Step 1. Install the tools (once per computer)

| Tool                                                              | Version | Why                                   | Check               |
| ----------------------------------------------------------------- | ------- | ------------------------------------- | ------------------- |
| [Docker Desktop](https://www.docker.com/products/docker-desktop/) | recent  | Runs the website, API and worker      | `docker --version`  |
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

Only Docker is needed to **run** the project with Docker. The others are needed to run client and
server [without it](#the-normal-way-without-docker), and to **work on** the code (editor hints, checks,
tests).

### Step 2. Get the code

```bash
git clone <repo-url> goplay-infra
cd goplay-infra
```

Every command below is run from this folder (the project root) unless it says otherwise.

### Step 3. Create the `.env` files

Each app has its own:

```bash
cp client/.env.example client/.env
cp server/.env.example server/.env
```

Then fill in the two secrets in `server/.env`. `INTERNAL_API_SECRET` and `UPLOADTHING_TOKEN` go in
both files, with the same value. Generate a value for each:

```bash
python3 -c "import secrets; print(secrets.token_urlsafe(48))"
```

| Variable                                           | Needed now?    | Notes                                                                                          |
| -------------------------------------------------- | -------------- | ---------------------------------------------------------------------------------------------- |
| `SESSION_SECRET`                                   | **Yes**        | Paste a generated value. Logins don't work without it.                                         |
| `INTERNAL_API_SECRET`                              | **Yes**        | Paste a different generated value. Uploads, page refresh and the visitor's IP need it.         |
| `DATABASE_URL`, `DIRECT_URL`                       | **Yes**        | Supabase links (see "Supabase connection" below). Ask the team lead for the database password. |
| `UPLOADTHING_TOKEN`                                | For uploads    | UploadThing dashboard, API keys. Without it, uploads fail but everything else works.           |
| `BREVO_API_KEY`                                    | For emails     | Brevo, SMTP & API. Without it, emails are only written to the worker log.                      |
| `EMAIL_FROM`, `TEAM_EMAIL`                         | For emails     | Sender address and the inbox(es) that get new-enquiry alerts.                                  |
| `CAPTCHA_SECRET`, `NEXT_PUBLIC_TURNSTILE_SITE_KEY` | Live site only | Cloudflare Turnstile. Leave empty locally: forms work without the check.                       |
| `PAYMENT_*`, `NEXT_PUBLIC_GA_ID`                   | Later          | Added in later build steps.                                                                    |

Rules:

- **Never commit `.env`.** It is ignored by git on purpose.
- Anything starting with `NEXT_PUBLIC_` is visible in the browser, so never put a secret there.
- Ask a team member for the shared UploadThing and Brevo keys; don't create new accounts.

### Step 4. Install the packages (for your editor and the checks)

```bash
cd client && pnpm install && cd ..
cd server && uv sync && cd ..
cd server/prisma && pnpm install && cd ../..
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
output shows `Ready` from `client-1` and `Uvicorn running` from `server-1`. To see emails that
would have been sent: `docker compose logs -f worker`.

On every start the API also:

- brings the database tables up to date (the `migrate` service runs the Prisma
  migrations first), and
- loads the starting data: 26 product categories, 18 services, 3 shop categories, the admin
  roles and the About, Privacy, Terms and Shipping pages (with `TODO(content)` text). This is safe to repeat; it never overwrites changes made in the admin.

Open http://localhost:3000 to check it works.

### Step 6. Create your admin login

Keep the project running. In a **second terminal**, in the project folder:

```bash
docker compose exec server uv run python -m app.cli create-admin --email you@example.com --name "Your Name"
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
in `client/` and `uv sync` in `server/` too.

### Everyday commands

| I want to...                                     | Command                                                                                 |
| ------------------------------------------------ | --------------------------------------------------------------------------------------- |
| Start                                            | `docker compose up`                                                                     |
| Start only the server side                       | `docker compose up server worker`                                                       |
| Start only the client                            | `docker compose up --no-deps client`                                                    |
| Start in the background (keep the terminal free) | `docker compose up -d`                                                                  |
| See the logs (when running in the background)    | `docker compose logs -f` (only the API: `docker compose logs -f server`)                |
| Stop                                             | `docker compose down`                                                                   |
| Rebuild after a package change                   | `docker compose up --build -V`                                                          |
| Change an admin password                         | `docker compose exec server uv run python -m app.cli set-password --email you@example.com` |
| Open the database                                | Supabase dashboard, Table Editor (read only: make changes in the admin or a migration)  |
| See which migrations are applied                 | `cd server/prisma && pnpm migrate:status`                                               |

Code changes appear straight away (both apps reload by themselves); no restart needed.

---

## Before you push: run the checks

These are the same checks CI runs on every pull request.

```bash
# Website
cd client && pnpm format:check && pnpm lint && pnpm typecheck && pnpm build && cd ..

# API (the tests use a throwaway local database, never Supabase):
docker compose --profile test up -d test-db
cd server
uv run ruff check . && uv run ruff format --check . && uv run mypy && uv run pytest
cd ..
```

If you changed a FastAPI route or schema, regenerate the TypeScript types and commit them:

```bash
cd client && pnpm gen:api
```

If you changed a table (full steps in README, "Database"):

```bash
# 1. edit server/prisma/schema.prisma, then:
cd server/prisma && pnpm migrate:new --name what_changed
# 2. add RLS / CHECK SQL to the new migration.sql if needed
# 3. run the server tests (models.py is regenerated for you in step 1)
```

The tests use the throwaway `test-db` container (port 5433, wiped on every run) and refuse to
run against Supabase.

---

## Running client and server separately

Client and server share no code: they only need each other's URL and the same
`INTERNAL_API_SECRET`. Start the server first; client pages that need data show an error until it
is up.

### The normal way (without Docker)

One terminal for each part, each starting in the project folder. The database is Supabase, as with
Docker.

**First time, and after pulling new code:**

```bash
(cd server && uv sync)
(cd client && pnpm install)
(cd server/prisma && pnpm install && pnpm migrate:deploy)   # new migrations, on the shared Supabase
(cd server && uv run python -m app.db.seed)                 # starting data (safe to repeat)
```

**Every day:**

```bash
# Terminal 1: server, http://localhost:8000/api/docs
cd server
uv run uvicorn main:app --reload

# Terminal 2: client, http://localhost:3000
cd client
pnpm dev

# Terminal 3: worker (without it no emails are sent and admin edits don't show on the website)
cd server
uv run python -m app.worker
```

Press `Ctrl + C` in a terminal to stop only that part; the others keep running. `client/.env` needs
`API_INTERNAL_URL=http://localhost:8000` (the default in `.env.example`).

Create your admin with `cd server && uv run python -m app.cli create-admin --email ... --name "..."`.

### With Docker

```bash
# Terminal 1: API, worker and migrations
docker compose up --build server worker

# Terminal 2: website and admin
docker compose up --build --no-deps client
```

`--build` is only needed the first time and after a package change. `--no-deps` stops Docker from
starting the server along with the client.

| I want to...            | Command                             |
| ----------------------- | ----------------------------------- |
| Stop only the client    | `docker compose stop client`        |
| Stop only the server    | `docker compose stop server worker` |
| See only the client log | `docker compose logs -f client`     |
| Stop everything         | `docker compose down`               |

### One in Docker, the other outside it

`host.docker.internal` is how a container reaches your own computer.

```bash
# Client in Docker, server outside it
cd server && uv run uvicorn main:app --reload --host 0.0.0.0                              # terminal 1
API_INTERNAL_URL=http://host.docker.internal:8000 docker compose up --no-deps client      # terminal 2

# Server in Docker, client outside it
WEB_INTERNAL_URL=http://host.docker.internal:3000 docker compose up server worker         # terminal 1
cd client && pnpm dev                                                                     # terminal 2
```

Don't run the same part both ways at once: ports 3000 and 8000 would clash.

To put them on different hosts, see [DEPLOY.md](DEPLOY.md).

---

## Problems and fixes

| Problem                                                  | Fix                                                                                                       |
| -------------------------------------------------------- | --------------------------------------------------------------------------------------------------------- |
| `Cannot connect to the Docker daemon`                    | Docker Desktop isn't running. Open it and wait.                                                           |
| `port is already allocated` (3000, 8000 or 5433)         | Something else uses the port. Run `docker compose down`, close other dev servers, and try again.          |
| API won't start: `password authentication failed`        | Wrong database password in `DATABASE_URL` / `DIRECT_URL`, or a special character in it isn't URL-encoded. |
| `Module not found` or a missing package after `git pull` | `docker compose up --build -V`                                                                            |
| Logins fail with a server error                          | `SESSION_SECRET` is empty or shorter than 32 characters in `.env`. Fill it in and restart.                |
| "Too many login attempts"                                | Wait 15 minutes (8 tries per email, 20 per IP).                                                           |
| The admin keeps sending you to the login page            | Your 12-hour session ended. Log in again.                                                                 |
| Upload fails                                             | `UPLOADTHING_TOKEN` or `INTERNAL_API_SECRET` is missing in `client/.env` or `server/.env`. Add it, restart. |
| API tests fail with `Connect call failed ... 5433`       | The test database isn't running: `docker compose --profile test up -d test-db`.                           |
| Something is badly stuck                                 | `docker compose down`, then `docker compose up --build -V`.                                               |

Still stuck? Run `docker compose logs server` or `docker compose logs client` and share the error with
the team.

## Supabase connection

1. In Supabase, open **Connect** and copy two links. Put the password in each (URL-encode
   characters such as `@ : / ? # %`, e.g. `@` becomes `%40`) and add `?ssl=require`:
   - `DATABASE_URL`: the **Transaction pooler** link (port 6543). The API and worker use it.
   - `DIRECT_URL`: the **Session pooler** link (port 5432 on `pooler.supabase.com`). Prisma
     migrations use it. Not the "Direct connection" link (`db.<ref>.supabase.co`): it is
     IPv6-only, which Docker on Mac can't reach.
2. `docker compose up`. The `migrate` service applies any new migrations, then the
   server loads the starting data (safe to repeat).
3. Supabase dashboard, once per project: switch the **Data API off** (Project settings > Data
   API). Only FastAPI connects. Row Level Security is on for every table (the migrations do
   it). Don't use Supabase Auth, Storage or the JS client.

Never point `TEST_DATABASE_URL` at Supabase: the tests empty every table.
