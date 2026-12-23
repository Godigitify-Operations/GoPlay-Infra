# Go Play Infra: Low-Level Design Diagrams

## 1. Backend layers

```mermaid
flowchart LR
    r["Router<br/>HTTP, caller check"] --> s["Service<br/>rules, transaction"]
    s --> repo["Repository<br/>queries"]
    s --> p["Integration interface"]
    repo --> db[("PostgreSQL")]
    p --> ext["Gateway, Brevo,<br/>storage, courier"]
```

## 2. Core classes

```mermaid
classDiagram
    class OrderService {
        +place_order(customer_id, data) Order
        +mark_paid(order_id, payment_id)
        +expire_order(order_id)
        +cancel_order(order_id, reason)
    }
    class StockService {
        +hold(items) bool
        +release(items)
        +deduct_held(items)
        +deduct_available(items) bool
    }
    class PaymentService {
        +start(order_id) CheckoutData
        +handle_webhook(body, signature)
        +reconcile(payment_id)
        +request_refund(payment_id, amount)
    }
    class InvoiceService {
        +issue(order_id) Invoice
    }
    class OutboxService {
        +add(type, payload) UUID
        +claim(limit) List
        +run(job)
    }
    class PaymentGateway {
        <<interface>>
        +create_order(amount, reference) GatewayOrder
        +verify_signature(body, signature) bool
        +fetch_status(gateway_order_id) GatewayStatus
        +refund(payment_ref, amount, key) GatewayRefund
    }
    class EmailSender {
        <<interface>>
        +send(template, recipient, params, key)
    }
    class FileStorage {
        <<interface>>
        +signed_upload(key, type, size) Url
        +signed_download(key) Url
    }
    class BrevoEmailSender
    class ChosenGatewayAdapter

    OrderService --> StockService
    OrderService --> InvoiceService
    OrderService --> PaymentService
    OrderService --> OutboxService
    PaymentService --> PaymentGateway
    PaymentService --> OutboxService
    OutboxService --> EmailSender
    InvoiceService --> FileStorage
    PaymentGateway <|.. ChosenGatewayAdapter
    EmailSender <|.. BrevoEmailSender
```

## 3. Read-only proxy

```mermaid
sequenceDiagram
    participant B as Browser
    participant P as Next.js /api/proxy
    participant S as Session store
    participant A as FastAPI
    B->>P: GET with cookie
    P->>P: Is the path on the allowed list?
    alt Not allowed
        P-->>B: 404
    else Allowed
        P->>S: Look up session by hashed ID
        S-->>P: User and role, or none
        P->>A: GET with signed token
        A-->>P: Data or error code
        P-->>B: Same status, safe headers only
    end
```

## 4. Register

```mermaid
sequenceDiagram
    actor U as Visitor
    participant N as Next.js action
    participant A as FastAPI auth
    participant D as PostgreSQL
    participant E as Brevo
    U->>N: Name, email, password
    N->>A: POST /auth/register
    A->>D: Check rate limit
    A->>D: Save unverified user and hashed OTP, commit
    A->>E: Send OTP now
    alt Email failed
        A-->>N: EMAIL_SEND_FAILED
        N-->>U: Error with resend option
    else Email sent
        A-->>N: Challenge ID
        N-->>U: Ask for OTP
        U->>N: OTP
        N->>A: POST /auth/verify-otp
        A->>D: Check OTP, mark used, activate user
        A-->>N: User ID and role
        N->>D: Create session
        N-->>U: Set cookie, open account
    end
```

## 5. Customer login

```mermaid
sequenceDiagram
    actor U as Customer
    participant N as Next.js action
    participant A as FastAPI auth
    participant D as PostgreSQL
    U->>N: Email and password
    N->>A: POST /auth/login
    A->>D: Check rate limit, load user
    A->>A: Verify password hash
    alt Wrong details
        A-->>N: INVALID_CREDENTIALS
        N-->>U: Same message for any mistake
    else Correct
        A-->>N: User ID and role
        N->>D: Delete old session, create new one
        N->>A: Merge guest cart
        N-->>U: Set cookie and redirect
    end
```

## 6. Admin login

