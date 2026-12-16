# Carola — Phase 0 Audit & Redesign Plan

> **Branch:** `redesign` (created from clean `main` in `car-rental-client`)  
> **Scope:** Audit & architecture only. Zero application code, database, or environment changes made.

---

## 1. Stack & Architecture

The workspace (`d:\PH-Assignment\Car-rental`) is not a git repository itself; it holds two separate repositories:

| Repo | Stack | Purpose & Deployment Reality |
| --- | --- | --- |
| `car-rental-client` | **Next.js 15.5.31** (App Router), **React 19.1**, **TypeScript 5.9**, **Tailwind CSS 3.4**, **DaisyUI 4.12**, **MongoDB driver 6.22**, **Firebase Auth 11.10** (client-only), **jsonwebtoken 9**, **Cloudinary** (unsigned upload), **Chart.js 4 / react-chartjs-2**, **SweetAlert2**, **react-hot-toast**, **AOS**, **react-datepicker**, **react-dropzone**, **lucide-react** + **react-icons** | Local `main` branch. Houses both UI and backend Route Handlers (`src/app/api/**`), **with no Firebase or Vercel deployment config**. |
| `car-rental-server` | **Express 4.21**, **MongoDB 6.12**, **cors**, **cookie-parser**, **jsonwebtoken** (`index.js` + `vercel.json`) | Legacy backend deployed to Vercel (`git` reports a Windows directory ownership warning; untouched). |

### Critical Live-vs-Repo Mismatch & History
- **Live site (`https://car-rental-8afd6.web.app/`) is NOT running the Next.js `main` branch.** It serves the older Vite + React SPA from the `legacy-react-vite` branch (`firebase.json` → `dist/`, `© 2024` footer, client title `"Carola"`) backed by the legacy Express server on Vercel.
- **Prior reverted redesigns:** Git history on `main` shows two earlier luxury dark-gold 3D redesigns (`b05e0a0`, `6f01af2`) that were completely reverted (`02f9238`, `b752b48`). Accordingly, the new design direction explicitly avoids a dark-gold aesthetic.
- **CLI availability:** Neither `firebase` CLI nor `vercel` CLI is installed locally in PATH.

### Build & Dependency Baseline (`car-rental-client`)
- `npm run typecheck`: **Passed** (0 errors).
- `npm run lint`: **Passed** (0 warnings/errors; emits deprecation notice that `next lint` will be removed in Next.js 16).
- `npm audit --omit=dev`: **7 vulnerabilities** (1 moderate, 5 high, 1 critical):
  - **Critical:** `mongodb` driver OIDC environment confusion advisory (`GHSA-c5cf-gf4q-92vj`).
  - **High:** `firebase` / `@firebase/firestore` via `@grpc/grpc-js` (`GHSA-m9gg-hp2v-232j`), and `next` / `postcss` path traversal (`GHSA-r28c-9q8g-f849`). Resolving these requires major upgrades (`next@16`, `firebase@13`, `mongodb@7`) — scheduled for Phase 1 dependency planning rather than breaking Phase 0.
- `npm run build`: **Succeeded** (17 static pages + dynamic API routes; shared First Load JS **103 kB**; `/myBooking` is **305 kB** First Load JS due to bundling `chart.js` + `sweetalert2` + `react-datepicker` on the client).

---

## 2. Routes, Components, APIs, Database & Roles

