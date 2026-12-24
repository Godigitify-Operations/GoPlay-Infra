# GoPlay Infra

Website, online shop and admin panel for GoPlay Infra: sports infrastructure, turfs and play areas.

## Architecture in one minute

```
Browser  →  Next.js (client/)  →  FastAPI (server/)  →  PostgreSQL, storage, Brevo, payments
```

We use two simple ideas.

**1. Backend for Frontend (BFF).** The browser talks only to Next.js. Next.js keeps the session and calls FastAPI on the user's behalf. Think of Next.js as the reception desk and FastAPI as the back office.

**2. Modular monolith.** FastAPI is one application, divided into modules (auth, catalogue, content, projects, enquiries, shop, payments, notifications, media).

### Why, and what we gain

| Benefit | How |
| --- | --- |
| Safer login | The session cookie is HttpOnly, and no API token reaches browser JavaScript |
| No CORS or cross-site cookie setup | The browser uses one origin |
| Smaller API exposure | FastAPI accepts only signed calls from Next.js, plus verified webhooks and Cron |
| Faster public pages and better search | Pages are rendered and cached on the server |
| Simple to run | Two deployments and one database, no microservices |

**The cost:** requests pass through two servers, which adds some delay, and some endpoints need a matching Server Action or Route Handler.

## Stack

| Area | Tools |
| --- | --- |
| Client | Next.js 16, React, TypeScript, Tailwind, shadcn/ui, Zod |
| Motion and 3D | GSAP, Lenis, Three.js, React Three Fiber, drei |
| Server | FastAPI, Pydantic, SQLAlchemy, Alembic |
| Data | PostgreSQL and file storage (Supabase) |
| Services | Brevo, payment gateway (to be decided) |
| Hosting | Vercel, Vercel Cron |

No Redis.

## Code patterns

- **Client:** feature folders. `app/` is routing only, `features/` holds business UI and actions, `server/` is server-only.
- **Server:** `router → service → repository`. Routers handle HTTP, services hold rules, repositories query the database.

## No hardcoding

Every changeable value has **one home**.

| Value | Home |
| --- | --- |
| Colors, spacing, radius, shadows | CSS variables in `client/src/app/globals.css`, used through Tailwind classes |
| Fonts | `client/src/app/layout.tsx` with `next/font` |
| UI text and labels | `client/src/content/en/` |
| Client error messages | `client/src/content/en/error.resx`, keyed by unique error code (typed as `ErrorResourceCode` in `client/src/lib/errors.ts`, loaded by `client/src/server/errors.ts`) |
| Server error codes and default messages | `server/app/core/errors.py` (planned once FastAPI modules are scaffolded) |
| Page paths | `client/src/config/routes.ts` |
| Site name, navigation, SEO defaults | `client/src/config/site.ts` |
| 3D and animation settings | `client/src/config/motion.ts` |
| Limits, timeouts, page sizes | `client/src/config/`, `server/app/core/config.py` |
| Statuses and roles | Enums on the server; client types generated from OpenAPI |
| URLs, keys, secrets | Environment variables, validated at startup |
| Prices, tax, shipping, contacts, hours, FAQs, products | Database, edited in admin |
| Email text | Brevo templates |

### Rules

- No hex, RGB or named colors in components. Use tokens such as `bg-primary`.
- No font names in components.
- The server returns `{ "code", "message", "fields" }`. The client picks its text by `code`.
- Never show raw exceptions to users.
- Read environment variables only in the config files.

```tsx
// Avoid
<p className="text-[#e11d48]">Something went wrong</p>

// Use
<p className="text-destructive">{errorMessages[code] ?? errorMessages.UNKNOWN}</p>
```

**Fine to write directly:** Tailwind layout classes, HTTP status constants, values like `0` and `1`, and test data. Don't create constants that add no meaning.

## Folders

```
goplay/
├── client/    Next.js
├── server/    FastAPI
├── docker/    local Dockerfiles
├── docs/      PRD and architecture
└── docker-compose.yml
```

## Run locally

1. Copy `.env.example` to `.env` and fill in a development database.
2. Client: `docker compose up --build`
3. Client and server: `docker compose --profile api up --build`

PostgreSQL is not run in Docker. Vercel Cron does not run locally; call the cron endpoints by hand.

## More detail

- `docs/architecture.md`: design, database diagrams and API list
- `docs/go-play-infra-prd.md`: requirements
- `client/AGENTS.md`, `server/AGENTS.md`: rules for coding agents

## Proxy setup

- `proxy.ts` only redirects early. It is not the security check.
- Browser reads go to `/api/proxy/...` and must be listed in `client/src/config/api.ts`.
- Changes go through Server Actions.

Packages: `pnpm add jose drizzle-orm postgres zod server-only` and `uv add fastapi "pyjwt[crypto]" pydantic-settings`.

Create the signing keys (never commit them):

```
openssl genpkey -algorithm ed25519 -out private.pem
openssl pkey -in private.pem -pubout -out public.pem
```

Put the contents of `private.pem` in `INTERNAL_JWT_PRIVATE_KEY` and `public.pem` in `INTERNAL_JWT_PUBLIC_KEY`, quoted, in `.env`.