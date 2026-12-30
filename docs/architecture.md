# GoPlay Infra — Architecture

v1.2 · 23 December 2026 · Companion to the PRD

## 1. Scope

A public website, an online shop, customer accounts and an admin panel with a single **Admin** role. Site-work requirements become enquiries; only ready-to-ship items are sold online.

## 2. Tech stack

| Layer | Choice |
| --- | --- |
| Web app (public, shop, admin) | Next.js 16 (App Router), React, TypeScript |
| UI | Tailwind CSS, shadcn/ui |
| Forms and validation | React Hook Form, Zod |
| 3D and WebGL | Three.js, React Three Fiber, drei, GLSL |
| Animation and scrolling | GSAP (ScrollTrigger, SplitText), Lenis |
| Backend API | FastAPI, Pydantic v2 |
| Data access | SQLAlchemy 2 (async), asyncpg |
| Migrations | Alembic (the only migration tool) |
| Database | Supabase PostgreSQL, Mumbai |
| File storage | Supabase Storage |
| Session access from Next.js | Drizzle |
| Email | Brevo |
| Payments | Razorpay or Cashfree (to be decided) |
| Hosting | Vercel Pro, functions in Mumbai (`bom1`) |
| Jobs | Outbox table and Vercel Cron |

Redis and Celery are not used.

## 3. Architecture

**Pattern:** Backend for Frontend (BFF) in front of a modular monolith.

```mermaid
flowchart TD
  B[Browser] -->|session cookie| N[Next.js on Vercel]
  N -->|signed internal token| A[FastAPI on Vercel]
  N -->|sessions only| DB[(PostgreSQL)]
  A --> DB
  A --> S[File storage]
  A --> E[Brevo]
  A <--> P[Payment gateway]
  C[Vercel Cron] --> A
```

### Rules

1. The browser never calls FastAPI.
2. Only Next.js reads or writes cookies and sessions.
3. FastAPI owns all business logic and business data.
4. Next.js touches the database only for sessions.
5. The only outside callers of FastAPI are payment webhooks, Brevo webhooks and Cron, each with its own verification.

The one direct browser exception for data transfer is file upload to storage through a short-lived signed URL.

## 3A. High-level design

```mermaid
flowchart TB
  B["Browser<br/>Visitor, customer, admin"]
  N["Next.js on Vercel<br/>Public site with 3D, shop, admin panel<br/>Server Actions, Route Handlers, sessions"]
  A["FastAPI on Vercel<br/>Auth, catalogue, content, enquiries<br/>Shop, payments, notifications, jobs"]
  DB[("PostgreSQL<br/>Data, sessions, outbox")]
  ST["File storage<br/>Images, datasheets"]
  BR["Brevo"]
  PG["Payment gateway"]
  CR["Vercel Cron"]
  B --> N
  N -->|signed token| A
  N -->|sessions only| DB
  A --> DB
  A --> ST
  A --> BR
  A <--> PG
  CR --> A
```

- Next.js talks to PostgreSQL for sessions only.
- FastAPI sends email through Brevo, the payment gateway calls back by webhook, and Vercel Cron triggers FastAPI jobs.

| Flow | Path |
| --- | --- |
| Read a public page | Browser → Next.js cache → FastAPI on cache miss → Postgres |
| Send an enquiry | Server Action → enquiries service → enquiry and outbox rows → Brevo |
| Log in | Server Action → auth service → session row → cookie |
| Buy | Server Action → order created → gateway → webhook → order paid → outbox |
| Admin edit | Server Action → API → database → `updateTag` refreshes the page |

## 4. Folder structure

One repository, deployed as two Vercel projects.

