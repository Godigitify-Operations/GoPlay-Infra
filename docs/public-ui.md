# Public UI: Folder Structure

v0.1 · 24 December 2026 · Draft

Where every public page, section and shared part lives in `client/src`. Covers the website, shop, login and customer account. The admin panel is out of scope: another developer builds it separately, and public work must not change it.

**Based on:** information architecture (22 December 2026), the approved header and menu design, `PRD.md` and `architecture.md`. The older sitemap v4 (17 December) has products and services the other way round and is not used.

**Fixed points**

- **Categories** group the 26 sports and play needs (e.g. *Sports → Cricket*, *Play and spaces → Swings*).
- **Products** are the actual physical, quote-only items inside a category (e.g. *Cricket turf*, *Practice net cage*), holding specs, FAQs, and PDF datasheets.
- **Services** are what we install and deliver on-site (e.g. *Artificial turf*, *PU and acrylic flooring*, *Court systems*).
- Only Shop items can be bought online; catalogue products are quote only.
- Counts come from data, never hardcoded.

## 1. Overview

```
client/src/
├── app/          routes only: fetch data, place sections in order
├── features/     business UI, one folder per area
├── components/   shared UI that knows nothing about the business
├── server/       server-only: API client, sessions
├── config/       routes, navigation, limits, motion settings
├── content/en/   labels and fixed text
├── hooks/        shared client hooks
├── lib/          small helpers
└── types/        generated from the API, never edited by hand
```

**Import direction:** `app` → `features` → `components`, `server` → `lib`, `config`, `content`.

A feature never imports another feature. When a page needs parts from several features, the page puts them together. For example, the Cricket page takes projects from `features/projects` and the form from `features/enquiries`.

## 2. Routes

```
app/
├── layout.tsx                          html, body, fonts, toaster (exists)
├── not-found.tsx                       404 for unknown URLs
├── sitemap.ts
├── robots.ts
│
├── (public)/
│   ├── layout.tsx                      header, footer, mobile action bar, public theme
│   ├── error.tsx
│   │
│   ├── (site)/
│   │   ├── layout.tsx                  smooth scroll and motion
│   │   ├── page.tsx                    /
│   │   ├── about/page.tsx              /about
│   │   ├── faq/page.tsx                /faq
│   │   ├── (policies)/
│   │   │   ├── layout.tsx              shared text layout
│   │   │   ├── privacy/page.tsx        /privacy
│   │   │   ├── terms/page.tsx          /terms
│   │   │   └── shipping-returns/page.tsx   /shipping-returns
│   │   ├── products/
│   │   │   ├── page.tsx                /products
│   │   │   └── [slug]/
│   │   │       ├── page.tsx            /products/cricket
│   │   │       └── [item]/page.tsx     /products/cricket/...
│   │   ├── services/
│   │   │   ├── page.tsx                /services
│   │   │   └── [slug]/page.tsx         /services/artificial-turf
│   │   ├── projects/
│   │   │   ├── page.tsx                /projects
│   │   │   └── [slug]/page.tsx         /projects/...
│   │   ├── industries/page.tsx         /industries (one page, five sections)
│   │   ├── contact/page.tsx            /contact
│   │   ├── quote/
│   │   │   ├── page.tsx                /quote
│   │   │   └── sent/page.tsx           /quote/sent, shows the enquiry number
│   │   └── search/page.tsx             /search
│   │
│   ├── (shop)/
│   │   ├── layout.tsx                  no smooth scroll or heavy motion
│   │   ├── shop/
│   │   │   ├── page.tsx                /shop
│   │   │   └── [category]/
│   │   │       ├── page.tsx            /shop/t-shirts
│   │   │       └── [item]/page.tsx     /shop/t-shirts/...
│   │   ├── cart/page.tsx               /cart                       login
│   │   ├── checkout/page.tsx           /checkout                   login
│   │   ├── order/[id]/page.tsx         /order/...                  login
│   │   └── account/
│   │       ├── layout.tsx              account menu, session check login
│   │       ├── page.tsx                /account, my orders         login
│   │       ├── orders/[id]/
│   │       │   ├── page.tsx            detail and invoice          login
│   │       │   └── return/page.tsx     return request              login
│   │       ├── addresses/page.tsx      /account/addresses          login
│   │       └── profile/page.tsx        /account/profile            login
│   │
│   └── (auth)/
│       ├── layout.tsx                  narrow centred layout
│       ├── login/page.tsx              /login
│       ├── register/page.tsx           /register
│       ├── verify-email/page.tsx       /verify-email
│       ├── forgot-password/page.tsx    /forgot-password
│       └── reset-password/page.tsx     /reset-password
│
├── (admin)/...                         admin panel, do not touch
└── api/proxy/[...path]/route.ts        read-only proxy: search, filters, payment status
```

