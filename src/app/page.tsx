import { ArrowRight } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import Hero3DStage from "@/components/home/Hero3DStage";
import HeroBookingDock from "@/components/home/HeroBookingDock";
import { CarCard, type CarCardVehicle } from "@/components/ui";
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
  },
  {
    code: "02 / SILHOUETTE",
    title: "Executive SUV",
    desc: "Elevated ground clearance with acoustic glazing for up to five passengers.",
    href: "/fleet?category=Executive+SUV",
  },
  {
    code: "03 / SERVICE",
    title: "Private Chauffeur",
    desc: "Vetted uniformed drivers, flight-tracked airport arrivals, and live trip links.",
    href: "/chauffeur",
  },
  {
    code: "04 / POWERTRAIN",
    title: "City & Electric",
    desc: "Nimble daily drivers and pre-charged zero-emission rides across urban hubs.",
    href: "/fleet",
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
      {/* 1. Cinematic 3D Scroll Hero */}
      <section className="relative flex min-h-[680px] flex-col justify-between overflow-hidden border-b border-hairline bg-[#0D0E10] lg:min-h-[760px]">
        <div className="absolute inset-0">
          <Hero3DStage />
        </div>

        {/* Spacer above editorial headline */}
        <div className="h-16 sm:h-24" aria-hidden="true" />

        <div className="relative z-10 grid grid-cols-1 items-end gap-8 px-4 pb-8 pt-24 sm:px-8 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#E05A42]">
              Private Garage Collection
            </p>
            <h1 className="mt-3 font-display text-5xl leading-[0.94] tracking-[-0.02em] text-[#F4F2EE] sm:text-7xl lg:text-[84px]">
              Private Grand Touring,
              <br />
              <em className="text-[#A6ABB4]">Ready Tonight.</em>
            </h1>
          </div>

          <div className="border-l border-[#25282E] pl-5 lg:col-span-5">
            <p className="max-w-md text-sm leading-relaxed text-[#A6ABB4] sm:text-base">
              Hand-inspected coupés, SUVs, and chauffeur-ready vehicles. Guest
              browsing, live date locks, and transparent USD pricing from the
              first click.
            </p>
            <div className="mt-5 flex flex-wrap gap-3">
              <Link
                href="/fleet"
                className="inline-flex items-center gap-2 border border-[#3A3F48] bg-[#15171A]/90 px-5 py-2.5 font-mono text-[11px] uppercase tracking-[0.12em] text-[#F4F2EE] transition-colors hover:border-ember"
              >
                <span>Explore Fleet</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
              <Link
                href="/chauffeur"
                className="inline-flex items-center gap-2 px-4 py-2.5 font-mono text-[11px] uppercase tracking-[0.12em] text-[#A6ABB4] hover:text-[#F4F2EE]"
              >
                Chauffeur Tiers →
              </Link>
            </div>
          </div>
        </div>

        <HeroBookingDock />
      </section>

      {/* 2. Featured Fleet (Asymmetric 7/5 Layout) */}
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
            className="inline-flex items-center gap-2 border border-hairline bg-surface px-5 py-2.5 font-mono text-[11px] uppercase tracking-[0.12em] text-ink transition-colors hover:border-border-strong"
          >
            <span>View Full Fleet</span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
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

      {/* 3. Categories by Silhouette */}
      <section className="grid grid-cols-1 border-b border-hairline sm:grid-cols-2 lg:grid-cols-4">
        {CATEGORIES.map((cat) => (
          <Link
            key={cat.title}
            href={cat.href}
            className="group border-b border-hairline bg-surface p-7 transition-colors hover:bg-surface-2 sm:border-r lg:border-b-0 last:border-r-0"
          >
            <div className="font-mono text-[10px] uppercase tracking-[0.14em] text-muted">
              {cat.code}
            </div>
            <h3 className="mt-4 font-display text-3xl text-ink group-hover:text-ember-text">
              {cat.title}
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-silver">
              {cat.desc}
            </p>
          </Link>
        ))}
      </section>

      {/* 4. How It Works */}
      <section className="border-b border-hairline">
        <div className="border-b border-hairline px-4 py-10 sm:px-8">
          <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-ember-text">
            02 / Concierge Protocol
          </p>
          <h2 className="mt-2 font-display text-4xl text-ink">
            Four Steps From Garage to Key
          </h2>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3">
          {PROTOCOL_STEPS.map((item) => (
            <div
              key={item.step}
              className="border-b border-hairline p-7 lg:border-b-0 lg:border-r last:border-r-0 sm:p-8"
            >
              <div className="font-mono text-[11px] uppercase tracking-[0.14em] text-ember-text">
                {item.step}
              </div>
              <h3 className="mt-3 text-lg font-medium text-ink">
                {item.title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-silver">
                {item.desc}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* 5. Seasonal Privilege & Home FAQ */}
      <section className="grid grid-cols-1 lg:grid-cols-12">
        <div className="flex flex-col justify-between border-b border-hairline bg-surface p-8 lg:col-span-5 lg:border-b-0 lg:border-r">
          <div>
            <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-ember-text">
              03 / Member Privileges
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
            <div className="flex items-center justify-between border border-hairline bg-inset px-4 py-3">
              <div>
                <div className="font-mono text-xs font-medium text-ink">
                  NOCTURNE10
                </div>
                <div className="text-xs text-silver">
                  10% off all self-drive &amp; chauffeur bookings
                </div>
              </div>
              <Link
                href="/offers"
                className="font-mono text-[11px] uppercase tracking-[0.1em] text-ember-text hover:text-ink"
              >
                View Offers →
              </Link>
            </div>
          </div>
        </div>

        <div className="p-8 lg:col-span-7">
          <div className="flex items-center justify-between gap-4">
            <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-ember-text">
              04 / Common Questions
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
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-sm font-medium text-ink">
                  <span>{item.q}</span>
                  <span className="font-mono text-xs text-ember-text group-open:rotate-45 transition-transform">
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