```
goplay/
├── client/                        Next.js app
│   ├── public/
│   │   ├── models/               compressed 3D models (.glb)
│   │   ├── textures/             3D textures
│   │   └── images/               logos, posters, static images
│   └── src/
│       ├── app/                  routing only: pages and layouts stay thin
│       │   ├── (site)/           public pages, with smooth scroll and animation
│       │   ├── (shop)/           shop, cart, checkout, account
│       │   ├── (auth)/           login, register, password reset
│       │   ├── (admin)/admin/    admin panel
│       │   └── api/              Route Handlers for browser fetches
│       ├── features/             one folder per business area
│       │   └── <feature>/        enquiries, catalogue, shop, auth, content
│       │       ├── components/   UI used only by this feature
│       │       ├── actions.ts    Server Actions (changes)
│       │       ├── queries.ts    server-side reads
│       │       ├── schemas.ts    Zod validation
│       │       └── types.ts      feature types
│       ├── components/
│       │   ├── ui/               shadcn components
│       │   ├── layout/           header, footer, menus, sidebar
│       │   ├── sections/         reusable page sections
│       │   ├── motion/           GSAP reveals, pins, Lenis provider
│       │   └── three/            canvas, scenes, models, shaders, fallbacks
│       ├── server/               server-only code
│       │   ├── api/              FastAPI client and internal token
│       │   ├── session/          create, read, delete sessions
│       │   └── dal/              permission checks and data access
│       ├── lib/                  small shared helpers, GSAP registration
│       ├── hooks/                shared client hooks
│       ├── types/                types generated from OpenAPI
│       ├── styles/               global CSS and design tokens
│       └── proxy.ts              early redirects
├── server/                        FastAPI app
│   ├── app/
│   │   ├── main.py               app setup and router registration
│   │   ├── core/                 config, database, security, errors, logging
│   │   ├── modules/
│   │   │   ├── auth/             users, passwords, OTP
│   │   │   ├── catalogue/        products and services
│   │   │   ├── content/          pages, FAQs, testimonials, settings
│   │   │   ├── projects/         projects and industries
│   │   │   ├── enquiries/        quote requests and follow-up
│   │   │   ├── shop/             stock, cart, orders, returns
│   │   │   ├── payments/         gateway, webhooks, refunds
│   │   │   ├── notifications/    Brevo and outbox
│   │   │   └── media/            signed uploads and files
│   │   └── jobs/                 Cron endpoints and job runner
│   ├── alembic/                  database migrations
│   └── tests/                    unit and integration tests
├── docs/                         PRD, architecture, design files
└── .github/workflows/            CI checks
```

Each backend module holds `router.py`, `service.py`, `repository.py`, `models.py` and `schemas.py`.

**Dependency direction:** `app` → `features` → `components`, `server`, `lib`. Features don't import each other's internals.

## 5. Frontend (Next.js)

### Rendering and data

| Need | Use |
| --- | --- |
| Products, services, projects, content | Server Components with `use cache` and `cacheTag` (enable Cache Components) |
| Cart, account, admin | Server Components, rendered per request |
| Forms and changes | Server Actions |
| Search, filters, payment status polling | Route Handlers |
| Early redirect for signed-out users | `proxy.ts` (cookie presence only) |
| Refresh after an admin edit | `updateTag` in the Server Action |

### Conventions

- Server Components by default. Add `"use client"` only for interaction or 3D.
- Files in `server/` import `server-only`.
- Every Server Action is a public endpoint: validate input with Zod, check the session and role, then call the API.
- `proxy.ts` is a convenience, not the security check.
- Use `loading.tsx`, `error.tsx` and `not-found.tsx` per area.
- Use `generateMetadata`, `sitemap.ts`, `robots.ts` and structured data for search.
- Use `next/image` and `next/font`.

### 3D

- Load the canvas from a client component with `next/dynamic` and `ssr: false`.
- Keep headings and text as server-rendered HTML outside the canvas.
- Compress models (Draco or Meshopt) and textures. Proposed budget: under 2 MB for the hero.
- Show a poster image first, and keep it for slow devices or reduced-motion users.
- Pause rendering when the scene is off screen.

### Motion, scrolling and WebGL