- Folders in brackets, such as `(site)`, don't appear in the URL.
- `/order/[id]` shows all payment results: paid, pending with retry, and failed. After that, the order lives at `/account/orders/[id]`.
- Pages marked **login** check the session on the server. `proxy.ts` only redirects early.
- Add `loading.tsx` next to pages that load data per request, and call `notFound()` for unknown slugs.
- **Track order** in the top bar opens `/account`. **Bulk and team orders** opens the bulk section on `/shop`.

## 3. Shared components

```
components/
├── ui/                         shadcn components (exists)
│
├── layout/
│   ├── top-bar.tsx             phone, email, site visit, bulk orders, track order, login
│   ├── site-header.tsx         logo, links, search, cart, Get a quote
│   ├── mega-menu/
│   │   ├── mega-menu.tsx       open and close, keyboard          client
│   │   ├── menu-tabs.tsx       Products and Services tabs
│   │   ├── menu-groups.tsx     grouped links, "Explore all"
│   │   ├── menu-help-card.tsx  "Not sure what you need?"
│   │   └── menu-promo-card.tsx photo card on the right
│   ├── mobile-nav.tsx          full-screen menu                  client
│   ├── mobile-action-bar.tsx   Call, WhatsApp, Get a quote
│   ├── cart-button.tsx         count for logged-in customers only
│   ├── search-button.tsx       opens search, "/" shortcut        client
│   ├── site-footer.tsx         services, products, brands, policies, contact
│   ├── logo.tsx
│   ├── container.tsx           page width and side padding
│   └── breadcrumbs.tsx
│
├── sections/                   reused page sections, data by props
│   ├── page-hero.tsx           photo, navy shade, small heading, title, buttons
│   ├── section-header.tsx      small heading, title, text, link
│   ├── group-tabs.tsx          tabs for product and service groups client
│   ├── link-card-grid.tsx      photo cards for products, services, categories
│   ├── process-steps.tsx       "How we work"
│   ├── option-cards.tsx        options, grades, add-ons
│   ├── compare-table.tsx
│   ├── spec-table.tsx          specifications and datasheet link
│   ├── photo-gallery.tsx                                         client
│   ├── faq-list.tsx
│   ├── certification-list.tsx
│   ├── rich-text.tsx           overview, brief, guides, policies
│   ├── cta-band.tsx
│   ├── pagination.tsx
│   └── empty-state.tsx
│
├── motion/                     public site only
│   ├── smooth-scroll.tsx       Lenis on the GSAP ticker          client
│   ├── reveal.tsx                                                client
│   └── split-heading.tsx                                         client
│
└── three/                      Home hero only
    ├── hero-canvas.tsx         loaded with ssr: false            client
    ├── hero-scene.tsx                                            client
    └── hero-fallback.tsx       still image
```

Header and footer get their data as props. `(public)/layout.tsx` fetches the menu, contact details and brands, then passes them down.

**client** marks files that need `"use client"`. Everything else starts as a Server Component.

## 4. Features

Each feature uses the same files, and only the ones it needs:

```
features/<name>/
├── components/     UI for this feature only
├── queries.ts      server reads
├── actions.ts      Server Actions (changes)
├── schemas.ts      Zod validation
└── types.ts        feature types
```