### Frontend Routes (`car-rental-client/src/app`)
| Route | Type | Auth Guard | Size / First Load JS | Purpose |
| --- | --- | --- | --- | --- |
| `/` | Client children in Layout | Public | 6.04 kB / 133 kB | Hero banner, Why Choose Us, 6 latest cars, Features, Special Offers |
| `/availableCar` | Client (`"use client"`) | Public | 1.90 kB / 129 kB | Search by model, sort by date/price, grid/list toggle |
| `/carDetails/[id]` | Client (`"use client"`) | `PrivateRoute` | 2.23 kB / 174 kB | Single car view + 1-click instant booking (no date picker) |
| `/addCar` | Client (`"use client"`) | `PrivateRoute` | 2.87 kB / 185 kB | Peer-to-peer car listing form + Cloudinary dropzone |
| `/myCar` | Client (`"use client"`) | `PrivateRoute` | 2.66 kB / 187 kB | Manage user's listed cars, sort, update, delete |
| `/updateCar/[id]` | Client (`"use client"`) | `PrivateRoute` | 3.11 kB / 185 kB | Edit an existing car listing |
| `/myBooking` | Client (`"use client"`) | `PrivateRoute` | 117 kB / 305 kB | Booking table, modify dates modal, cancel, Chart.js bar chart |
| `/login` | Client (`"use client"`) | Public | 4.24 kB / 173 kB | Email/password & Google sign-in |
| `/register` | Client (`"use client"`) | Public | 5.06 kB / 174 kB | Sign up with name, photo URL, email, password, Google |
| `/_not-found` | Static | Public | 164 B / 103 kB | 404 fallback |

### Components & Libraries (`src/components`, `src/lib`, `src/providers`)
- **Components:** `Navbar.tsx` (desktop bar + mobile bottom tab bar + floating `+` FAB), `Footer.tsx`, `Banner.tsx`, `WhyChooseUs.tsx`, `RecentListing.tsx`, `FeaturesSection.tsx`, `SpecialOffer.tsx`, `PrivateRoute.tsx`, `Providers.tsx`.
- **Libs & Providers:** `lib/firebase.ts` (client Firebase App/Auth), `lib/auth.ts` (`jsonwebtoken` HS256 365-day cookie helper), `lib/mongodb.ts` (Atlas `cluster0.mq5jt`, db `car-db`), `providers/AuthProvider.tsx` (Firebase `onAuthStateChanged` syncing `/api/jwt` and `/api/logout`), `types/index.ts`.

### Backend API Routes (`src/app/api`)
| Method | Endpoint | Auth Check | DB Target | Notes |
| --- | --- | --- | --- | --- |
| `POST` | `/api/jwt` | **None** | — | Signs 365-day JWT cookie for any `email` in request body |
| `GET`/`POST` | `/api/logout` | None | — | Clears `token` cookie |
| `GET` | `/api/cars` | None | `cars` | Search via unescaped `$regex`, sort by unvalidated `sortBy` |
| `GET` | `/api/cars/limit` | None | `cars` | Unsorted `.find().limit(6)` |
| `GET`/`DELETE` | `/api/cars/[id]` | **None** | `cars` | Anyone can delete any car by ID |
| `GET` | `/api/car/[id]` | None | `cars` | Duplicate single-car endpoint |
| `POST` | `/api/add-car` | **None** | `cars` | Inserts client payload directly (`email`, `bookingCount`, etc.) |
| `GET` | `/api/myCars` | **None** | `cars` | Reads any user's cars via `?email=` |
| `PUT` | `/api/updateCars/[id]` | **None** | `cars` | Updates any car with `{ upsert: true }` |
| `POST` | `/api/addBooking` | **None** | `booking`, `cars` | Checks `{ userEmail, carId }` uniqueness; `$inc` `bookingCount` |
| `GET` | `/api/books/[id]` | JWT cookie | `booking` | Param `[id]` treated as `email`; checks `decoded.email === email` |
| `PATCH` | `/api/books/[id]` | **None** | `booking` | Same route file as above; param `[id]` is ObjectId; sets `Canceled` |
| `PATCH` | `/api/books/dates/[id]` | **None** | `booking` | Updates `startDate`/`endDate` and sets `status: "Confirmed"` |

### Database Collections (`car-db` on MongoDB Atlas)
- `cars`: 10 documents observed via API (`_id`, `carModel`, `dailyRentalPrice` [stored as **string** e.g. `"4000"`], `availability`, `vehicleRegNumber`, `features`, `description`, `images[]` [stored as **`http://`** Cloudinary URLs], `location`, `bookingCount`, `name`, `email`, `dateAdded`, `bookingStatus`).
- `booking`: `_id`, `carId`, `userEmail`, `carModel`, `dailyRentalPrice`, `bookingDate`, `startDate`, `endDate`, `image`, `status` (`Pending` | `Confirmed` | `Canceled`).
- **Users & Roles:** No `users` collection and no role system exist. Any authenticated Firebase user can both list cars (`/addCar`, `/myCar`) and book other users' cars.