```mermaid
sequenceDiagram
    actor M as Admin
    participant N as Next.js action
    participant A as FastAPI auth
    participant D as PostgreSQL
    M->>N: Email and password
    N->>A: POST /auth/admin/login
    A->>A: Verify password and role
    A->>D: Save challenge, valid 5 minutes
    A-->>N: Challenge ID, no session yet
    N-->>M: Ask for second factor
    M->>N: Code
    N->>A: POST /auth/admin/verify
    A->>D: Check challenge, attempts and code
    A->>D: Mark challenge used, write audit log
    A-->>N: User ID and admin role
    N->>D: Create 8-hour session
    N-->>M: Set cookie, open admin
```

## 7. Logout and password reset

```mermaid
sequenceDiagram
    actor U as User
    participant N as Next.js action
    participant A as FastAPI auth
    participant D as PostgreSQL
    Note over U,D: Logout
    U->>N: Log out
    N->>D: Delete session row
    N-->>U: Clear cookie
    Note over U,D: Password reset
    U->>N: Email
    N->>A: POST /auth/password/forgot
    A->>D: Save hashed OTP if account exists
    A-->>N: Same reply either way
    U->>N: OTP and new password
    N->>A: POST /auth/password/reset
    A->>D: Verify OTP, save new hash
    A-->>N: User ID
    N->>D: Delete all sessions of this user
    N-->>U: Ask to log in again
```

## 8. Enquiry flow

```mermaid
sequenceDiagram
    actor V as Visitor
    participant N as Next.js action
    participant A as FastAPI enquiries
    participant D as PostgreSQL
    participant E as Brevo
    V->>N: Submit form
    N->>N: Validate, check spam trap
    N->>A: POST /enquiries
    A->>D: Check rate limit
    A->>D: Save enquiry and 2 email jobs, commit
    A->>E: Try both emails, short timeout
    alt Sent
        A->>D: Mark jobs sent
    else Failed
        A->>D: Schedule retry
    end
    A-->>N: Enquiry reference
    N-->>V: Thank-you page with reference
```

## 9. Enquiry states

```mermaid
stateDiagram-v2
    [*] --> new
    new --> contacted
    contacted --> quoted
    contacted --> lost
    quoted --> won
    quoted --> lost
    lost --> contacted: reopened
    new --> spam
    won --> [*]
    spam --> [*]
```

## 10. Checkout and payment

```mermaid
sequenceDiagram
    actor C as Customer
    participant N as Next.js
    participant A as FastAPI
    participant D as PostgreSQL
    participant G as Gateway
    C->>N: Place order with checkout key
    N->>A: POST /orders
    A->>D: Price cart, hold stock, save order, commit
    A->>G: Create gateway order
    A->>D: Save gateway order ID
    A-->>N: Data for payment window
    N-->>C: Open gateway window
    C->>G: Pay
    G-->>C: Return to payment status page
    loop Until settled or time limit
        C->>N: GET /api/proxy payment status
        N->>A: Read status
        A-->>C: pending, paid or failed
    end
    G->>A: Webhook
    A->>A: Verify signature on raw body
    A->>D: Save event ID, stop if already seen
    A->>D: Mark paid, deduct stock, issue invoice number, add email job
    A-->>G: 200
```

## 11. Handling a payment result

```mermaid
flowchart TB
    start["Verified payment result"] --> seen{"Event already<br/>processed?"}
    seen -->|yes| ok["Return 200, do nothing"]
    seen -->|no| amt{"Amount and currency<br/>match the order?"}
    amt -->|no| flag["Flag for admin review"]
    amt -->|yes| state{"Order status?"}
    state -->|pending payment| pay["Mark paid, deduct held stock,<br/>invoice, email"]
    state -->|already paid| same{"Same payment?"}
    same -->|yes| ok
    same -->|no| refund["Refund the extra payment"]
    state -->|expired| avail{"Stock still<br/>available?"}
    avail -->|yes| late["Deduct stock,<br/>mark paid, invoice, email"]
    avail -->|no| refund
    state -->|cancelled| refund
```

## 12. Order states

```mermaid
stateDiagram-v2
    [*] --> pending_payment
    pending_payment --> paid: payment confirmed
    pending_payment --> expired: hold time over
    pending_payment --> cancelled: customer cancels
    expired --> paid: late payment, stock available
    paid --> processing: admin accepts
    paid --> cancelled: refund started
    processing --> shipped: tracking added
    processing --> cancelled: refund started
    shipped --> delivered
    delivered --> [*]
    cancelled --> [*]
    expired --> [*]
```

## 13. Payment and refund states