```
features/
├── home/components/
│   ├── home-hero.tsx
│   ├── trust-strip.tsx
│   ├── sports-showcase.tsx
│   ├── more-services.tsx
│   └── why-goplay.tsx
│
├── content/                    about, brands, FAQ, policies, contact details
│   └── components/
│       ├── company-story.tsx
│       ├── brand-list.tsx
│       ├── business-pillars.tsx
│       ├── reach-section.tsx
│       ├── contact-details.tsx
│       ├── brand-contacts.tsx
│       └── working-hours.tsx
│
├── catalogue/                  products and services
│   └── components/
│       ├── products/
│       │   ├── product-search.tsx                                client
│       │   ├── product-grid.tsx
│       │   ├── need-it-installed.tsx
│       │   ├── what-we-build.tsx
│       │   ├── item-summary.tsx
│       │   ├── key-features.tsx
│       │   └── where-to-use.tsx
│       └── services/
│           ├── service-grid.tsx
│           ├── where-we-build.tsx
│           └── applications.tsx
│
├── projects/components/
│   ├── project-card.tsx
│   ├── project-strip.tsx       a few projects on other pages
│   ├── project-filters.tsx                                       client
│   ├── project-grid.tsx
│   ├── project-facts.tsx
│   └── what-we-built.tsx
│
├── industries/components/
│   ├── industry-section.tsx    needs, services, project, quote
│   └── industry-cards.tsx      "Who we build for"
│
├── enquiries/                  quote form everywhere
│   └── components/
│       ├── quote-form-full.tsx     steps, used on /quote         client
│       ├── quote-form-short.tsx    used on all other pages       client
│       ├── quote-section.tsx       heading and short form
│       ├── what-happens-next.tsx
│       └── enquiry-sent.tsx
│
├── search/components/
│   └── search-results.tsx
│
├── shop/
│   └── components/
│       ├── catalogue/
│       │   ├── shop-banner.tsx
│       │   ├── category-cards.tsx
│       │   ├── popular-items.tsx
│       │   ├── bulk-orders.tsx
│       │   ├── delivery-returns.tsx
│       │   ├── category-chips.tsx
│       │   ├── shop-filters.tsx                                  client
│       │   ├── shop-sort.tsx                                     client
│       │   ├── shop-item-card.tsx
│       │   ├── shop-item-grid.tsx
│       │   ├── item-buy-box.tsx    price, variant, quantity, add to cart   client
│       │   └── item-reviews.tsx
│       ├── cart/
│       │   ├── cart-items.tsx                                    client
│       │   └── cart-summary.tsx
│       ├── checkout/
│       │   ├── address-step.tsx                                  client
│       │   ├── order-summary.tsx
│       │   └── pay-button.tsx                                    client
│       └── orders/
│           ├── payment-status.tsx                                client
│           ├── order-items.tsx
│           ├── order-next-steps.tsx
│           ├── order-list.tsx
│           └── return-form.tsx                                   client
│
├── auth/components/
│   ├── login-form.tsx                                            client
│   ├── register-form.tsx                                         client
│   ├── otp-form.tsx                                              client
│   ├── forgot-password-form.tsx                                  client
│   ├── reset-password-form.tsx                                   client
│   └── logout-button.tsx                                         client
│
└── account/components/
    ├── account-nav.tsx                                           client
    ├── address-list.tsx
    ├── address-form.tsx                                          client
    ├── profile-form.tsx                                          client
    └── password-form.tsx                                         client
```

`quote-form-full` and `quote-form-short` share one schema and one Server Action. The page passes the product, service or project, so the form is pre-filled.

## 5. Page sections

Each page in order, top to bottom. Short names: `sections/` means `components/sections/`; other names are folders in `features/`.

### Website

**Home** `/`