| Need | Tool |
| --- | --- |
| Timelines and animation | GSAP with `@gsap/react` (`useGSAP` handles cleanup) |
| Scroll-driven animation and pinning | GSAP ScrollTrigger |
| Text reveals | GSAP SplitText |
| Smooth scrolling | Lenis (`lenis/react`) |
| WebGL | Three.js through React Three Fiber |
| 3D helpers | drei |
| Custom effects | GLSL shaders |
| Bloom and similar effects | `@react-three/postprocessing`, only where needed |
| Small UI transitions | CSS and Tailwind |

- Drive Lenis from GSAP's ticker and call `ScrollTrigger.update` on scroll, so there is one animation loop for scrolling.
- Pass scroll progress to 3D scenes through a ref, not React state.
- Use smooth scroll and heavy motion on public pages only, never in admin or checkout.
- Respect `prefers-reduced-motion`, and simplify pinned sections on mobile.
- Keep native scrolling inside dialogs, menus and tables (`data-lenis-prevent`).

## 6. Backend (FastAPI)

Each module follows the same layers:

```
router.py      HTTP only: input, output, permissions
service.py     business rules and transaction boundary
repository.py  database queries
models.py      SQLAlchemy tables
schemas.py     Pydantic request and response models
```

- A module uses another module through its service, never its tables.
- Routes are versioned under `/api/v1`.
- Lists are paginated.
- Errors share one shape: `{ "code": "...", "message": "...", "fields": {} }`.
- TypeScript types are generated from the OpenAPI schema.
- API docs pages are disabled in production.

## 6A. API endpoints

Proposed list. All paths start with `/api/v1` and are called by Next.js with the internal token. **Public** means no user login, **Customer** and **Admin** need that role, and webhooks and Cron use their own verification.

### Authentication

| Method | Path | Access | Purpose |
| --- | --- | --- | --- |
| POST | `/auth/register` | Public | Create account and send OTP |
| POST | `/auth/verify-email` | Public | Verify OTP |
| POST | `/auth/resend-otp` | Public | Send a new OTP |
| POST | `/auth/login` | Public | Check email and password |
| POST | `/auth/admin/verify-2fa` | Public | Admin second factor |
| POST | `/auth/forgot-password` | Public | Send reset code |
| POST | `/auth/reset-password` | Public | Set new password |

### Website

| Method | Path | Access | Purpose |
| --- | --- | --- | --- |
| GET | `/home` | Public | Home page sections |
| GET | `/pages/{slug}` | Public | About and policy pages |
| GET | `/faqs` | Public | FAQ by topic |
| GET | `/products` | Public | List and search products |
| GET | `/products/{slug}` | Public | Product page |
| GET | `/products/{slug}/items/{item}` | Public | Product item detail |
| GET | `/services` | Public | Services by group |
| GET | `/services/{slug}` | Public | Service page |
| GET | `/projects` | Public | Filter by sport, sector, city |
| GET | `/projects/{slug}` | Public | Project detail |
| GET | `/industries` | Public | Industry blocks |
| GET | `/settings/public` | Public | Contacts, hours, brands |
| POST | `/uploads/enquiry` | Public | Signed URL for attachment |
| POST | `/enquiries` | Public | Submit quote request |

### Shop and account

| Method | Path | Access | Purpose |
| --- | --- | --- | --- |
| GET | `/shop/categories` | Public | Categories |
| GET | `/shop/products` | Public | Filter, sort, paginate |
| GET | `/shop/products/{slug}` | Public | Product, variants, reviews |
| GET | `/cart` | Customer | View cart |
| POST | `/cart/items` | Customer | Add item |
| PATCH | `/cart/items/{id}` | Customer | Change quantity |
| DELETE | `/cart/items/{id}` | Customer | Remove item |
| POST | `/checkout/quote` | Customer | Totals, tax, shipping, coupon |
| POST | `/orders` | Customer | Create order and gateway order |
| GET | `/orders` | Customer | Order history |
| GET | `/orders/{id}` | Customer | Order detail and status |
| GET | `/orders/{id}/payment-status` | Customer | Check payment |
| POST | `/orders/{id}/retry-payment` | Customer | Pay again |
| POST | `/orders/{id}/cancel` | Customer | Cancel before shipping |
| POST | `/orders/{id}/returns` | Customer | Request return |
| GET | `/orders/{id}/invoice` | Customer | Download invoice |
| GET | `/me` | Customer | Profile |
| PATCH | `/me` | Customer | Update profile |
| POST | `/me/password` | Customer | Change password |
| GET | `/me/addresses` | Customer | List addresses |
| POST | `/me/addresses` | Customer | Add address |
| PATCH | `/me/addresses/{id}` | Customer | Edit address |
| DELETE | `/me/addresses/{id}` | Customer | Delete address |
| POST | `/shop/products/{id}/reviews` | Customer | Review a bought item |

