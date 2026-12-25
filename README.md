<div align="center">
  <img src="./docs/carola-banner.png" alt="Carola — Private Grand Touring & Luxury Car Rental Platform" width="100%" />

  <br />

  <h1>Carola</h1>
  <p><strong>Private Grand Touring, Luxury Car Rental &amp; Chauffeur Platform</strong></p>
  <p>
    Built with Next.js 15 App Router, photorealistic Three.js 3D showroom rendering,
    dual Nocturne &amp; Porcelain Day themes, a dedicated sidebar workspace dashboard,
    custom inline Stripe Elements checkout, and real-time Leaflet trip tracking.
  </p>

  <p>
    <a href="https://carola-ten.vercel.app/">
      <img src="https://img.shields.io/badge/LIVE_DEMO-carola--ten.vercel.app-C8452D?style=for-the-badge&logo=vercel&logoColor=white" alt="Live Demo" />
    </a>
    <a href="https://github.com/Takmim00/Car-rental">
      <img src="https://img.shields.io/badge/REPOSITORY-GitHub-15171A?style=for-the-badge&logo=github&logoColor=white" alt="GitHub Repo" />
    </a>
  </p>

  <p>
    <img src="https://img.shields.io/badge/Next.js-15.5-000000?style=flat-square&logo=next.js&logoColor=white" alt="Next.js 15" />
    <img src="https://img.shields.io/badge/React-19.1-149ECA?style=flat-square&logo=react&logoColor=white" alt="React 19" />
    <img src="https://img.shields.io/badge/TypeScript-5.8-3178C6?style=flat-square&logo=typescript&logoColor=white" alt="TypeScript" />
    <img src="https://img.shields.io/badge/Tailwind_CSS-3.4-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white" alt="Tailwind CSS" />
    <img src="https://img.shields.io/badge/Three.js-0.187-000000?style=flat-square&logo=three.js&logoColor=white" alt="Three.js" />
    <img src="https://img.shields.io/badge/Stripe-Elements-635BFF?style=flat-square&logo=stripe&logoColor=white" alt="Stripe" />
    <img src="https://img.shields.io/badge/MongoDB-Atlas-47A248?style=flat-square&logo=mongodb&logoColor=white" alt="MongoDB" />
    <img src="https://img.shields.io/badge/Firebase-Auth-FFCA28?style=flat-square&logo=firebase&logoColor=black" alt="Firebase Auth" />
  </p>
</div>

---

## Overview

**Carola** is a full-stack luxury automotive rental and chauffeur mobility platform engineered for clarity, speed, and visual polish. Guests can explore the fleet, inspect a real-time 3D Ferrari showroom, lock live availability dates, and see authoritative server-verified USD pricing before signing in. Registered members and admins operate inside a separate, dedicated sidebar workspace dashboard with private document storage, PDF invoicing, live trip telemetry, and inline Stripe Elements settlement.

---

## Key Features

### 1. Photorealistic 3D Showroom Hero & 360° Viewer
- **Draco-compressed `ferrari.glb` model** (`1.68 MB`) served with local WebAssembly Draco decoders (`/draco/`) and ACES Filmic tone mapping.
- **Theme-aware custom PMREM photo studio**: dark obsidian softbox lighting in **Nocturne** mode and bright alabaster gallery daylight in **Porcelain Day** mode.
- **Live showroom controls**: 4 camera angle presets (`3/4 Hero`, `Front Low`, `Profile`, `Rear`), 4 clearcoat paint finishes (`Liquid Titanium`, `Rosso Corsa`, `Obsidian Noir`, `Midnight Sapphire`), drag-to-orbit rotation, gentle scroll parallax, and full GPU disposal on unmount.
- **Fast LCP & Accessibility**: high-priority poster image renders immediately with automatic static fallback under `prefers-reduced-motion` or low-core hardware.

### 2. Dual Editorial Design System (`Nocturne` / `Day`)
- Pure **Tailwind CSS** architecture (no DaisyUI) with semantic CSS custom properties.
- Typography: **Instrument Serif** (editorial display), **Geist** (UI/body), and **Geist Mono** (tabular specs, dates, and pricing).
- Pointer-following **SpotlightSurface** radial light & 1px lit border rings, double-hairline framed **Atelier Bento Grid**, blur-to-focus entrance choreography, and shimmer primary CTAs.

### 3. Dedicated Workspace Dashboard (`DashboardShell`)
- Cleanly separated from the public marketing storefront via `AppShell`:
  - **Client Workspace**: Overview KPI strip, Upcoming & Past Reservations, Saved Fleet, Private Driving Licence Vault, Notifications (with live unread badge), Booking Analytics (theme-aware Chart.js), and Profile management.
  - **Host Garage**: Manage listed vehicles (`/myCar`) and publish new vehicles with full specs & Cloudinary drag-and-drop uploads (`/addCar`).
  - **Admin Control Room** (`/admin`): Executive KPIs, monthly revenue charts, fleet CRUD, workshop maintenance windows, coupon manager, payment ledger, refunds, and CSV exports.