---

## 3. Broken, Slow, Insecure & Missing Findings

### Critical Security Issues
1. **Authentication Forgery (`/api/jwt`):** Accepts `{ email }` in JSON body without verifying a Firebase ID token. Any attacker can mint a valid 365-day HTTP-only session cookie for any user's email.
2. **Missing Auth & Ownership Enforcement:** `POST /api/add-car`, `PUT /api/updateCars/[id]` (with `upsert: true`), `DELETE /api/cars/[id]`, `GET /api/myCars`, `POST /api/addBooking`, `PATCH /api/books/[id]`, and `PATCH /api/books/dates/[id]` perform **zero** token or ownership checks. Users can also self-confirm bookings via `/api/books/dates/[id]`.
3. **Mass Assignment:** `addBooking` and `add-car` spread raw request bodies directly into MongoDB (`...bookData`, `...carData`), letting callers spoof prices, owner emails, `bookingCount`, or statuses.
4. **NoSQL Regex Injection & Arbitrary Sort:** `/api/cars` passes raw `search` into `$regex` (ReDoS risk) and accepts any property name for `sortBy`.
5. **Legacy Express Auth Bypass (`car-rental-server/index.js`):** `verifyToken` calls `next()` synchronously outside the `jwt.verify` callback, allowing unauthorized requests to proceed on the live backend if headers aren't already sent.
6. **Unsigned Media Uploads & Hardcoded Fallback:** `addCar` and `updateCar` fall back to hardcoded Cloudinary cloud name (`dlogratts`) and unsigned preset (`Car_rental`), allowing unauthenticated uploads to the account.
7. **Missing Validation, Rate Limiting & Headers:** No schema validation (`zod`), no rate limiting on auth/booking/upload routes, and no CSP/security headers.

### Functional, UX & Data Bugs
- **No Guest Browsing on Car Details:** `/carDetails/[id]` is wrapped in `<PrivateRoute>`, redirecting guests to `/login` before they can even read specs or pricing.
- **Broken Booking Flow:** Clicking "Book Now" immediately books `now → +24h` with zero date/time selection, add-ons, or checkout review.
- **Broken Total Price:** `/myBooking` labels a column **"Total Price"** (`src/app/myBooking/page.tsx`) but renders `book.dailyRentalPrice` regardless of rental duration.
- **Broken Availability & Double Booking:**
  - `/availableCar` and `RecentListing` mark any car with `bookingCount > 0` as **"Unavailable"** forever — a single historical or canceled booking permanently blocks the car, while `bookingCount` is never decremented on cancel.
  - Conversely, `/api/addBooking` only checks `{ userEmail, carId }`, so two different users can book the same car on overlapping dates, while one user can never re-book a car after canceling.
- **Lexical Price Sorting:** Existing `cars` documents store `dailyRentalPrice` as strings (`"49"`, `"66"`, `"149"`, `"275"`, `"4000"`). Sorting by `dailyRentalPrice` sorts alphabetically rather than numerically (fix via `$toDouble` aggregation or numeric cast on read/sort, not silent DB mutation).
- **Mixed-Content HTTP Images:** Existing Cloudinary URLs use `http://res.cloudinary.com/...`, triggering HTTPS mixed-content warnings/penalties in Lighthouse Best Practices (`58/100`).
- **Test/Junk Data in Production DB:** Live database contains duplicated entries (`SUV` twice with Aston Martin photo) and test/placeholder records (`Consequat Modi esse`, `Omnis excepteur ea a`, grocery-store UI screenshots as car photos, owner `v***@mailinator.com`). **Recommendation:** Add an admin `visibility: "active" | "hidden" | "archived"` flag rather than deleting existing rows.
- **Invisible Special Offers (AOS Bug):** In the captured desktop & mobile screenshots, the 3 cards inside `SpecialOffer.tsx` stay invisible (`opacity: 0`) until AOS scroll triggers fire reliably; only the heading `"Special Offers"` renders.
- **Placeholder Copy & Dead Links:** `WhyChooseUs.tsx` displays template prompt text (*"Highlight your platform unique selling points to build trust and draw user interest."*). All footer links are `href="#"`. `/login` "Forgot password?" links to `/login`; `/register` Terms/Privacy links point to `/register`.
- **Auth Cookie Race Condition:** `onAuthStateChanged` updates React `user` state *before* `await axios.post("/api/jwt")`, so `myBooking` can fire `GET /api/books/[email]` before the cookie exists and receive `401`.
- **Mobile Bottom Bar Layout Overlap:** On 375px (`local-home-375.png`), `Navbar`'s fixed mobile nav and `Banner` (`px-10` without top padding) crowd the hero headline; duplicated mobile FAB overlaps content.