### Admin

| Method | Path | Access | Purpose |
| --- | --- | --- | --- |
| GET | `/admin/dashboard` | Admin | Summary figures |
| GET | `/admin/enquiries` | Admin | Search and filter |
| GET | `/admin/enquiries/{id}` | Admin | Detail |
| PATCH | `/admin/enquiries/{id}` | Admin | Status and follow-up |
| POST | `/admin/enquiries/{id}/notes` | Admin | Add note |
| GET | `/admin/enquiries/export` | Admin | Export CSV |
| GET | `/admin/orders` | Admin | Search and filter |
| GET | `/admin/orders/{id}` | Admin | Detail |
| PATCH | `/admin/orders/{id}` | Admin | Status and tracking |
| POST | `/admin/orders/{id}/refunds` | Admin | Refund |
| PATCH | `/admin/returns/{id}` | Admin | Approve or reject |
| GET | `/admin/customers` | Admin | List |
| GET | `/admin/customers/{id}` | Admin | Profile and orders |
| PATCH | `/admin/customers/{id}` | Admin | Block or unblock |
| PATCH | `/admin/variants/{id}/stock` | Admin | Adjust stock |
| PATCH | `/admin/reviews/{id}` | Admin | Moderate |
| GET | `/admin/settings` | Admin | Read settings |
| PATCH | `/admin/settings` | Admin | Update settings |
| POST | `/admin/uploads` | Admin | Signed upload URL |
| GET | `/admin/media` | Admin | Media library |
| DELETE | `/admin/media/{id}` | Admin | Delete file |
| GET | `/admin/reports/{type}` | Admin | Enquiry and sales reports |
| GET | `/admin/audit-log` | Admin | Activity log |
| GET | `/admin/jobs` | Admin | Failed jobs |
| POST | `/admin/jobs/{id}/retry` | Admin | Retry job |

**Admin CRUD.** Each of these supports `GET /admin/{resource}`, `POST /admin/{resource}`, and `GET`, `PATCH` and `DELETE /admin/{resource}/{id}`: `categories`, `products`, `service-groups`, `services`, `projects`, `industries`, `pages`, `faqs`, `testimonials`, `certifications`, `brands`, `shop-categories`, `shop-products`, `variants`, `coupons`.

### Webhooks and Cron

| Method | Path | Access | Purpose |
| --- | --- | --- | --- |
| POST | `/webhooks/payments` | Gateway signature | Payment and refund events |
| POST | `/webhooks/brevo` | Secret token | Delivery events |
| GET | `/cron/outbox` | Cron secret | Run queued jobs |
| GET | `/cron/payments` | Cron secret | Check pending payments |
| GET | `/cron/stock-holds` | Cron secret | Release unpaid stock |
| GET | `/cron/cleanup` | Cron secret | Delete expired data |

Logout is handled by Next.js, which deletes the session row.

## 7. Authentication and sessions

### Login

Current implementation:

1. A Server Action sends the credentials to FastAPI.
2. FastAPI checks the password (Argon2id) and blocked-account status.
3. Next.js creates a session row and sets the cookie.

Not implemented yet: customer email-verification OTP, admin second-factor authentication,
password reset, and login-attempt throttling. Admin MFA is deferred for the current scope.

