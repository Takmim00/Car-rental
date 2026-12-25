import { ArrowRight, Compass, Shield, UserCheck, Zap } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import Hero3DStage from "@/components/home/Hero3DStage";
import HeroBookingDock from "@/components/home/HeroBookingDock";
import {
  AtelierBentoSection,
  ClientChroniclesSection,
  HeroEditorialContent,
  TelemetryTrustStrip,
} from "@/components/home/HomeMotionShowcase";
import {
  CarCard,
  SpotlightSurface,
  type CarCardVehicle,
} from "@/components/ui";
import { getCarsCollection } from "@/lib/mongodb";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Carola — Private Luxury Car Rental & Chauffeur Service",
  description:
    "Reserve inspected grand tourers, executive SUVs, and chauffeur-driven saloons with transparent daily pricing and zero hidden fees.",
};

const FALLBACK_CARS: CarCardVehicle[] = [
  {
    _id: "showcase-aurelia",
    carModel: "Aurelia GT Coupé",
    category: "Grand Tourer",
    dailyRentalPrice: 240,
    availability: "Available",
    powerHp: 510,
    transmission: "8-Speed DCT",
    fuel: "Hybrid",
    seats: 4,
    description: "Sculpted aluminum grand tourer for composed highway velocity.",
    images: ["/images/studio/gt-coupe-hero.jpg"],
    location: "Gulshan Hub, Dhaka",
    bookingCount: 0,
    dateAdded: "2026-11-01T10:00:00.000Z",
  },
  {
    _id: "showcase-valkyr",
    carModel: "Valkyr S8 Shooting Brake",
    category: "Executive SUV",
    dailyRentalPrice: 230,
    availability: "Available",
    powerHp: 460,
    transmission: "Automatic",
    fuel: "Twin-Turbo",
    seats: 5,
    description: "Acoustic cabin isolation with spacious touring luggage capacity.",
    images: ["/images/studio/suv-monolith-hero.jpg"],
    location: "Banani Hub, Dhaka",
    bookingCount: 0,
    dateAdded: "2026-11-10T10:00:00.000Z",
  },
];

async function getFeaturedCars(): Promise<CarCardVehicle[]> {
  try {
    const col = await getCarsCollection();
    const docs = await col
      .find({
        visibility: { $nin: ["hidden", "archived"] },
      })
      .sort({ dateAdded: -1 })
      .limit(6)
      .toArray();

    if (!docs || docs.length === 0) {
      return FALLBACK_CARS;
    }

    return docs.map((doc) => ({
      _id: String(doc._id),
      carModel: String(doc.carModel || "Carola Vehicle"),
      carType: doc.carType ? String(doc.carType) : undefined,
      category: doc.category ? String(doc.category) : undefined,
      dailyRentalPrice: doc.dailyRentalPrice ?? 0,
      availability: String(doc.availability || "Available"),
      vehicleRegNumber: doc.vehicleRegNumber
        ? String(doc.vehicleRegNumber)
        : undefined,
      features: doc.features ? String(doc.features) : undefined,
      description: String(doc.description || ""),
      images: Array.isArray(doc.images) ? doc.images.map(String) : [],
      location: String(doc.location || "Dhaka Hub"),
      bookingCount: Number(doc.bookingCount || 0),
      dateAdded: String(doc.dateAdded || new Date().toISOString()),
    }));
  } catch {
    return FALLBACK_CARS;
  }
}

const CATEGORIES = [
  {
    code: "01 / SILHOUETTE",
    title: "Grand Tourer",
    desc: "Long-wheelbase coupés engineered for poised coastal and intercity travel.",
    href: "/fleet?category=Grand+Tourer",
    icon: Compass,
  },
  {
    code: "02 / SILHOUETTE",
    title: "Executive SUV",
    desc: "Elevated ground clearance with acoustic glazing for up to five passengers.",
    href: "/fleet?category=Executive+SUV",
    icon: Shield,
  },
  {
    code: "03 / SERVICE",
    title: "Private Chauffeur",
    desc: "Vetted uniformed drivers, flight-tracked airport arrivals, and live trip links.",
    href: "/chauffeur",
    icon: UserCheck,
  },
  {
    code: "04 / POWERTRAIN",
    title: "City & Electric",
    desc: "Nimble daily drivers and pre-charged zero-emission rides across urban hubs.",
    href: "/fleet",
    icon: Zap,
  },
];