### Performance, SEO & Accessibility Gaps
- **Client-Side Rendering Only:** Every page fetches data in `useEffect`, hurting LCP, crawlability, and SSR hydration.
- **Unoptimized Images:** `next.config.ts` sets `images: { unoptimized: true }`, and components use raw `<img>` tags without dimensions or WebP/AVIF sizing.
- **Duplicate/Heavy Libraries:** Bundles both `SweetAlert2` and `react-hot-toast`, `AOS`, `lucide-react` and `react-icons`, plus `Chart.js` eagerly on `/myBooking` (305 kB First Load JS).
- **Missing Metadata, PWA & Dark Mode:** No per-route SEO metadata, `sitemap.xml`, `robots.txt` (SPA fallback returns HTML causing Lighthouse `robots-txt` failure), `manifest.json`/PWA support, or dark mode.

---

## 4. Feature Checklist

| Area | Feature | Status | Current Gap |
| --- | --- | --- | --- |
| **Pages** | Home, Fleet, Car Details, Login, Signup, 404 | **Partial** | Outdated UI, guest blocked from Car Details, dead footer links |
| **Pages** | Booking Steps, Checkout, Confirmation, Chauffeur, Locations, Offers, About, Contact, FAQ, Terms, Privacy, Reset Password | **Missing** | None of these routes exist |
| **Auth** | Email/Password & Google Sign-In | **Exists** | Insecure `/api/jwt`, cookie race |
| **Auth** | Password Reset | **Missing** | Link loops to `/login` |
| **Auth** | Profile & Roles (`customer`, `admin`, `driver`) | **Missing** | Only Firebase `displayName`/`photoURL` at signup |
| **Search** | Filters (brand, type, seats, fuel, transmission, price) & Date Availability | **Missing** | Only `carModel` regex search + price/date sort |
| **Car Details** | Specs, Gallery, 360/3D, Availability Calendar, Price Breakdown | **Missing** | Single image, 1-line description, raw daily price |
| **Booking** | Dates/time, Add-ons, Driver toggle, Coupon, Server Pricing, Overlap Guard, Cancel/Reschedule Rules | **Missing** | Hardcoded 24h booking, client price, no overlap check |
| **Dashboard** | Upcoming/Past Bookings, Cancel/Modify, Price Chart | **Partial** | Exists in `/myBooking` with broken total price & self-confirm |
| **Dashboard** | PDF Invoices, Driving Licence Upload, Notifications, Saved Cars | **Missing** | Not implemented |
| **Engagement** | Verified Reviews/Ratings, Favourites, Car Comparison, Emails, Support/WhatsApp/FAQ | **Missing** | Not implemented |
| **Admin** | Fleet CRUD, Bookings, Customers, Payments, Coupons, Maintenance, Utilisation Charts, CSV Export | **Missing** | Only peer-to-peer `/addCar`, `/myCar`, `/updateCar/[id]` |
| **Payments** | Stripe Checkout + Webhooks + Cash on Pickup + Receipts | **Missing** | No payment integration |
| **Tracking** | 5-Step Status Timeline + Live Leaflet/OSM Map + Demo Simulation | **Missing** | Only Pending/Confirmed/Canceled text |
| **Platform** | Dark/Light Mode, SEO Meta/Sitemap/Robots, PWA, Rate Limiting | **Missing** | Light-only, generic metadata, no PWA |

---

## 5. Current-State Screenshots & Baseline Metrics