```mermaid
stateDiagram-v2
    state "Payment" as P {
        [*] --> created
        created --> captured
        created --> failed
        captured --> partly_refunded
        partly_refunded --> refunded
        captured --> refunded
    }
    state "Refund" as R {
        [*] --> requested
        requested --> processing
        processing --> completed
        processing --> refund_failed
        refund_failed --> processing: retry
    }
```

## 14. Returns

```mermaid
stateDiagram-v2
    [*] --> requested
    requested --> approved
    requested --> rejected
    approved --> received: goods checked
    received --> refunded
    received --> rejected: goods not acceptable
    refunded --> [*]
    rejected --> [*]
```

## 15. Outbox job states

```mermaid
stateDiagram-v2
    [*] --> pending
    pending --> processing: claimed
    processing --> sent: success
    processing --> pending: failed, attempts left
    processing --> failed: 5 attempts used
    processing --> processing: claim expired, taken again
    failed --> pending: admin retries
    sent --> [*]
```

## 16. Admin save and refresh

```mermaid
sequenceDiagram
    actor M as Admin
    participant N as Next.js action
    participant A as FastAPI
    participant D as PostgreSQL
    M->>N: Save changes with version number
    N->>N: Check admin session, validate
    N->>A: PATCH /admin/products/id
    A->>D: Update if version matches, add audit log
    alt Someone saved first
        A-->>N: VERSION_CONFLICT
        N-->>M: Ask to reload
    else Saved
        A-->>N: Updated product
        N->>N: Refresh cache tags
        N-->>M: Saved
    end
```

## 17. File upload

```mermaid
sequenceDiagram
    actor M as Admin
    participant N as Next.js action
    participant A as FastAPI
    participant S as File storage
    M->>N: File name, type, size
    N->>A: POST /admin/uploads
    A->>A: Check type and size, make a new file name
    A-->>N: Signed upload link
    N-->>M: Link, valid 5 minutes
    M->>S: Upload file directly
    M->>N: Upload finished
    N->>A: POST /admin/uploads/id/complete
    A->>S: Check the real type and size
    alt Valid
        A-->>N: File ready to use
    else Not valid
        A->>S: Delete file
        A-->>N: UPLOAD_INVALID
    end
```

## 18. Accounts, sessions and enquiries

```mermaid
erDiagram
    USERS ||--o{ ADDRESSES : has
    USERS ||--o{ OTP_CHALLENGES : requests
    USERS ||--o{ SESSIONS : has
    USERS ||--o{ AUDIT_LOGS : performs
    USERS |o--o{ ENQUIRIES : sends
    ENQUIRIES ||--o{ ENQUIRY_EVENTS : has
    USERS {
        uuid id PK
        text email UK
        text password_hash
        text role
        text status
        timestamptz email_verified_at
    }
    SESSIONS {
        text id_hash PK
        uuid user_id
        text role
        timestamptz expires_at
    }
    OTP_CHALLENGES {
        uuid id PK
        uuid user_id FK
        text purpose
        text code_hash
        int attempts
        timestamptz expires_at
        timestamptz used_at
    }
    ADDRESSES {
        uuid id PK
        uuid user_id FK
        text line1
        text city
        text state
        text pincode
        text gstin
    }
    ENQUIRIES {
        uuid id PK
        text reference UK
        uuid user_id FK
        text name
        text phone
        text email
        text sector
        text sport
        numeric area_sqft
        text city
        text message
        text status
    }
    ENQUIRY_EVENTS {
        uuid id PK
        uuid enquiry_id FK
        uuid admin_id FK
        text type
        text note
    }
    AUDIT_LOGS {
        uuid id PK
        uuid admin_id FK
        text action
        text entity
        uuid entity_id
        jsonb changes
    }
```

## 19. Catalogue and content