const PROTOCOL_STEPS = [
  {
    step: "STEP 01 · SELECT",
    title: "Real-Time Date Lock",
    desc: "Check live calendar availability without creating an account. Every daily rate, deposit, and coverage item is displayed upfront.",
  },
  {
    step: "STEP 02 · CONFIGURE",
    title: "Self-Drive or Chauffeur",
    desc: "Choose doorstep delivery, optional zero-deductible cover, and upload your driving licence privately in under four steps.",
  },
  {
    step: "STEP 03 · TRACK",
    title: "Verified Handover & Map",
    desc: "Settle securely via Stripe or Cash on Pickup. Follow live vehicle status from confirmation through safe return.",
  },
];

const HOME_FAQS = [
  {
    q: "Can I browse the fleet and check total rental prices before logging in?",
    a: "Yes. Every vehicle profile, live availability calendar, and itemized cost breakdown is open to guests with no hidden fees.",
  },
  {
    q: "How does Carola prevent double bookings?",
    a: "Our reservation engine checks date-range intersections against confirmed bookings and scheduled maintenance windows on the server before locking a booking.",
  },
  {
    q: "What payment methods and cancellation terms apply?",
    a: "Pay online with Stripe Checkout (cards, Apple Pay, Google Pay) or choose Cash on Pickup. Cancellations or reschedules made at least 24 hours before pickup are free.",
  },
];