> **Authenticated pages (`/myBooking`, `/myCar`, `/addCar`, `/updateCar/[id]`)** could not be captured because Phase 0 runs without creating test accounts or mutating the database.

### Current-State Screenshots & Baseline
*Screenshots captured at 375px, 768px, and 1440px (local Next.js & live Vite site) are attached in the Phase 0 audit artifact.*

### Lighthouse & Performance Baseline (`https://car-rental-8afd6.web.app/` Mobile)
> *Note: Measured against the legacy Vite live site (the Next.js app only ran in dev mode and has no production deployment baseline yet). The MCP `lighthouse_audit` tool excludes the Performance category score, so Performance metrics were captured separately via Chrome DevTools performance trace.*

| Metric / Audit | Score / Value | Target | Key Failing Items |
| --- | --- | --- | --- |
| **Accessibility** | **88 / 100** | 90+ | 8 color-contrast failures (`bg-red-400` white text 2.76:1, `text-green-600` 3.29:1), skipped heading order (`h1`→`h3`), missing `<main>` landmark, 4 links without discernible names |
| **Best Practices** | **58 / 100** | 90+ | 6 insecure `http://` Cloudinary requests (mixed content), third-party cookies, DevTools issues |
| **SEO** | **83 / 100** | 90+ | Missing `<meta name="description">`, invalid `robots.txt` (SPA catch-all returns HTML) |
| **Agentic Browsing** | **22 / 100** | — | Accessibility tree link-name issues, CLS `0.115` during navigation |
| **Trace LCP (Slow 4G + 4× CPU, 375px)** | **1,116 ms** | < 2,500 ms | 2 ms TTFB, 603 ms load delay, 511 ms render delay |
| **Trace CLS / LH Nav CLS** | **0.00 (trace) / 0.115 (LH)** | < 0.1 | Borderline vs `0.1` target when async car cards hydrate without fixed aspect placeholders |

---

## 6. Reference Study Principles

Inspected `https://www.awwwards.com/websites/?text=car%20rental` and `https://www.awwwards.com/sites/longbow` cleanly (`HTTP 200 OK`, no blocks):

- **Layout & Architectural Discipline:** Longbow frames full-bleed edge-to-edge photography inside a subtle 1px hairline grid with generous breathing room, asymmetrical focal anchors (oversized mark bottom-left, concise technical brief bottom-right), and sharp light/dark section contrast. Editorial car rental showcases use asymmetric bento/feature sections rather than repetitive 3-column card grids.
- **Typography Hierarchy:** Three clear tiers — commanding editorial display scale for headlines, refined serif accents for heritage/craft cues, and small wide-tracked uppercase/monospace technical labels (`10–12px`) for specs and controls.
- **Lighting & Color Restraint:** Seamless studio cyclorama / low-key garage photography with controlled overhead light and crisp body speculars. Palette stays strictly neutral monochrome so a single warm cue (taillight crimson or leather/patina) commands attention.
- **Navigation & Conversion:** Ultra-clean 3-slot top bar (menu | centered wordmark | single persistent `Reserve` CTA) that collapses cleanly on mobile without crowding content.
- **What Carola Will Adopt vs. Avoid:**
  - **Adopt:** Architectural hairline grids, monochrome studio lighting, 3-tier editorial + monospace typography, persistent low-clutter Reserve CTA, section cadence variation per page.
  - **Avoid:** Frosted glassmorphism overlays, generic dark-gold tropes, horizontal scroll hijacking, and cramped multi-gradient buttons.

---

## 7. Design Direction — "Nocturne Garage"

**Feel:** A private luxury garage at night — calm, architectural, precise, and unhurried. Generous negative space, large confident type, and the car always as the hero.

- **Palette (Full Light & Dark Mode):**
  - **Dark Mode (Default Hero Feel):** Deep Graphite `#0E0F11` (canvas), `#16181B` (elevated surface), `#24272C` (hairline borders), Soft Porcelain `#F4F2EE` (primary text), Brushed Silver `#A9ADB3` / `#CDD0D4` (secondary text & specs).
  - **Light Mode:** Soft Porcelain `#F4F2EE` (canvas), `#FFFFFF` / `#EAE7E1` (surfaces), Deep Graphite `#111316` (primary text), `#525760` (secondary text), `#D8D4CC` (hairlines).
  - **Accent (Choose 1):**
    - **Option A — Tail-light Ember (`#C8452D`):** Warm, disciplined automotive crimson honoring Carola's existing red identity without neon saturation.
    - **Option B — Patina Green (`#4F7A66`):** Understated British grand-touring sage-green evoking bespoke coachwork.