### Session

| Setting | Value |
| --- | --- |
| Cookie name | `__Host-session` |
| Flags | HttpOnly, Secure, SameSite=Lax, Path=/ |
| Value | Random 256-bit ID; the database stores only its hash |
| Table | `web_auth.sessions`: id hash, user id, role, expiry, last seen |
| Customer lifetime | 30 days (proposed) |
| Admin lifetime | 8 hours, 30 minutes idle (proposed) |

A new ID is issued at login. Logout deletes the row. Password reset deletes all of that user's sessions.

### Next.js to FastAPI

Each request carries a JWT signed by Next.js (EdDSA), valid for 60 seconds, with issuer, audience, user ID and role. Guest requests are signed too, without a user. FastAPI verifies the signature with the public key and then checks permissions and record ownership.

## 8. Database

Schemas: `public` for business data and `web_auth` for sessions.

| Area | Main tables |
| --- | --- |
| Accounts | users, otp_codes, addresses |
| Catalogue | categories, products, service_groups, services |
| Content | pages, industries, projects, testimonials, certifications, brands, faqs, media |
| Enquiries | enquiries, enquiry_notes |
| Shop | shop_products, variants, carts, cart_items, orders, order_items, returns, reviews, coupons |
| Payments | payments, refunds, webhook_events |
| System | outbox, audit_log, settings |

- Use UUID keys and UTC timestamps.
- Store money as integer paise.
- Copy price, tax and address onto the order, so later edits don't change history.
- Change stock with row locks, so the last item can't be sold twice.
- Connect through Supabase's transaction pooler. Disable prepared statement caching (`statement_cache_size=0` in asyncpg, `prepare: false` in the Drizzle driver) and use `NullPool` in SQLAlchemy.
- Turn off Supabase's public Data API. Give the Next.js database user access to `web_auth` only.

## 8A. ER diagrams

Proposed schema, split by area. Every table also has `id uuid`, `created_at` and `updated_at` unless shown otherwise. Money is in paise.

### Accounts and enquiries

```mermaid
erDiagram
  users ||--o{ sessions : has
  users ||--o{ otp_codes : receives
  users ||--o{ addresses : saves
  users ||--o{ enquiries : submits
  enquiries ||--o{ enquiry_notes : has
  enquiries ||--o{ enquiry_files : has
  users {
    uuid id PK
    string email UK
    string password_hash
    string name
    string phone
    string role "customer or admin"
    boolean email_verified
    boolean is_blocked
    string totp_secret "admin, encrypted"
  }
  sessions {
    string id_hash PK "web_auth schema"
    uuid user_id FK
    string role
    datetime expires_at
    datetime last_seen_at
  }
  otp_codes {
    uuid user_id FK
    string code_hash
    string purpose
    int attempts
    datetime expires_at
  }
  addresses {
    uuid user_id FK
    string line1
    string city
    string state
    string pincode
  }
  enquiries {
    string enquiry_no UK
    uuid user_id FK "optional"
    uuid product_id FK "optional"
    uuid service_id FK "optional"
    string name
    string phone
    string email
    string location
    string sport
    json site_details "setting, size, ground, surface, extras"
    string budget
    string timeline
    string status
    date follow_up_on
  }
  enquiry_notes {
    uuid enquiry_id FK
    text note
  }
  enquiry_files {
    uuid enquiry_id FK
    uuid media_id FK
  }
```

### Catalogue and content

```mermaid
erDiagram
  categories ||--o{ categories : subcategories
  categories ||--o{ products : groups
  service_groups ||--o{ services : groups
  products }o--o{ services : uses
  projects }o--o{ products : used
  projects }o--o{ services : used
  industries ||--o{ projects : classifies
  industries }o--o{ services : suggests
  categories {
    uuid parent_id FK "nullable, for sub-categories like Cricket"
    string name
    string slug UK
  }
  products {
    uuid category_id FK
    string name
    string slug UK
    string summary
    json specifications
    json faqs
    uuid datasheet_id FK
    boolean is_featured
    boolean is_published
    int sort_order
  }
  service_groups {
    string name
  }
  services {
    uuid group_id FK
    string name
    string slug UK
    json content
    boolean is_published
  }
  projects {
    uuid industry_id FK
    string title
    string slug UK
    string city
    string sport
    int area_sqft
    int duration_days
    text brief
    boolean is_published
  }
  industries {
    string name
    string slug UK
    text needs
  }
```