| # | Section | Component |
| --- | --- | --- |
| 1 | Hero (3D) | `home/home-hero` with `components/three` |
| 2 | Trust strip | `home/trust-strip` |
| 3 | Sports we build for | `home/sports-showcase` |
| 4 | More services | `home/more-services` |
| 5 | Our products | `catalogue/product-grid` |
| 6 | Our services | `catalogue/service-grid` |
| 7 | Our brands | `content/brand-list` |
| 8 | Shop highlights | `shop/popular-items` |
| 9 | Recent projects | `projects/project-strip` |
| 10 | Who we build for | `industries/industry-cards` |
| 11 | How we work | `sections/process-steps` |
| 12 | Why GoPlay | `home/why-goplay` |
| 13 | Certifications | `sections/certification-list` |
| 14 | CTA band | `sections/cta-band` |

**About** `/about`

| # | Section | Component |
| --- | --- | --- |
| 1 | Company story | `content/company-story` |
| 2 | Go Play group and 4 brands | `content/brand-list` |
| 3 | 5 business pillars | `content/business-pillars` |
| 4 | How we work | `sections/process-steps` |
| 5 | Local and international reach | `content/reach-section` |
| 6 | Verified certifications | `sections/certification-list` |

**FAQ and policies:** `/faq` uses `sections/faq-list`, grouped by topic. `/privacy`, `/terms` and `/shipping-returns` use `sections/rich-text`.

**Products hub** `/products`

| # | Section | Component |
| --- | --- | --- |
| 1 | Hero and search | `sections/page-hero`, `catalogue/product-search` |
| 2 | 5 groups | `sections/group-tabs` |
| 3 | All product cards | `catalogue/product-grid` |
| 4 | Need it installed? | `catalogue/need-it-installed` |
| 5 | Quote form | `enquiries/quote-section` |

**Product page** `/products/[slug]`

| # | Section | Component |
| --- | --- | --- |
| 1 | Hero | `sections/page-hero` |
| 2 | What we build | `catalogue/what-we-build` |
| 3 | Options and grades | `sections/option-cards` |
| 4 | Compare options | `sections/compare-table` |
| 5 | Add-ons | `sections/option-cards` |
| 6 | Services used | `sections/link-card-grid` |
| 7 | Projects | `projects/project-strip` |
| 8 | Buying guide | `sections/rich-text` |
| 9 | FAQ | `sections/faq-list` |
| 10 | Quote form, product pre-filled | `enquiries/quote-section` |
| 11 | Related products | `sections/link-card-grid` |

**Product item** `/products/[slug]/[item]`

| # | Section | Component |
| --- | --- | --- |
| 1 | Gallery and summary | `sections/photo-gallery`, `catalogue/item-summary` |
| 2 | Key features (verified) | `catalogue/key-features` |
| 3 | Specifications and datasheet | `sections/spec-table` |
| 4 | Where to use | `catalogue/where-to-use` |
| 5 | Installation and care | `sections/rich-text` |
| 6 | Get a quote | `enquiries/quote-section` |
| 7 | You may also need | `sections/link-card-grid` |

**Services hub** `/services`

| # | Section | Component |
| --- | --- | --- |
| 1 | Hero | `sections/page-hero` |
| 2 | 5 group tabs | `sections/group-tabs` |
| 3 | All service cards | `catalogue/service-grid` |
| 4 | Where we build | `catalogue/where-we-build` |
| 5 | How we work | `sections/process-steps` |
| 6 | Not sure where to start? | `enquiries/quote-section` |

**Service page** `/services/[slug]`

| # | Section | Component |
| --- | --- | --- |
| 1 | Hero | `sections/page-hero` |
| 2 | Overview | `sections/rich-text` |
| 3 | Applications | `catalogue/applications` |
| 4 | Grades and options | `sections/option-cards` |
| 5 | Specifications | `sections/spec-table` |
| 6 | Products we use | `sections/link-card-grid` |
| 7 | Projects | `projects/project-strip` |
| 8 | Process | `sections/process-steps` |
| 9 | FAQ | `sections/faq-list` |
| 10 | Plan your project | `enquiries/quote-section` |

**Projects** `/projects`

| # | Section | Component |
| --- | --- | --- |
| 1 | Hero | `sections/page-hero` |
| 2 | Filters: sport, sector, location | `projects/project-filters` |
| 3 | Project grid | `projects/project-grid` |
| 4 | Quote form | `enquiries/quote-section` |

