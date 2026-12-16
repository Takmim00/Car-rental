# Carola — Atelier Nocturne Car Rental & Chauffeur Platform

Full redesign and full-stack upgrade of **Carola**, built on Next.js 15 App Router with TypeScript, MongoDB Atlas, Firebase Auth + RS256 server verification, Three.js + GSAP ScrollTrigger, Stripe Checkout, Leaflet + OpenStreetMap tracking, and jsPDF invoices.

> **Branch:** `redesign` (production Firebase site remains untouched until explicit `deploy live` authorization).

---

## Stack & Key Architecture

- **Framework:** Next.js 15.5 (`App Router`), React 19, TypeScript (`tsc --noEmit`)
- **Design System:** **Atelier Nocturne** (`Instrument Serif` + `Geist` + `Geist Mono`, 1px architectural hairline grid, full Light & Dark mode, Tail-light Ember `#C8452D` accent)
- **3D & Motion:** Three.js (`GLTFLoader` + `DRACOLoader` / `MeshoptDecoder`), compressed CC-BY 4.0 `public/models/car-concept.glb` (documented in `ASSETS.md`), GSAP ScrollTrigger camera orbit, Framer Motion, with `prefers-reduced-motion` and low-CPU static poster fallback
- **Database:** MongoDB Atlas (`car-db`: `cars`, `bookings`, `users`, `coupons`, `reviews`, `notifications`, `documents`, `payments`, `driverLocations`, `rateLimits`, `contactMessages`)
- **Authentication:** Firebase Authentication (Email/Password + Google) exchanged at `POST /api/jwt` via Google X.509 RS256 ID token verification into HTTP-only 7-day JWT session cookies with DB-backed roles (`customer`, `admin`, `driver`, `host`)
- **Payments:** Stripe Checkout (`stripe` Node SDK) + server-side webhook signature verification (`stripe-signature`, idempotent on `event.id`) + Cash on Pickup fallback + Admin refunds
- **Tracking & Documents:** OpenStreetMap + Leaflet dynamic live trip map (`picked_up` / `on_trip` privacy gate) with browser Geolocation transmitter and labelled Demo Simulation; jsPDF itemized invoice generator; server-signed private Cloudinary licence uploads

---

## Local Setup

1. Install dependencies inside `car-rental-client`:
   ```bash
   cd car-rental-client
   npm install
   ```
2. Configure `.env.local` (see table below).
3. Start development or production preview:
   ```bash
   npm run dev
   ```
4. Verify types, lint, and production build:
   ```bash
   npm run typecheck
   npm run lint
   npm run build
   npm run start
   ```

---

## Environment Variables (`.env.local`)

### Existing Configured Variables
| Variable | Purpose |
|---|---|
| `NEXT_PUBLIC_FIREBASE_API_KEY` | Firebase Web SDK API key |
| `NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN` | Firebase Auth domain |
| `NEXT_PUBLIC_FIREBASE_PROJECT_ID` | Firebase Project ID (`car-rental-8afd6`) verified on server RS256 checks |
| `NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET` | Firebase storage bucket |
| `NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID` | Firebase messaging sender |
| `NEXT_PUBLIC_FIREBASE_APP_ID` | Firebase app ID |
| `NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME` | Cloudinary cloud name for vehicle & private licence uploads |
| `NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET` | Public vehicle photo preset |
| `DB_USER`, `DB_PASS` | MongoDB Atlas credentials |
| `SECRET_KEY` | HMAC secret for signing HTTP-only session cookies |

### Additional Keys Required for Full External Integrations
Features without these keys fail cleanly with explicit setup instructions (`503` JSON notice or dry-run email log) while Cash on Pickup, server pricing, reviews, PDF invoices, comparison, and demo tracking work out of the box:

| Variable | Required For | Where to Obtain |
|---|---|---|
| `ADMIN_EMAILS` | Auto-promoting admin email(s) (comma-separated) on sign-in to unlock `/admin` | Set to your email(s) in `.env.local` |
| `STRIPE_SECRET_KEY` | Live Stripe Checkout sessions & server refunds | Stripe Dashboard → Developers → API keys (`sk_test_...`) |
| `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY` | Stripe client configuration | Stripe Dashboard → Developers → API keys (`pk_test_...`) |
| `STRIPE_WEBHOOK_SECRET` | Verifying `/api/payments/webhook` raw signatures | Stripe CLI (`stripe listen --forward-to localhost:3000/api/payments/webhook`) or Dashboard Webhooks (`whsec_...`) |
| `CLOUDINARY_API_KEY` & `CLOUDINARY_API_SECRET` | Server-signed private authenticated Driving Licence vault (`/account`) | Cloudinary Dashboard → Settings → API Keys |
| `RESEND_API_KEY` & `EMAIL_FROM` | Sending live transactional booking/status emails via Resend | Resend Dashboard → API Keys (`re_...`) |
| `NEXT_PUBLIC_APP_URL` | Canonical origin for `sitemap.xml` | Preview or production URL |

---

## Preview Deployment (Vercel — Recommended)

Live Firebase Hosting (`https://car-rental-8afd6.web.app/`) should remain untouched until final approval. Deploy a **Vercel Preview** from the `redesign` branch:

1. Push branch `redesign` to GitHub.
2. In Vercel, import `car-rental-client` (Next.js App Router root directory).
3. Add all `.env.local` keys in Vercel Environment Variables (`Preview`).
4. Deploy Preview and test end-to-end against the preview URL before setting Stripe webhook endpoints to `https://<preview-url>/api/payments/webhook`.

---

## Verification Checklist & Measured Results

| Check | Result | Notes |
|---|---|---|
| `npm run typecheck` (`tsc --noEmit`) | Pass (0 errors) | Run cleanly across all client, API, and library modules |
| `npm run lint` (`next lint`) | Pass (0 warnings, 0 errors) | Clean ESLint report |
| `npm run build` (`next build`) | Pass (54/54 routes) | Dynamic APIs & static marketing/legal routes compiled |
| Mobile Lighthouse on `/` | **A11y 100 · BP 100 · SEO 100 · Agentic 100** | 55/55 passed, 0 failed (`navigation` mobile mode) |
| Chrome Performance Trace on `/` | **LCP 286 ms · CLS 0.00** | Lazy-loaded 3D stage renders after initial paint |
| Mobile Lighthouse on `/fleet` | **A11y 98 · BP 100 · SEO 100 · Agentic 100** | 53/53 passed, 1 non-blocking `heading-order` item |
| Multi-Viewport Visual QA | Verified at **375px**, **768px**, **1440px** | Tested `/`, `/fleet`, `/fleet/[id]`, `/book/[carId]`, `/compare`, `/faq` |
| PWA & SEO Files | Added | `/manifest.webmanifest`, `/robots.txt`, `/sitemap.xml`, security headers |
| Stripe Live Checkout & Webhook | Code Complete — Requires Keys | `STRIPE_SECRET_KEY` + `STRIPE_WEBHOOK_SECRET` needed for live card charges |
| Cloudinary Authenticated Vault | Code Complete — Requires Keys | `CLOUDINARY_API_KEY` + `CLOUDINARY_API_SECRET` needed for signed private uploads |
| Resend Transactional Emails | Code Complete — Requires Key | `RESEND_API_KEY` needed for external email delivery |
