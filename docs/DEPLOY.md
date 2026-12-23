# Deploying client and server separately

The client (Next.js) and the server (FastAPI) can live on different hosts and be deployed at
different times. The browser still only talks to the client, which passes `/api/*` on to the server,
so cookies and logins work without CORS.

| Part    | What to deploy                                                                 | Public address   |
| ------- | ------------------------------------------------------------------------------ | ---------------- |
| Client  | Vercel (root directory `client`), or `docker/client.Dockerfile`                | Yes, the website |
| Server  | `docker/server.Dockerfile`, target `runtime`                                   | HTTPS URL        |
| Worker  | The server image with the command `python -m app.worker`                       | None             |
| Migrate | `docker/server.Dockerfile`, target `migrate`: run once before a server release | None             |

The worker must always be running: without it no emails are sent and admin edits don't show on the
website. It has no HTTP port, so turn off the HTTP health check for it.

Build Docker images from the repo root (build context `.`). Both apps listen on `PORT` if the host
sets it (defaults: client 3000, server 8000).

## 1. Server

```bash
docker build -f docker/server.Dockerfile --target migrate -t goplay-migrate .
docker build -f docker/server.Dockerfile --target runtime -t goplay-server .

docker run --rm --env-file <production env> goplay-migrate                     # first
docker run --env-file <production env> -p 8000:8000 goplay-server              # API
docker run --env-file <production env> --no-healthcheck goplay-server python -m app.worker
```

Set every variable in `server/.env.example` that applies. These differ from local:

| Variable              | Value                                                           |
| --------------------- | --------------------------------------------------------------- |
| `ENVIRONMENT`         | `production` (or `staging`)                                     |
| `SITE_URL`            | The website's address. Writes from any other origin are refused |
| `WEB_INTERNAL_URL`    | The client's URL, as the worker reaches it                      |
| `CLIENT_IP_HEADER`    | The header this host sets, e.g. `x-forwarded-for`               |
| `SESSION_SECRET`      | A new value, not the local one                                  |
| `CAPTCHA_SECRET`      | Required: forms are refused without it                          |
| `INTERNAL_API_SECRET` | A new value, the same on client and server                      |

`docker run --env-file` keeps quotes and trailing comments as part of the value, so don't pass a copy
of `.env.example` as it is.

Health checks: `/api/health` (running) and `/api/health/ready` (can reach the database).
The seed doesn't run by itself. For a new, empty database run it once:
`docker run --rm --env-file <production env> goplay-server python -m app.db.seed`.

## 2. Client

| Variable                         | When          | Value                                       |
| -------------------------------- | ------------- | ------------------------------------------- |
| `API_INTERNAL_URL`               | Build and run | The server's URL, no `/` at the end         |
| `NEXT_PUBLIC_SITE_URL`           | Build and run | The website's address, same as `SITE_URL`   |
| `NEXT_PUBLIC_TURNSTILE_SITE_KEY` | Build         | Public half of `CAPTCHA_SECRET`             |
| `NEXT_PUBLIC_GA_ID`              | Build         | Optional                                    |
| `INTERNAL_API_SECRET`            | Run (secret)  | Same as on the server                       |
| `UPLOADTHING_TOKEN`              | Run (secret)  | Same as on the server                       |
| `BUILD_WITHOUT_API`              | Build         | `1` if the server isn't up during the build |

**Vercel:** import the repo, set the root directory to `client` and add the variables above.

**Docker:**

```bash
docker build -f docker/client.Dockerfile --target runtime \
  --build-arg API_INTERNAL_URL=https://api.example.com \
  --build-arg NEXT_PUBLIC_SITE_URL=https://www.example.com \
  --build-arg NEXT_PUBLIC_TURNSTILE_SITE_KEY=... \
  -t goplay-client .
docker run -p 3000:3000 -e INTERNAL_API_SECRET=... -e UPLOADTHING_TOKEN=... goplay-client
```

Changing `API_INTERNAL_URL` or a `NEXT_PUBLIC_` value needs a new build. Run one client container:
each has its own page cache, and the worker refreshes only the one it reaches. Put the container
behind a host or proxy that sets `X-Forwarded-For`; rate limits use its last entry as the visitor's IP.

## Order of releases

When an API change affects both, release the server first, then the client. Keep the old API fields
until the new client is live.