**Project detail** `/projects/[slug]`

| # | Section | Component |
| --- | --- | --- |
| 1 | Hero photo | `sections/page-hero` |
| 2 | Project facts | `projects/project-facts` |
| 3 | The brief | `sections/rich-text` |
| 4 | What we built | `projects/what-we-built` |
| 5 | Gallery | `sections/photo-gallery` |
| 6 | Products and services used | `sections/link-card-grid` |
| 7 | Related projects | `projects/project-strip` |
| 8 | Quote form | `enquiries/quote-section` |

**Industries** `/industries`: `industries/industry-section`, repeated for schools and colleges; academies, clubs and stadiums; societies, hotels and resorts; municipal and community; homes, basements and corporate. Each has an anchor, such as `/industries#schools`.

**Contact** `/contact`

| # | Section | Component |
| --- | --- | --- |
| 1 | Contact details and map | `content/contact-details` |
| 2 | Quote form | `enquiries/quote-section` |
| 3 | Brand contacts | `content/brand-contacts` |
| 4 | Working hours | `content/working-hours` |

**Get a quote** `/quote`

| # | Section | Component |
| --- | --- | --- |
| 1 | Intro | `sections/section-header` |
| 2 | Full quote form | `enquiries/quote-form-full` |
| 3 | What happens next | `enquiries/what-happens-next` |
| 4 | Confirmation and enquiry number | `enquiries/enquiry-sent` on `/quote/sent` |

### Shop

| Page | Sections in order | Components in `shop/` unless noted |
| --- | --- | --- |
| Shop home `/shop` | Banner, shop by category, popular now, bulk orders with your logo, delivery and returns | `shop-banner`, `category-cards`, `popular-items`, `bulk-orders`, `delivery-returns` |
| Category `/shop/[category]` | Title, sub-category chips, filters, sort, product grid, pagination | `sections/section-header`, `category-chips`, `shop-filters`, `shop-sort`, `shop-item-grid`, `sections/pagination` |
| Shop product `/shop/[category]/[item]` | Gallery; name, price, variant, quantity and add to cart; details and reviews; you may also like | `sections/photo-gallery`, `item-buy-box`, `sections/rich-text`, `item-reviews`, `shop-item-grid` |
| Cart `/cart` | Items and quantity; subtotal, tax and shipping; checkout | `cart-items`, `cart-summary` |
| Checkout `/checkout` | Address, order summary, accept terms and pay | `address-step`, `order-summary`, `pay-button` |
| Order `/order/[id]` | Payment status, order number, items, next steps | `payment-status`, `order-items`, `order-next-steps` |

### Login and account

| Page | Content | Components |
| --- | --- | --- |
| `/login`, `/register` | Email and password; returns to the same product after login | `auth/login-form`, `auth/register-form` |
| `/verify-email` | Email OTP | `auth/otp-form` |
| `/forgot-password`, `/reset-password` | Reset by email | `auth/forgot-password-form`, `auth/reset-password-form` |
| `/account` | My orders and status | `shop/order-list` |
| `/account/orders/[id]` | Items, tracking, invoice | `shop/order-items`, `shop/payment-status` |
| `/account/orders/[id]/return` | Return request | `shop/return-form` |
| `/account/addresses` | Saved addresses | `account/address-list`, `account/address-form` |
| `/account/profile` | Profile and password | `account/profile-form`, `account/password-form` |

Log out is in the account menu (`auth/logout-button`, placed by `account/layout.tsx`).

## 6. Config, text and assets

```
config/
├── routes.ts          all page paths (exists; add public paths)
├── site.ts            site name, main navigation, top bar links, SEO defaults
├── motion.ts          3D and animation settings
└── api.ts             paths allowed through the read-only proxy

content/en/            labels, buttons, headings, empty states
├── public-shell.ts    header, menu, footer
├── home.ts
├── catalogue.ts
├── projects.ts
├── industries.ts
├── enquiries.ts
├── pages.ts           about, FAQ, contact, policies
├── shop.ts
├── auth.ts
├── account.ts
└── error.resx         error messages (exists)

client/public/
├── models/            compressed .glb for the Home hero
├── textures/
└── images/            logo, hero poster, fallback images
```

