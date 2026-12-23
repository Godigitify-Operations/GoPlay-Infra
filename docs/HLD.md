# Go Play Infra: High-Level Design Diagrams

## 1. System context

```mermaid
flowchart TB
    visitor["Visitor<br/>browses and sends enquiries"]
    customer["Customer<br/>buys and tracks orders"]
    admin["Admin<br/>manages everything"]

    goplay["Go Play Infra platform<br/>website, shop, account, admin"]

    brevo["Brevo<br/>email"]
    gateway["Payment gateway<br/>Razorpay or Cashfree (open)"]
    courier["Courier partner<br/>(open)"]
    analytics["Analytics<br/>(open)"]

    visitor --> goplay
    customer --> goplay
    admin --> goplay
    goplay --> brevo
    goplay <--> gateway
    goplay --> courier
    goplay --> analytics
```

## 2. Containers

```mermaid
flowchart TB
    browser["Browser<br/>React UI, GSAP, Lenis, 3D scenes"]

    subgraph vercel["Vercel, Mumbai region"]
        next["client/ : Next.js<br/>pages, Server Actions, sessions, API proxy"]
        api["server/ : FastAPI<br/>all business rules"]
        cron["Vercel Cron"]
    end

    subgraph data["Data services"]
        authdb[("PostgreSQL<br/>schema web_auth")]
        appdb[("PostgreSQL<br/>business schema")]
        files["File storage and CDN<br/>images, 3D models, datasheets, invoices"]
    end

    gateway["Payment gateway"]
    brevo["Brevo"]
    courier["Courier"]

    browser -->|"HTTPS and session cookie"| next
    browser -->|"public files, signed uploads"| files
    browser -->|"payment window"| gateway
    next -->|"signed token, about 1 minute"| api
    next -->|"sessions only"| authdb
    api --> appdb
    api --> files
    api --> brevo
    api <-->|"orders, refunds, webhooks"| gateway
    api --> courier
    cron -->|"shared secret"| api
```

## 3. Backend modules

```mermaid
flowchart TB
    subgraph modules["server/app/modules"]
        auth["auth<br/>accounts, OTP, customers"]
        catalogue["catalogue<br/>products, services, sports, sectors"]
        content["content<br/>pages, projects, testimonials, settings"]
        enquiries["enquiries<br/>enquiries, notes, status"]
        shop["shop<br/>cart, orders, stock, returns"]
        payments["payments<br/>payments, refunds, invoices"]
        jobs["jobs<br/>outbox and cron tasks"]
    end
    core["server/app/core<br/>config, database, security, errors"]

    shop --> catalogue
    shop --> auth
    shop --> payments
    enquiries --> catalogue
    enquiries --> jobs
    shop --> jobs
    payments --> jobs
    modules --> core
```

## 4. How requests travel

```mermaid
flowchart LR
    need{"What is needed?"}
    need -->|"Show a page"| sc["Server Component"]
    need -->|"Change something"| sa["Server Action"]
    need -->|"Live read from the browser"| rh["API proxy<br/>/api/proxy, read-only"]
    sc --> af["apiFetch<br/>adds signed token"]
    sa --> af
    rh --> af
    af --> api["FastAPI"]
```

## 5. Enquiry flow

```mermaid
flowchart LR
    a["Visitor sends form"] --> b["Next.js checks input"]
    b --> c["FastAPI saves enquiry<br/>and email jobs together"]
    c --> d["Brevo emails<br/>admin and visitor"]
    c --> e["Admin sees<br/>new enquiry"]
```

## 6. Purchase flow

```mermaid
flowchart LR
    a["Cart"] --> b["Login"]
    b --> c["Order created<br/>stock held"]
    c --> d["Customer pays<br/>in gateway window"]
    d --> e["Gateway webhook<br/>to FastAPI"]
    e --> f["Order paid<br/>stock deducted<br/>invoice number issued"]
    f --> g["Email, packing<br/>and shipping"]
    c -->|"no payment in time"| h["Order expired<br/>stock released"]
```

## 7. Admin publishes content

```mermaid
flowchart LR
    a["Admin saves"] --> b["Server Action<br/>checks admin session"]
    b --> c["FastAPI validates<br/>and saves"]
    c --> d["Next.js refreshes<br/>affected cached pages"]
    d --> e["Visitors see<br/>new content"]
```

## 8. Security layers

```mermaid
flowchart TB
    subgraph untrusted["Untrusted"]
        b["Browser"]
        w["Internet calls to the API"]
    end
    subgraph edge["Checked at entry"]
        n["Next.js<br/>cookie, session, role, input"]
        v["FastAPI entry checks<br/>token, webhook signature, cron secret"]
    end
    subgraph trusted["Trusted"]
        s["Services<br/>ownership and business rules"]
        d[("Database<br/>constraints")]
    end
    b --> n
    n --> v
    w --> v
    v --> s
    s --> d
```

## 9. Deployment

```mermaid
flowchart LR
    dev["Local<br/>Docker: client and server<br/>your own Postgres"] --> pr["Pull request<br/>lint, types, tests"]
    pr --> prev["Vercel preview<br/>preview database"]
    prev --> main["Merge to main"]
    main --> mig["Alembic migration"]
    mig --> prod["Production<br/>API first, then client"]
```