### 4. Distraction-Free Split-Card Authentication
- Full-viewport floating split-card design across `/login`, `/signup`, `/register`, and `/reset-password`.
- Vivid studio automotive imagery paired with a frosted client testimonial card, segmented `Sign In | Create Account` pill switcher (preserving `?redirect=` targets), Google-first OAuth, live **3-segment password strength meter**, friendly Firebase error translation, and awaited HTTP-only JWT session sync (`/api/jwt`).

### 5. Custom Inline Stripe Concierge Pass Checkout
- Embedded **Stripe Elements (`PaymentElement`)** styled dynamically to match Carola's **Nocturne** and **Day** themes with zero page redirect friction.
- Features the **Carola Digital Concierge Pass** card summarizing booking code, driver, itinerary, total USD amount, and encryption state.
- Backed by server-verified `PaymentIntent` creation (`/api/payments/create-intent`), dual verification (`/api/payments/verify` supporting both `payment_intent` and Checkout `session_id`), idempotent webhooks (`/api/payments/webhook`), Cash on Pickup fallback, and Admin refunds.

### 6. Real-Time Booking Integrity, Tracking & Invoices
- **Server-side pricing & overlap lock** preventing double bookings against both confirmed rentals and scheduled workshop maintenance windows.
- **24-hour self-service cancellation & reschedule policy** enforced on the server.
- **Privacy-gated live trip tracking** via Leaflet + OpenStreetMap with browser Geolocation transmitter and clearly labelled demo simulation.
- **Instant itemized PDF invoices** generated via `jsPDF`.

---

## Visual Showcase

| Nocturne Grand Tourer Studio | Executive SUV Monolith |
| :---: | :---: |
| <img src="./public/images/studio/gt-coupe-hero.jpg" alt="Carola Grand Tourer Studio" width="100%" /> | <img src="./public/images/studio/suv-monolith-hero.jpg" alt="Carola Executive SUV Studio" width="100%" /> |

---

## Tech Stack

| Layer | Technologies |
| --- | --- |
| **Framework & Language** | Next.js 15.5 (App Router), React 19.1, TypeScript 5.8 |
| **Styling & Motion** | Tailwind CSS 3.4, CSS Custom Properties, Framer Motion 15, GSAP 3.15 + ScrollTrigger |
| **3D Graphics** | Three.js 0.187, `GLTFLoader`, `DRACOLoader` (local WASM), `OrbitControls`, custom PMREM studio |
| **Payments** | Stripe Node SDK 23, `@stripe/stripe-js`, `@stripe/react-stripe-js` (`PaymentElement`) |
| **Auth & Security** | Firebase Authentication, Google X.509 RS256 ID token verification, HTTP-only JWT cookies, Zod 4, Rate Limiting |
| **Database & Media** | MongoDB Atlas driver 6, Cloudinary (public fleet & signed private licence vault) |
| **Maps, Charts & PDF** | Leaflet 1.9 + OpenStreetMap, Chart.js 4 / `react-chartjs-2`, `jsPDF` 4, `lucide-react` |

---

## Project Architecture

```text
car-rental-client/
├── docs/
│   └── carola-banner.png                 # GitHub showcase banner
├── public/
│   ├── brand/                            # Carola SVG marks & logos
│   ├── draco/                            # Local Draco WASM decoders
│   ├── images/studio/                    # Unbranded studio automotive photography
│   └── models/
│       ├── ferrari.glb                   # Primary photorealistic 3D model (Draco)
│       └── ferrari_ao.png                # Contact ambient occlusion shadow map
└── src/
    ├── app/
    │   ├── page.tsx                      # Editorial 3D Showroom Homepage
    │   ├── fleet/, chauffeur/, offers/, locations/, compare/, faq/, contact/
    │   ├── book/[carId]/                 # 4-step Booking Wizard + Inline Stripe Concierge
    │   ├── booking/[id]/confirmation/    # Receipt & dual Stripe verification
    │   ├── login/, signup/, register/, reset-password/
    │   ├── account/, admin/, myBooking/, myCar/, addCar/, updateCar/
    │   └── api/                          # Auth, Cars, Bookings, Payments, Tracking, Admin
    ├── components/
    │   ├── AppShell.tsx                  # Storefront / Auth / Dashboard layout router
    │   ├── auth/AuthLayoutShell.tsx      # Full-viewport split-card auth shell
    │   ├── booking/StripeConciergeCheckout.tsx
    │   ├── dashboard/DashboardShell.tsx  # Dedicated sticky sidebar workspace shell
    │   ├── fleet/                        # FleetCatalog, CarDetailView, Orbit3DViewer
    │   ├── home/                         # Hero3DStage, HeroBookingDock, HomeMotionShowcase
    │   ├── tracking/                     # BookingTimeline, LiveTripMap
    │   └── ui/                           # SpotlightSurface, CarCard, ThemeToggle, Inputs, Modal
    ├── lib/
    │   ├── three-car-studio.ts           # Theme-aware PMREM studio, floor & Ferrari loader
    │   ├── pricing.ts                    # Server pricing, overlap locks & promo codes
    │   ├── stripe.ts, mongodb.ts, auth.ts, firebase-errors.ts, invoice-pdf.ts
    └── providers/                        # AuthProvider, ThemeProvider, SavedCompareProvider
```