| Kind of content | Where it lives |
| --- | --- |
| Button labels, form labels, fixed headings | `content/en/` |
| Products, services, projects, FAQs, brands, prices | Database, edited in admin |
| Phone, email, WhatsApp, working hours | Database settings |
| Menu promo card and "Free site visit" text | Database settings |
| Product and project photos | File storage, not `client/public` |

## 7. Theme

- The public site uses navy, blue, and small red, yellow and green accents from the logo. Admin keeps its purple theme.
- Both sets of tokens live in `globals.css` under the same names, such as `--primary`. `(public)/layout.tsx` sets `data-theme="public"`. Add the public tokens in their own block; leave the existing `:root` and `.dark` values as they are, because admin uses them.
- Sheets, dialogs and menus render outside the layout by default. Give them a container inside the themed area, or they will show admin colours.
- No hex colours or font names in components.

## 8. Rules

1. **Pages stay thin.** A `page.tsx` fetches data and places sections. No styling or business rules.
2. **One section, one file.** Kebab-case file names, PascalCase components.
3. **Move up when shared.** Start in the feature. Move to `components/sections` when a second feature needs it and it has no business logic.
4. **Hide empty sections.** A section with no content renders nothing, so pages can launch before all content is ready.
5. **Sample data stays in `queries.ts`** until the API is ready, so components don't change later.
6. **Filters live in the URL**, such as `/projects?sport=cricket`, so results can be shared.
7. **Motion and 3D** only in `(site)`. Respect reduced motion.
8. **The menu works by click, touch and keyboard**, not only hover, and scrolls inside itself on short screens.

### Working alongside admin

| Files | Rule for public work |
| --- | --- |
| `app/(admin)/`, `features/admin-shell/`, `features/admin-shared/`, `features/dashboard/`, `config/admin.ts`, `content/en/admin.ts` | Never change |
| `app/layout.tsx`, `globals.css`, `config/routes.ts`, `components/ui/`, `lib/`, `content/en/error.resx`, `package.json` | Shared. Only add; don't rename, remove or restyle what exists. Keep changes small and tell the admin developer |
| Everything else in this document | Public work |

## 9. Build order

| Step | Work |
| --- | --- |
| 1 | Public theme, `(public)/layout.tsx`, header, mega menu, mobile nav, footer |
| 2 | Shared sections and Home, with a still-image hero |
| 3 | Cricket product page and Artificial turf service page as samples for approval |
| 4 | Product item, both hubs, Projects, Industries |
| 5 | About, Contact, Quote, FAQ, policies, search, 404 |
| 6 | Shop, login and account screens |
| 7 | 3D hero and motion |

## 10. Before building

- **Agree on URLs with the admin developer.** `config/routes.ts` plans admin pages at `/projects`, `/industries` and `/login`, which public pages also need. Only `/dashboard` exists today, so nothing clashes yet. If both sides add the same path, the build fails. `architecture.md` already plans admin under `/admin/...`; the admin developer makes that change.
- **Move the current `app/page.tsx`** to `(public)/(site)/page.tsx`. Two files can't serve `/`.
- **Update `architecture.md`, section 4.** It shows `(site)`, `(shop)` and `(auth)` at the top level. Here they sit inside `(public)`, so they share one header and footer.

## 11. Open questions

| Question | Affects |
| --- | --- |
| Names and logos of the 4 brands, and the 5 business pillars | Home, About, Contact, footer |
| Name of the 19th service (18 are known) | Services hub, menu |
| Should Home sections 3 to 6 be merged? They show similar lists | Home |
| Are the phone, email and "Free site visit across India" in the menu design real? | Top bar |
| Exact brand colours and font | Theme |
| Should Track order work without login? | Top bar, account |
| Shop categories other than T-shirts and Trophies | Shop |