Other content tables: `pages`, `faqs`, `testimonials`, `certifications`, `brands` and `settings`. Files are in `media`, linked to records through `media_links (media_id, owner_type, owner_id, sort_order)`. Many-to-many relations use join tables such as `product_services` and `project_products`.

### Shop and payments

```mermaid
erDiagram
  shop_categories ||--o{ shop_products : groups
  shop_products ||--|{ variants : has
  users ||--o| carts : owns
  carts ||--o{ cart_items : has
  variants ||--o{ cart_items : added
  users ||--o{ orders : places
  orders ||--|{ order_items : has
  variants ||--o{ order_items : sold
  orders ||--o{ payments : paid_by
  payments ||--o{ refunds : refunded_by
  orders ||--o{ returns : has
  orders ||--o| invoices : billed_by
  shop_products ||--o{ reviews : receives
  users ||--o{ reviews : writes
  coupons ||--o{ orders : applied_to
  shop_categories {
    string name
    string slug UK
  }
  shop_products {
    uuid category_id FK
    string name
    string slug UK
    int tax_rate_bps
    boolean is_published
  }
  variants {
    uuid shop_product_id FK
    string sku UK
    string size
    int price
    int stock
    int reserved
  }
  carts {
    uuid user_id FK, UK
  }
  cart_items {
    uuid cart_id FK
    uuid variant_id FK
    int quantity
  }
  orders {
    string order_no UK
    uuid user_id FK
    uuid coupon_id FK "optional"
    json address_snapshot
    int subtotal
    int discount
    int tax
    int shipping
    int total
    string status
    string tracking_no
    datetime hold_expires_at
  }
  order_items {
    uuid order_id FK
    uuid variant_id FK
    string name_snapshot
    int unit_price
    int tax
    int quantity
  }
  payments {
    uuid order_id FK
    string gateway_order_id UK
    string gateway_payment_id
    int amount
    string status
  }
  refunds {
    uuid payment_id FK
    int amount
    string status
  }
  returns {
    uuid order_id FK
    text reason
    string status
  }
  invoices {
    uuid order_id FK, UK
    string invoice_no UK
    uuid media_id FK
  }
  reviews {
    uuid user_id FK
    uuid shop_product_id FK
    int rating
    text body
    string status
  }
  coupons {
    string code UK
    string type
    int value
    datetime expires_at
  }
```

### System tables

| Table | Main columns |
| --- | --- |
| `outbox` | type, payload, status, attempts, run_after, last_error |
| `webhook_events` | provider, event_id (unique), payload, processed_at |
| `audit_log` | user_id, action, entity, entity_id, changes |
| `auth_attempts` | key, action, count, window_start |

**Indexes:** all foreign keys and slugs, `enquiries(status, created_at)`, `orders(user_id, created_at)`, `outbox(status, run_after)` and `sessions(expires_at)`.

## 9. Background jobs

### Outbox

The business change and its job row are saved in one transaction. The API tries the job right after saving; Cron retries failures.

`outbox(id, type, payload, status, attempts, run_after, last_error, created_at)`

- Claim rows with `FOR UPDATE SKIP LOCKED` and mark them as processing.
- Requeue rows stuck in processing.
- Retry with increasing delays, and stop after five attempts.
- Show failed jobs in admin with a retry button.
- Make every job safe to run twice.

### Schedule (proposed)

| Job | Frequency |
| --- | --- |
| Run outbox | Every minute |
| Check pending payments | Every 5 minutes |
| Release unpaid stock holds | Every 5 minutes |
| Delete expired sessions and OTPs | Daily |