export default async function HomePage() {
  const cars = await getFeaturedCars();
  const flagshipCar = cars[0];
  const stackedCars = cars.slice(1, 4);

  return (
    <div className="mx-auto max-w-[1440px] border-x border-hairline">
      {/* 1. Photorealistic 3D Showroom Hero */}
      <section className="relative flex min-h-[600px] flex-col justify-between overflow-hidden border-b border-hairline bg-canvas lg:min-h-[690px]">
        <div className="absolute inset-0">
          <Hero3DStage />
        </div>

        {/* Dedicated showcase window so the 3D car sits unobstructed above the headline */}
        <div className="pointer-events-none h-56 sm:h-64 lg:h-72" aria-hidden="true" />

        <HeroEditorialContent />

        <HeroBookingDock />
      </section>

      {/* 2. Telemetry & Trust Metric Strip */}
      <TelemetryTrustStrip />

      {/* 3. Featured Fleet (Asymmetric 7/5 Layout) */}
      <section className="border-b border-hairline">
        <div className="flex flex-col items-start justify-between gap-4 border-b border-hairline px-4 py-12 sm:flex-row sm:items-end sm:px-8">
          <div>
            <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-ember-text">
              01 / Curated Fleet
            </p>
            <h2 className="mt-2 font-display text-4xl text-ink sm:text-5xl">
              Inspected &amp; Ready for Dispatch
            </h2>
          </div>
          <Link
            href="/fleet"
            className="group inline-flex items-center gap-2 border border-hairline bg-surface px-5 py-2.5 font-mono text-[11px] uppercase tracking-[0.12em] text-ink transition-colors hover:border-border-strong"
          >
            <span>View Full Fleet</span>
            <ArrowRight
              className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5"
              aria-hidden="true"
            />
          </Link>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12">
          {flagshipCar && (
            <div className="border-b border-hairline lg:col-span-7 lg:border-b-0 lg:border-r">
              <CarCard
                car={flagshipCar}
                variant="flagship"
                href={`/fleet/${flagshipCar._id}`}
                className="h-full border-0"
              />
            </div>
          )}

          <div className="flex flex-col lg:col-span-5">
            {stackedCars.map((car) => (
              <CarCard
                key={car._id}
                car={car}
                variant="row"
                href={`/fleet/${car._id}`}
              />
            ))}
            <div className="flex flex-1 items-center justify-between bg-inset px-6 py-5">
              <span className="font-mono text-[11px] uppercase tracking-[0.12em] text-silver">
                Compare Specifications Side-by-Side
              </span>
              <Link
                href="/fleet"
                className="font-mono text-[11px] uppercase tracking-[0.12em] text-ember-text hover:text-ink"
              >
                Open Catalog →
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 4. Asymmetric Platform Capabilities Bento Grid (21st.dev adapted) */}
      <AtelierBentoSection />

      {/* 5. Categories by Silhouette */}
      <section className="grid grid-cols-1 border-b border-hairline sm:grid-cols-2 lg:grid-cols-4">
        {CATEGORIES.map((cat) => {
          const Icon = cat.icon;
          return (
            <SpotlightSurface
              key={cat.title}
              size={300}
              className="border-b border-hairline bg-surface sm:border-r lg:border-b-0 lg:last:border-r-0"
            >
              <Link
                href={cat.href}
                className="group flex h-full flex-col justify-between p-7 transition-colors hover:bg-surface-2/60"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-muted">
                      {cat.code}
                    </span>
                    <span className="flex h-8 w-8 items-center justify-center border border-hairline bg-inset text-ember-text transition-colors group-hover:border-ember">
                      <Icon className="h-4 w-4" aria-hidden="true" />
                    </span>
                  </div>
                  <h3 className="mt-5 font-display text-3xl text-ink transition-colors group-hover:text-ember-text">
                    {cat.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-silver">
                    {cat.desc}
                  </p>
                </div>

                <div className="mt-6 inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.14em] text-silver transition-colors group-hover:text-ember-text">
                  <span>Explore Class</span>
                  <ArrowRight
                    className="h-3 w-3 transition-transform duration-200 group-hover:translate-x-1"
                    aria-hidden="true"
                  />
                </div>
              </Link>
            </SpotlightSurface>
          );
        })}
      </section>

      {/* 6. Concierge Protocol (Three Steps) */}
      <section className="border-b border-hairline">
        <div className="border-b border-hairline px-4 py-10 sm:px-8">
          <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-ember-text">
            03 / Concierge Protocol
          </p>
          <h2 className="mt-2 font-display text-4xl text-ink">
            Three Steps From Garage to Key
          </h2>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3">
          {PROTOCOL_STEPS.map((item) => (
            <SpotlightSurface
              key={item.step}
              size={320}
              className="border-b border-hairline bg-surface p-7 sm:p-8 lg:border-b-0 lg:border-r lg:last:border-r-0"
            >
              <div className="inline-flex border border-ember/30 bg-ember-subtle px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.14em] text-ember-text">
                {item.step}
              </div>
              <h3 className="mt-4 font-display text-2xl text-ink">
                {item.title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-silver">
                {item.desc}
              </p>
            </SpotlightSurface>
          ))}
        </div>
      </section>

      {/* 7. Client Chronicles (Testimonials) */}
      <ClientChroniclesSection />

      {/* 8. Seasonal Privilege & Home FAQ */}
      <section className="grid grid-cols-1 lg:grid-cols-12">
        <SpotlightSurface
          size={400}
          className="flex flex-col justify-between border-b border-hairline bg-surface p-8 lg:col-span-5 lg:border-b-0 lg:border-r"
        >
          <div>
            <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-ember-text">
              05 / Member Privileges
            </p>
            <h2 className="mt-2 font-display text-4xl text-ink">
              Seasonal Privileges &amp; Transparent Rates
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-silver">
              Apply verified promo codes directly during booking. Comprehensive
              coverage and 24/7 roadside assistance are included as standard.
            </p>
          </div>

          <div className="mt-8 space-y-3 border-t border-hairline pt-6">
            <div className="flex items-center justify-between gap-4 border border-hairline bg-inset px-4 py-3.5">
              <div>
                <div className="font-mono text-xs font-medium tracking-[0.1em] text-ink">
                  NOCTURNE10
                </div>
                <div className="mt-0.5 text-xs text-silver">
                  10% off all self-drive &amp; chauffeur bookings
                </div>
              </div>
              <Link
                href="/offers"
                className="shrink-0 font-mono text-[11px] uppercase tracking-[0.1em] text-ember-text hover:text-ink"
              >
                View Offers →
              </Link>
            </div>
          </div>
        </SpotlightSurface>

        <div className="p-8 lg:col-span-7">
          <div className="flex items-center justify-between gap-4">
            <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-ember-text">
              06 / Common Questions
            </p>
            <Link
              href="/faq"
              className="font-mono text-[11px] uppercase tracking-[0.12em] text-silver hover:text-ink"
            >
              Full FAQ →
            </Link>
          </div>

          <div className="mt-6 divide-y divide-hairline border-y border-hairline">
            {HOME_FAQS.map((item) => (
              <details key={item.q} className="group py-4">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-sm font-medium text-ink transition-colors hover:text-ember-text">
                  <span>{item.q}</span>
                  <span className="font-mono text-xs text-ember-text transition-transform group-open:rotate-45">
                    +
                  </span>
                </summary>
                <p className="mt-2.5 text-sm leading-relaxed text-silver">
                  {item.a}
                </p>
              </details>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
