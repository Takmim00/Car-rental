import { ArrowRight, Check, ShieldCheck } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Private Chauffeur Service | Carola",
  description:
    "Uniformed vetted chauffeurs, flight-tracked airport tarmac transfers, and full-day executive hire across Dhaka and Chattogram.",
};

const TIERS = [
  {
    code: "TIER 01",
    name: "Airport Tarmac Transfer",
    rate: "$85 flat",
    duration: "Single Transfer · 60 min wait included",
    details:
      "Live flight tracking at Hazrat Shahjalal International Airport (DAC), meet-and-greet at arrivals, luggage assistance, and direct transfer to Gulshan, Banani, or Uttara.",
  },
  {
    code: "TIER 02",
    name: "Full-Day Executive",
    rate: "+$120 / day",
    duration: "Up to 10 Hours · 120 km urban allowance",
    details:
      "Dedicated multilingual chauffeur paired with any Carola executive saloon or SUV. Includes live GPS trip link for your household or travel coordinator.",
  },
  {
    code: "TIER 03",
    name: "Intercity Grand Tour",
    rate: "+$185 / day",
    duration: "Multi-Day · Unlimited highway schedule",
    details:
      "Long-distance bespoke itinerary covering Dhaka–Chattogram–Sylhet corridors with overnight chauffeur accommodation handled by Carola.",
  },
];

const PROTOCOL = [
  "Background-vetted, uniformed chauffeurs trained in defensive driving",
  "Cabin pre-cooled 20 minutes prior to pickup with mineral water & 5G Wi-Fi",
  "Live Leaflet/OSM trip telemetry shared exclusively with your booking",
  "Zero surge pricing; overtime and waiting allowances published upfront",
];

export default function ChauffeurPage() {
  return (
    <div className="mx-auto max-w-[1440px] border-x border-hairline">
      {/* Split Editorial Intro */}
      <section className="grid grid-cols-1 border-b border-hairline lg:grid-cols-12">
        <div className="flex flex-col justify-between border-b border-hairline p-6 sm:p-10 lg:col-span-6 lg:border-b-0 lg:border-r">
          <div>
            <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-ember-text">
              Chauffeur Division
            </p>
            <h1 className="mt-3 font-display text-5xl leading-[0.96] text-ink sm:text-6xl">
              Unhurried Arrival,{" "}
              <em className="text-silver">Every Hour.</em>
            </h1>
            <p className="mt-5 max-w-lg text-sm leading-relaxed text-silver sm:text-base">
              Whether stepping off a late-night international arrival or
              moving between boardrooms, Carola chauffeurs deliver calm,
              punctual ground logistics without friction.
            </p>
          </div>

          <div className="mt-8 flex flex-wrap gap-3">
            <Link
              href="/fleet?driver=chauffeur"
              className="inline-flex items-center gap-2 bg-ember px-5 py-3 font-mono text-[11px] font-medium uppercase tracking-[0.12em] text-white hover:bg-ember-hover"
            >
              <span>Book Chauffeur Vehicle</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
            <Link
              href="/contact"
              className="inline-flex items-center gap-2 border border-hairline bg-surface px-5 py-3 font-mono text-[11px] uppercase tracking-[0.12em] text-ink hover:border-border-strong"
            >
              Custom Corporate Retainer
            </Link>
          </div>
        </div>

        <div className="relative min-h-[300px] bg-inset lg:col-span-6">
          <img
            src="/images/studio/gt-cockpit-detail.jpg"
            alt="Luxury grand tourer cabin configured for chauffeur service"
            className="h-full w-full object-cover"
          />
        </div>
      </section>

      {/* Transparent Tiers Table */}
      <section className="border-b border-hairline">
        <div className="border-b border-hairline px-6 py-8 sm:px-10">
          <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-ember-text">
            Service Matrix
          </p>
          <h2 className="mt-2 font-display text-4xl text-ink">
            Published Chauffeur Rates
          </h2>
        </div>

        <div className="divide-y divide-hairline">
          {TIERS.map((tier) => (
            <div
              key={tier.code}
              className="grid grid-cols-1 items-start gap-6 p-6 sm:p-10 lg:grid-cols-12"
            >
              <div className="lg:col-span-3">
                <div className="font-mono text-[10px] uppercase tracking-[0.14em] text-muted">
                  {tier.code}
                </div>
                <h3 className="mt-1.5 font-display text-3xl text-ink">
                  {tier.name}
                </h3>
              </div>
              <div className="lg:col-span-6">
                <div className="font-mono text-xs uppercase tracking-[0.08em] text-silver">
                  {tier.duration}
                </div>
                <p className="mt-2 text-sm leading-relaxed text-silver">
                  {tier.details}
                </p>
              </div>
              <div className="flex items-center justify-between lg:col-span-3 lg:flex-col lg:items-end">
                <div className="font-mono text-2xl font-medium tabular-nums text-ink">
                  {tier.rate}
                </div>
                <Link
                  href="/fleet?driver=chauffeur"
                  className="mt-2 font-mono text-[11px] uppercase tracking-[0.12em] text-ember-text hover:text-ink"
                >
                  Select Vehicle →
                </Link>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Protocol Checklist */}
      <section className="grid grid-cols-1 lg:grid-cols-12">
        <div className="border-b border-hairline bg-surface p-6 sm:p-10 lg:col-span-5 lg:border-b-0 lg:border-r">
          <div className="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.14em] text-ember-text">
            <ShieldCheck className="h-4 w-4" aria-hidden="true" />
            <span>Standard of Care</span>
          </div>
          <h2 className="mt-3 font-display text-4xl text-ink">
            What Every Chauffeur Trip Includes
          </h2>
        </div>

        <div className="divide-y divide-hairline lg:col-span-7">
          {PROTOCOL.map((line) => (
            <div key={line} className="flex items-start gap-4 px-6 py-5 sm:px-10">
              <Check
                className="mt-0.5 h-4 w-4 shrink-0 text-status-success"
                aria-hidden="true"
              />
              <span className="text-sm text-ink">{line}</span>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
