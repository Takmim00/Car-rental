import { ArrowRight } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import CopyCouponButton from "@/components/offers/CopyCouponButton";
import { SpotlightSurface } from "@/components/ui";

export const metadata: Metadata = {
  title: "Seasonal Offers & Privilege Codes | Carola",
  description:
    "Transparent seasonal rental privileges and promo codes verifiable directly on Carola checkout.",
};

const OFFERS = [
  {
    code: "NOCTURNE10",
    discount: "10% OFF",
    title: "Winter Night-Garage Privilege",
    validity: "Valid through March 31, 2027 · Minimum 2 rental days",
    terms:
      "Applies automatically to base vehicle rate for both self-drive and chauffeur bookings across all hubs.",
  },
  {
    code: "WEEKEND15",
    discount: "15% OFF",
    title: "Extended Weekend Grand Tour",
    validity: "Fri–Mon pickups · 3+ consecutive days",
    terms:
      "Ideal for out-of-city grand touring. Includes 24-hour complimentary reschedule prior to dispatch.",
  },
  {
    code: "CHAUFFEUR20",
    discount: "$20 OFF",
    title: "First Airport Chauffeur Arrival",
    validity: "Hazrat Shahjalal Airport (DAC) transfers & chauffeur tiers",
    terms:
      "Single-use discount on any booking configured with a vetted Carola chauffeur.",
  },
];

export default function OffersPage() {
  return (
    <div className="mx-auto max-w-[1440px] border-x border-hairline">
      <section className="border-b border-hairline px-6 py-12 sm:px-10 sm:py-16">
        <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-ember-text">
          Privilege Ledger
        </p>
        <h1 className="mt-3 font-display text-5xl leading-[0.96] text-ink sm:text-6xl">
          Seasonal Offers,{" "}
          <em className="text-silver">Server-Verified.</em>
        </h1>
        <p className="mt-4 max-w-xl text-sm leading-relaxed text-silver">
          Every code below is validated on our server and applied cleanly in your
          price breakdown before payment — no bait-and-switch surcharges.
        </p>
      </section>

      <section className="divide-y divide-hairline">
        {OFFERS.map((offer) => (
          <SpotlightSurface
            key={offer.code}
            size={380}
            className="bg-surface transition-colors hover:bg-surface-2/40"
          >
            <article className="grid grid-cols-1 items-center gap-6 px-6 py-8 sm:px-10 lg:grid-cols-12">
              <div className="lg:col-span-3">
                <span className="inline-block border border-ember bg-ember-subtle px-3 py-1 font-mono text-xs font-medium uppercase tracking-[0.12em] text-ember-text">
                  {offer.discount}
                </span>
                <div className="mt-3 font-mono text-2xl font-medium text-ink">
                  {offer.code}
                </div>
              </div>

              <div className="lg:col-span-6">
                <h2 className="font-display text-3xl text-ink">{offer.title}</h2>
                <div className="mt-1 font-mono text-[11px] uppercase tracking-[0.08em] text-muted">
                  {offer.validity}
                </div>
                <p className="mt-3 text-sm leading-relaxed text-silver">
                  {offer.terms}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3 lg:col-span-3 lg:justify-end">
                <CopyCouponButton code={offer.code} />
                <Link
                  href="/fleet"
                  className="cta-shimmer inline-flex items-center gap-1.5 bg-ember px-4 py-2 font-mono text-[11px] uppercase tracking-[0.12em] text-white hover:bg-ember-hover"
                >
                  <span>Apply to Fleet</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              </div>
            </article>
          </SpotlightSurface>
        ))}
      </section>
    </div>
  );
}