- **Typography (Self-hosted OFL via `next/font`):**
  - **Display:** `Instrument Serif` (large, confident editorial headlines)
  - **Body:** `Geist Sans` (clean, legible UI & forms)
  - **Specs / Prices:** `Geist Mono` (tabular numbers for rates, telemetry, invoices)
- **Motion & 3D Strategy:**
  - **One Home Scroll Story:** GSAP `ScrollTrigger` choreographs a 3D car rotation and camera angle sweep in React Three Fiber (`@react-three/fiber` + Draco/Meshopt-compressed CC0/CC-BY vehicle model, or multi-angle high-res image sequence if no suitable model clears licensing).
  - **Performance Guardrails:** Render an instant SSR poster image for LCP `< 2.5s`, lazy-load the 3D canvas after first paint, and fall back to static imagery for weak devices or `prefers-reduced-motion: reduce`.
  - **Elsewhere:** Purposeful Motion (Framer) transitions and micro-feedback only; **native scrolling** (no scroll hijacking).
- **Phase 1 Kickoff:** Before writing UI code, two distinct visual directions covering **Home**, **Car Details**, and **Booking** (desktop & mobile) will be presented for approval.

---

## 8. Sitemap & Navigation Architecture

Booking is reachable from every page (top bar `Reserve` CTA + mobile sticky booking bar on public pages). Maximum 4 steps from car selection to payment.

- **Public Marketing & Discovery:**
  - `/` — Editorial Home (3D scroll story, quick search bar, curated fleet, categories, how it works, FAQ, footer)
  - `/fleet` *(308 redirect from `/availableCar`)* — Filterable fleet catalog with date availability & pagination
  - `/fleet/[id]` *(308 redirect from `/carDetails/[id]`)* — Guest-accessible car showcase, 3D/360 view, specs, availability calendar, live price breakdown, verified reviews
  - `/chauffeur` — Chauffeur-driven service tiers & booking entry
  - `/locations` — Pickup hubs & airport/city delivery coverage
  - `/offers` — Seasonal rates & promo codes
  - `/compare` — Side-by-side vehicle specification & pricing comparison
  - `/about`, `/contact`, `/faq`, `/terms`, `/privacy`, `404`
- **Booking & Checkout Flow (≤ 4 Steps):**
  - `/book/[carId]` — Step 1: Dates, times & pickup/return locations → Step 2: Self-drive vs chauffeur & add-ons → Step 3: Driver details, licence status & coupon → Step 4: Payment (Stripe Checkout or Cash on Pickup)
  - `/booking/[id]/confirmation` — Server-verified receipt, booking reference & next steps
- **Auth & Customer Portal:**
  - `/login`, `/signup` *(308 from `/register`)*, `/reset-password`
  - `/account` *(redirects from `/myBooking`)* — Upcoming & past bookings, `/account/bookings/[id]` (5-step status timeline + live Leaflet/OSM trip map), saved favourites, driving licence documents (private), PDF invoices, notifications, profile
- **Operations & Admin (`/admin`):**
  - Overview & utilisation/revenue charts, Fleet CRUD (`/admin/cars/new`, `/admin/cars/[id]` — `/addCar`, `/myCar`, `/updateCar/[id]` redirect here), Bookings, Customers, Payments, Coupons, Maintenance dates, CSV export.

---

## 9. Proposed Data Model (Additive-Only Migration)

All changes are **strictly additive** — existing documents, field names (`dailyRentalPrice`, `availability`, `email`, `Pending`/`Confirmed`/`Canceled`), and rows are preserved.