```mermaid
erDiagram
    CATEGORIES ||--o{ PRODUCTS : groups
    PRODUCTS ||--|{ PRODUCT_VARIANTS : has
    PRODUCT_VARIANTS ||--|| STOCK : has
    PRODUCT_VARIANTS ||--o{ STOCK_MOVEMENTS : records
    SPORTS ||--o{ PLANNER_RULES : has
    SPORTS ||--o{ PROJECT_SPORTS : tagged
    PROJECTS ||--o{ PROJECT_SPORTS : tagged
    SECTORS ||--o{ PROJECTS : groups
    PROJECTS ||--o{ PROJECT_MEDIA : shows
    MEDIA ||--o{ PROJECT_MEDIA : used_in
    PRODUCTS {
        uuid id PK
        text slug UK
        text name
        uuid category_id FK
        text hsn_code
        int gst_rate_bp
        text status
        int version
    }
    PRODUCT_VARIANTS {
        uuid id PK
        uuid product_id FK
        text sku UK
        int price_paise
        int weight_g
    }
    STOCK {
        uuid variant_id PK
        int on_hand
        int reserved
    }
    STOCK_MOVEMENTS {
        uuid id PK
        uuid variant_id FK
        text reason
        int quantity
        uuid order_id FK
    }
    SPORTS {
        uuid id PK
        text slug UK
        text name
        text status
    }
    SECTORS {
        uuid id PK
        text slug UK
        text name
    }
    PLANNER_RULES {
        uuid id PK
        uuid sport_id FK
        numeric min_length_m
        numeric min_width_m
    }
    PROJECTS {
        uuid id PK
        text slug UK
        uuid sector_id FK
        text title
        text city
        numeric area_sqft
        int completion_days
        text status
    }
    MEDIA {
        uuid id PK
        text storage_key UK
        text mime_type
        text alt_text
        text status
    }
```

## 20. Shop and payments

```mermaid
erDiagram
    CARTS ||--o{ CART_ITEMS : contains
    USERS ||--o{ ORDERS : places
    ORDERS ||--|{ ORDER_ITEMS : contains
    ORDERS ||--o{ ORDER_EVENTS : records
    ORDERS ||--o{ PAYMENTS : paid_by
    PAYMENTS ||--o{ REFUNDS : has
    ORDERS ||--o| INVOICES : has
    ORDERS ||--o{ SHIPMENTS : has
    ORDERS ||--o{ RETURNS : has
    RETURNS ||--|{ RETURN_ITEMS : contains
    ORDER_ITEMS ||--o{ RETURN_ITEMS : returned_as
    ORDERS {
        uuid id PK
        text number UK
        uuid user_id FK
        uuid checkout_key UK
        text status
        int subtotal_paise
        int tax_paise
        int shipping_paise
        int total_paise
        jsonb address_copy
        timestamptz hold_expires_at
    }
    ORDER_ITEMS {
        uuid id PK
        uuid order_id FK
        uuid variant_id FK
        text name_copy
        int unit_price_paise
        int gst_rate_bp
        int quantity
    }
    PAYMENTS {
        uuid id PK
        uuid order_id FK
        text provider
        text gateway_order_id UK
        text gateway_payment_id UK
        int amount_paise
        text status
    }
    PAYMENT_EVENTS {
        uuid id PK
        text provider
        text event_id UK
        text type
        jsonb payload
    }
    REFUNDS {
        uuid id PK
        uuid payment_id FK
        int amount_paise
        text status
        text gateway_refund_id UK
    }
    INVOICES {
        uuid id PK
        uuid order_id FK
        text number UK
        jsonb details_copy
        text storage_key
    }
    SHIPMENTS {
        uuid id PK
        uuid order_id FK
        text courier
        text tracking_number
        text status
    }
    RETURNS {
        uuid id PK
        uuid order_id FK
        text reason
        text status
    }
    CARTS {
        uuid id PK
        uuid user_id FK
        text guest_id_hash UK
    }
```

## 21. 3D loading

```mermaid
flowchart TB
    a["Server sends text and still image"] --> b{"Reduced motion,<br/>data saver or no WebGL?"}
    b -->|yes| c["Keep still image"]
    b -->|no| d{"Device strong enough?"}
    d -->|no| c
    d -->|yes| e["Load 3D after page is idle<br/>and section is near view"]
    e --> f{"Loaded without error?"}
    f -->|no| c
    f -->|yes| g["Fade in 3D scene"]
    g --> h["Pause when off screen"]
```

## 22. Build order

```mermaid
flowchart LR
    a["1. Config, errors,<br/>migrations"] --> b["2. Login, logout,<br/>sessions"]
    b --> c["3. Admin, uploads,<br/>catalogue, content"]
    c --> d["4. Public pages<br/>and enquiries"]
    d --> e["5. Cart, orders,<br/>stock"]
    e --> f["6. Payments, invoices,<br/>returns"]
    f --> g["7. 3D polish, tests,<br/>launch"]
```