---

## Built-In Promo Codes (Server-Verified)

| Code | Discount | Rule |
| --- | --- | --- |
| `NOCTURNE10` | **10% off** | Any duration, self-drive or chauffeur |
| `ATELIER10` | **10% off** | Welcome privilege, any duration |
| `WEEKEND15` | **15% off** | Minimum 3 rental days |
| `CHAUFFEUR20` | **\$20 off** | Chauffeur-driven bookings |
| `CHAUFFEUR50` | **\$50 off** | Chauffeur-driven itineraries |

---

## Local Development Setup

### 1. Clone & Install

```bash
git clone https://github.com/Takmim00/Car-rental.git
cd Car-rental-client   # or the Next.js project root directory
npm install
```

### 2. Configure Environment Variables

Create a `.env.local` file (gitignored) based on [`.env.example`](./.env.example):

| Variable | Required | Description |
| --- | :---: | --- |
| `NEXT_PUBLIC_FIREBASE_API_KEY` | Yes | Firebase Web SDK API key |
| `NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN` | Yes | Firebase Auth domain |
| `NEXT_PUBLIC_FIREBASE_PROJECT_ID` | Yes | Firebase Project ID (verified server-side) |
| `NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET` | Yes | Firebase storage bucket |
| `NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID` | Yes | Firebase messaging sender ID |
| `NEXT_PUBLIC_FIREBASE_APP_ID` | Yes | Firebase app ID |
| `DB_USER`, `DB_PASS` *(or `MONGODB_URI`)* | Yes | MongoDB Atlas credentials |
| `SECRET_KEY` | Yes | HMAC secret for signing HTTP-only JWT session cookies |
| `STRIPE_SECRET_KEY` | Stripe | Secret key (`sk_test_...` / `sk_live_...`) |
| `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY` | Stripe | Publishable key (`pk_test_...` / `pk_live_...`) |
| `STRIPE_WEBHOOK_SECRET` | Optional | Webhook signing secret (`whsec_...`) for `/api/payments/webhook` |
| `NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME` | Uploads | Cloudinary cloud name |
| `NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET` | Uploads | Unsigned preset for vehicle gallery uploads |
| `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET` | Optional | Server-signed private driving licence vault |
| `ADMIN_EMAILS` | Optional | Comma-separated email(s) auto-promoted to `admin` role |
| `RESEND_API_KEY`, `EMAIL_FROM` | Optional | Live transactional booking emails via Resend |
| `NEXT_PUBLIC_APP_URL` | Optional | Canonical origin for `sitemap.xml` |

### 3. Available Scripts

```bash
npm run dev         # Start local development server at http://localhost:3000
npm run typecheck   # Run TypeScript strict check (tsc --noEmit)
npm run lint        # Run ESLint
npm run build       # Create optimized production build (55 routes)
npm run start       # Serve production build locally
```

---

## Vercel Deployment Checklist

1. Connect the GitHub repository (`main` branch) to Vercel with the Next.js app directory as Root Directory.
2. Add all required `.env.local` keys in **Project Settings → Environment Variables** (`Production` & `Preview`).
3. Ensure `STRIPE_SECRET_KEY` and `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY` are configured for live online payments.
4. *(Optional)* Point a Stripe webhook endpoint to `https://<your-domain>/api/payments/webhook` and set `STRIPE_WEBHOOK_SECRET`.

---

## Assets & Attribution

All custom branding, studio photography, 3D models, fonts, and referenced UI component patterns are documented with full attribution and licences in [`ASSETS.md`](./ASSETS.md).

- **`public/models/ferrari.glb` & `public/models/ferrari_ao.png`**: Originally created by `vicent091036` (Sketchfab), distributed via `mrdoob/three.js` under **Creative Commons Attribution 4.0 (CC BY 4.0)**. Used as an illustrative technology study; no affiliation with or endorsement by Ferrari.
- **UI Patterns**: Adapted from open community components on [21st.dev](https://21st.dev) (`Spotlight` & `Bento Grid`) using Carola's native design tokens.

---

<div align="center">
  <sub>Built with precision · Deployed on <a href="https://carola-ten.vercel.app/">Vercel</a></sub>
</div>