Cron endpoints require the `CRON_SECRET` bearer token.

## 10. Email (Brevo)

- Only FastAPI calls Brevo. Templates live in Brevo; the key is an environment variable.
- OTP and password reset are sent during the request.
- Enquiry, order, shipping and refund emails go through the outbox.
- Brevo webhooks record bounces and delivery failures.
- Set up SPF, DKIM and DMARC before launch.
- The free plan's daily limit is 300 emails; upgrade before volume reaches it.

## 11. Payments

1. FastAPI calculates the total from database prices and creates the order.
2. It creates the gateway order, and the browser opens the gateway checkout.
3. The gateway sends a webhook to FastAPI.
4. FastAPI verifies the signature, amount and currency, and ignores repeated events.
5. The order becomes paid and the confirmation email is queued.

| Result | Customer sees |
| --- | --- |
| Paid | Order confirmation |
| Failed | Checkout again |
| Pending | Status page with retry |

An order is never marked paid from the browser's response alone. Card data is never stored.

## 12. Files

- Admin requests a signed upload URL, then uploads directly to storage.
- Check file type and size, and use random file names.
- Public images are served through the CDN. Enquiry attachments and invoices stay private.
- Quote form attachments follow the same signed URL flow.

## 13. Security

- Server Actions check the request origin; state-changing Route Handlers must do the same.
- Rate limit login, OTP and enquiry forms with Vercel Firewall, plus attempt counters in the database.
- OTPs expire in 10 minutes, are stored hashed and allow five attempts.
- Set a Content Security Policy and other security headers.
- Keep secrets in Vercel environment variables, separate for each environment.
- Record admin changes in the audit log.
- Publish a privacy notice and collect consent, in line with India's DPDP Act. Name the email provider and where data is processed.

## 14. Environments and delivery

| Environment | Use |
| --- | --- |
| Local | Development with a local PostgreSQL |
| Preview | Each pull request, with a separate test database and test keys |
| Production | Live site |

- CI runs linting, type checks, tests and a build.
- Run Alembic migrations as a release step before deploying, never at function startup.
- Keep migrations backward compatible with the running version.
- Previews must never use production data or live payment keys.

## 15. Testing and monitoring

| Area | Tool |
| --- | --- |
| API | pytest against real PostgreSQL |
| Web units | Vitest |
| Main journeys (enquiry, login, checkout, admin) | Playwright |
| Errors | Sentry (proposed) |
| Logs | Structured logs with a request ID passed from Next.js to FastAPI |

Enable daily database backups and test a restore before launch.

## 16. Environment variables

| App | Variables |
| --- | --- |
| Web | `API_URL`, `INTERNAL_JWT_PRIVATE_KEY`, `SESSION_DATABASE_URL`, `NEXT_PUBLIC_SITE_URL` |
| API | `DATABASE_URL`, `INTERNAL_JWT_PUBLIC_KEY`, `BREVO_API_KEY`, `CRON_SECRET`, storage keys, payment keys and webhook secret |

## 17. Open decisions

- Payment gateway and courier partner
- Domain and sender email address
- Admin second factor: authenticator app (recommended) or email OTP
- Session lifetimes and performance budgets

## 18. Proxy layer

| Part | File | Job |
| --- | --- | --- |
| Request proxy | `client/src/proxy.ts` | Redirects signed-out users early |
| API proxy | `client/src/app/api/proxy/[...path]/route.ts` | Browser GET requests, allow-listed paths only |
| API client | `client/src/server/api.ts` | Signs the internal token and calls FastAPI |
| Sessions | `client/src/server/session.ts` | Create, read and delete sessions |
| Verification | `server/app/core/security.py` | Checks the token and role |

The API proxy is read-only. Changes use Server Actions. It replaces separate Route Handlers for search, filters and payment status. Add a path to `proxyAllowList` to expose it; admin endpoints are never listed.