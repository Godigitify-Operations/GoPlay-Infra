# Go Play Infra Website — PRD

Draft v0.4 · 23 December 2026

## 1. Overview

GoPlay Infra provides sports infrastructure, turfs, play areas and related products. The website has two jobs: turn visitors into qualified enquiries for site work, and sell ready-to-ship merchandise through an online shop. An admin panel runs both.

The catalogue organizes 26 sport and play categories (with sub-categories such as Cricket, Football, and Swings), quote-only products (actual items such as Cricket turf and Practice net cage), and 19 installation services. Anyone can browse, and buying ready-to-ship shop items needs a customer login.

**Assumptions to confirm:** customers are mainly in India and the first release is in English.

## Reference site review

Based on one page from each site, reviewed on 23 December 2026.

| Site | What works | What Go Play Infra should do |
| --- | --- | --- |
| [Ajaib Enterprises](https://aesports.world/) | Very wide catalogue, lighting pages, client logos, certifications, call and chat buttons | Show proof of trust, but keep the menu shorter and avoid repeated content |
| [Altius Sports](https://altiussports.com/sports.html) | Sport-wise pages, surface certifications, client testimonials and videos, manufacture-to-installation story | Give each sport its own page and explain the delivery process |
| [TurfInfra](https://turfinfra.in/) | Sector pages, consulting-to-construction services, case notes with area and timeline, short quote form | Adopt sector pages and measurable case notes; protect the site, as spam casino links appeared on the reviewed page |

**Positioning to confirm:** one partner for sports infrastructure and children's play areas, with a clear focus on schools.

## 2. Goals and success measures

Targets are proposed for the first six months after launch.

| Goal | Measure | Proposed target |
| --- | --- | --- |
| Generate leads | Qualified enquiries per month | 30 |
| Convert visitors | Visitors who enquire, call or message | 3% |
| Build trust | Completed projects published | 15 or more |
| Be found | Organic share of traffic | 40% |
| Sell online | Paid orders per month | To be agreed |

## 3. Target users

| User | Needs |
| --- | --- |
| School owners and principals | Safe, age-appropriate equipment and one vendor for the whole campus |
| Turf entrepreneurs | Cost, space needed, build time and expected upkeep |
| Housing societies and builders | Compact play areas, durability and maintenance |
| Architects, institutions and government buyers | Specifications, certifications and past work |

## 4. Scope

**In the first release:** all pages in the information architecture dated 22 December 2026, quote enquiries, the online shop with payments, customer accounts and the admin panel.

**Later:** customer project tracking, cost estimator, space planner and other languages.

## 5. Site structure

| Area | Pages |
| --- | --- |
| Home | 14 sections from hero to closing call to action |
| About | About, FAQ, privacy, terms, shipping and returns |
| Products | Hub, 26 product pages, product item detail |
| Services | Hub, 19 service pages |
| Projects | Listing with sport, sector and location filters, project detail |
| Industries | Schools, academies and stadiums, societies and hotels, municipal, homes and corporate |
| Shop | Home, category, product, login, cart, checkout, payment status, order confirmation, my account |
| Contact | Contact and get a quote |

**Quote or cart:** anything that needs site work goes to Get a quote. Only ready-to-ship items can be added to the cart.

## 6. Functional requirements

P0 is required for launch; P1 can follow shortly after. These cover the public website.

| ID | Requirement | Priority |
| --- | --- | --- |
| F1 | Quote form: contact, site location, sport, setting, site size, ground, surface, extras, budget, timeline | P0 |
| F2 | Each enquiry is stored, emailed to sales and confirmed with an enquiry number | P0 |
| F3 | Call and WhatsApp buttons visible on every page on mobile | P0 |
| F4 | Product pages show photos, specifications and a pre-filled enquiry button | P0 |
| F5 | Project gallery with filters by sport, sector and location | P0 |
| F7 | Catalogue download as PDF | P1 |
| F9 | Blog or guides, such as turf cost and playground safety | P1 |
| F10 | Sector and sport pages with related projects and a pre-filled enquiry form | P0 |
| F11 | Testimonials, client logos and certifications, published only with proof and permission | P0 |
| F12 | Space planner: visitor enters area and sees which sports or play equipment fit | Later |
| F13 | Video testimonials and project walkthroughs | P1 |

### Shop and accounts

| ID | Requirement | Priority |
| --- | --- | --- |
| S1 | Register and log in with email and password, email OTP and password reset | P0 |
| S2 | Add to cart asks a logged-out visitor to log in, then returns to the same product | P0 |
| S3 | Category filters, sorting, variants, stock status, cart and saved addresses | P0 |
| S4 | Checkout with tax, shipping and accepted terms | P0 |
| S5 | Paid returns confirmation, failed returns to checkout, pending shows a status page with retry | P0 |
| S6 | Order marked paid only after server-side verification | P0 |
| S7 | My account: orders, status, invoice download, addresses and profile | P0 |
| S8 | Product reviews from verified buyers, approved by admin | P1 |

## 6A. Admin panel

### Role

There is one role, **Admin**, with full access to every module.

### Modules

| ID | Module | What the admin can do | Priority |
| --- | --- | --- | --- |
| A1 | Admin login | Secure login with two-factor and password reset | P0 |
| A2 | Dashboard | See new enquiries, orders, sales, pending payments and low stock | P0 |
| A3 | Enquiries | Search, filter, add notes, set follow-up date, update status, export | P0 |
| A4 | Products and services | Add, edit, reorder, hide; manage specifications, datasheets, FAQs and related items | P0 |
| A5 | Projects and industries | Manage project facts, gallery and links to products and services | P0 |
| A6 | Site content | Edit home sections, brands, certifications, testimonials, FAQ, policies and contact details | P0 |
| A7 | Shop catalogue | Manage categories, variants, prices, tax, images and stock | P0 |
| A8 | Orders | View orders, update status, add tracking, cancel, print invoice | P0 |
| A9 | Payments and returns | Check payment status, handle return requests and refunds | P0 |
| A10 | Customers | View profiles and order history, block accounts | P0 |
| A11 | Settings | Shipping charges, tax, payment gateway, email templates, search titles | P0 |
| A12 | Media library | Upload, reuse and describe images and files | P1 |
| A13 | Reports | Enquiries by source and status, sales by product and period | P1 |
| A14 | Coupons and reviews | Create discounts and moderate reviews | P1 |
| A15 | Activity log | See what was changed in prices, orders and content, and when | P1 |

**Enquiry status:** new, contacted, site visit, quoted, won or lost.

**Order status:** pending payment, paid, packed, shipped, delivered. Exceptions are cancelled, return requested and refunded.

## 7. Non-functional requirements


- Mobile-first design that works on current major browsers.
- Main content loads within 2.5 seconds on a typical mobile connection.
- Regular software updates, backups, admin two-factor login and checks for injected links.
- HTTPS, form spam protection and a privacy notice with consent for contact.
- Page titles, descriptions, sitemap and local business data for search.
- Readable contrast, keyboard access and alt text on images.
- Analytics tracking for form submissions, calls, WhatsApp taps and downloads.
- The 3D hero has a still-image fallback for slow phones.

## 8. User journeys

| Journey | Path |
| --- | --- |
| Facility enquiry | Home → product page → options → quote → enquiry number → sales follow-up |
| Find a service | Home → service page → products used → quote |
| Buy online | Shop → product → cart → login → checkout → payment → confirmation |
| Discover projects | Projects → filter → detail → related product or service → quote |
| Browse by audience | Industries → suggested services → service page → quote |

## 9. Milestones

Proposed estimate, to be confirmed by the development team.

| Phase | Duration |
| --- | --- |
| Content, photos and product data | 3 weeks |
| Design | 3 weeks |
| Website and admin panel | 5 weeks |
| Shop and payments | 3 weeks |
| Testing and launch | 2 weeks |

## 10. Risks and open questions

**Risks:** content for categories, products and 19 services may delay launch. Slow follow-up wastes leads. Payment errors can cause disputes.

**Gaps to fix in the information architecture**

- Add the admin panel.
- Add log in and my account to the header.
- Add the pending payment status page shown in the user flows.
- Give shipping, cancellation and returns its own page address.
- Add order detail, invoice and return request to my account.
- Define who can write reviews.
- Add search results and page-not-found screens.

**Open questions**

- Which payment gateway and courier partner will you use?
- Can you share the BRD that the user flows refer to?
- What are the four brands and five business pillars?
- Do you need GST invoices and bulk order quotes with logos?    