### Existing Collections (Extended)
- `cars` *(keep existing fields)*: `+ brand`, `category` (`sedan | suv | coupe | gt | electric | chauffeur`), `seats`, `doors`, `fuel`, `transmission`, `year`, `specs{}`, `gallery[]`, `model3d?`, `deposit`, `locationId`, `visibility` (`active | hidden | archived`), `status` (`active | maintenance | retired`), `maintenanceWindows[]`, `ratingAvg`, `ratingCount`, `ownerUid`.
- `booking` *(keep existing fields)*: `+ bookingCode`, `userUid`, `pickupAt`, `returnAt`, `pickupLocationId`, `returnLocationId`, `addons[]`, `withDriver`, `couponCode`, `pricing: { days, base, addons, driver, discount, tax, deposit, total, currency }` (computed server-side), `paymentMethod` (`stripe | cash`), `paymentStatus`, `stripeSessionId`, `statusHistory[]`, normalized `status` (`requested | confirmed | picked_up | on_trip | returned | completed | cancelled`, mapping legacy `Pending`/`Confirmed`/`Canceled` seamlessly).

### New Collections
- `users` (`uid`, `email`, `name`, `phone`, `role: "customer" | "admin" | "driver" | "host"`, `savedCars[]`, `createdAt`)
- `locations` (hub name, address, lat/lng, hours, deliveryFee)
- `addons` (GPS, child seat, extra insurance, Wi-Fi, chauffeur surcharge)
- `coupons` (code, discountType, value, validFrom/To, maxUses, usedCount, active)
- `payments` (bookingId, provider, sessionId, intentId, amount, currency, status, `webhookEventIds[]` for idempotency)
- `reviews` (bookingId, carId, userUid, rating, comment — only allowed after `completed` rental)
- `notifications` (userUid, type, title, body, readAt, createdAt)
- `documents` (userUid, type: `driving_licence`, storageKey, verifiedStatus — files private)
- `driverLocations` (bookingId, lat, lng, heading, updatedAt — TTL index; readable only by booking's customer & admins while `on_trip`)
- `auditLogs` & `rateLimits` (TTL index)

### Server Auth Upgrade
- Replace insecure `/api/jwt` with **Firebase ID token verification** via `firebase-admin` → HTTP-only session cookie (`__session` / `carola_session`, 7–14 days, `sameSite: lax`). Roles resolved server-side from `users` (initial admin bootstrapped via `ADMIN_EMAILS` env var).

---

## 10. Infrastructure Blockers & Decisions Required

1. **Hosting & Preview Channels (Firebase Blaze vs. Vercel):**
   - Plain Firebase Hosting only serves static files; Next.js SSR + Route Handlers on Firebase (Web Frameworks Hosting or Firebase App Hosting) require the **Blaze (pay-as-you-go)** plan.
   - *Alternative:* Host the Next.js app on **Vercel** (Hobby plan is free for non-commercial projects) or split static export + separate API server. *Recommendation:* Firebase **Blaze** with a low monthly budget alert to keep preview channels unified under Firebase.
2. **Private Driving Licence Storage:**
   - Creating a new Cloud Storage for Firebase bucket also requires **Blaze**.
   - *Alternative:* **Cloudinary authenticated/private assets** via server-signed upload signatures (requires `CLOUDINARY_API_KEY` + `CLOUDINARY_API_SECRET` in server env).
3. **Server Credentials Needed Later (Keep Out of Git):**
   - `firebase-admin` service account JSON/fields (for verifying ID tokens server-side).
   - `STRIPE_SECRET_KEY`, `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY`, `STRIPE_WEBHOOK_SECRET` (Note: Stripe test mode works globally, but live Stripe accounts do not support Bangladesh-registered entities — confirm business country & settlement currency, e.g., USD vs BDT).
   - `RESEND_API_KEY` + verified sender domain (for booking/receipt emails).
4. **Fleet Ownership Model:**
   - Currently any user can list cars (`peer-to-peer`). Proposal: shift Carola to a **company-managed fleet** (admins CRUD cars), while keeping existing community-listed cars visible and optionally granting existing owners a `"host"` role for their own cars.
5. **Legacy Express Server:**
   - Leave `car-rental-server` running for the live Vite site until you say `"deploy live"`, noting its `verifyToken` auth bypass vulnerability in production today.
