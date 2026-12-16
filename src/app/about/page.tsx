import { ArrowRight } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "About Carola Private Garage | Carola",
  description:
    "How Carola maintains a private luxury fleet with 42-point inspections, transparent server-verified pricing, and real-time trip telemetry.",
};

const STANDARDS = [
  {
    num: "01",
    title: "42-Point Pre-Dispatch Audit",
    body: "Brakes, tread depth, cabin acoustics, battery state of health, and fluid integrity are logged prior to every handover.",
  },
  {
    num: "02",
    title: "Zero Hidden Line Items",
    body: "Comprehensive insurance, local taxes, and refundable security deposit rules are shown before you ever enter checkout.",
  },
  {
    num: "03",
    title: "Privacy-First Documents",
    body: "Driving licences are stored privately for verification only and never exposed in public buckets or client-side URLs.",
  },
];

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-[1440px] border-x border-hairline">
      <section className="grid grid-cols-1 border-b border-hairline lg:grid-cols-12">
        <div className="border-b border-hairline p-6 sm:p-10 lg:col-span-7 lg:border-b-0 lg:border-r">
          <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-ember-text">
            Atelier Manifesto
          </p>
          <h1 className="mt-3 font-display text-5xl leading-[0.95] text-ink sm:text-7xl">
            Built Like a Private{" "}
            <em className="text-silver">Engineering Garage.</em>
          </h1>
          <p className="mt-6 max-w-xl text-sm leading-relaxed text-silver sm:text-base">
            Carola was founded to eliminate the unpredictability of luxury
            ground rentals — opaque daily surcharges, unverified availability,
            and outdated booking paperwork. Every vehicle in our garage is
            maintained to manufacturer specification and dispatched with clear
            digital accountability.
          </p>
          <div className="mt-8">
            <Link
              href="/fleet"
              className="inline-flex items-center gap-2 bg-ember px-5 py-3 font-mono text-[11px] uppercase tracking-[0.12em] text-white hover:bg-ember-hover"
            >
              <span>Inspect the Fleet</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>
        </div>

        <div className="bg-inset lg:col-span-5">
          <img
            src="/images/studio/suv-monolith-hero.jpg"
            alt="Carola private concrete studio bay"
            className="h-full min-h-[300px] w-full object-cover"
          />
        </div>
      </section>

      <section className="grid grid-cols-1 lg:grid-cols-3">
        {STANDARDS.map((item) => (
          <div
            key={item.num}
            className="border-b border-hairline p-8 lg:border-b-0 lg:border-r last:border-r-0"
          >
            <div className="font-mono text-xs text-ember-text">{item.num}</div>
            <h2 className="mt-3 font-display text-3xl text-ink">
              {item.title}
            </h2>
            <p className="mt-2.5 text-sm leading-relaxed text-silver">
              {item.body}
            </p>
          </div>
        ))}
      </section>
    </div>
  );
}
