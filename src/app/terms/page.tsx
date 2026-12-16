import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Terms of Service | Carola",
  description:
    "Rental eligibility, 24-hour cancellation and reschedule rules, security deposits, and vehicle care obligations.",
};

const SECTIONS = [
  {
    id: "eligibility",
    title: "1. Driver Eligibility & Licence Verification",
    body: "Renters choosing self-drive must hold a valid, non-expired driving licence appropriate for the vehicle class and present government-issued identification at handover. Uploaded driving licence documents are reviewed privately prior to key release.",
  },
  {
    id: "pricing",
    title: "2. Server-Verified Pricing & Deposits",
    body: "All daily rates, chauffeur charges, optional waivers, promo codes, and taxes are calculated server-side in USD. Any refundable security hold is disclosed before payment and released within 24–48 hours after post-trip inspection.",
  },
  {
    id: "cancellation",
    title: "3. Cancellation & Reschedule Policy",
    body: "Bookings may be cancelled or rescheduled free of charge up to 24 hours before the scheduled pickup time. Cancellations inside 24 hours may incur a one-day reservation fee. Eligible Stripe refunds return to the original payment method.",
  },
  {
    id: "care",
    title: "4. Vehicle Use & Roadside Assistance",
    body: "Vehicles must remain within permitted geographic corridors unless written intercity clearance is recorded. Smoking inside vehicles and track use are strictly prohibited. 24/7 roadside assistance is included on all active bookings.",
  },
];

export default function TermsPage() {
  return (
    <div className="mx-auto max-w-[1440px] border-x border-hairline">
      <section className="border-b border-hairline px-6 py-12 sm:px-10">
        <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-ember-text">
          Legal · Updated December 2026
        </p>
        <h1 className="mt-3 font-display text-5xl text-ink sm:text-6xl">
          Terms of Rental &amp; Service
        </h1>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-12">
        <aside className="border-b border-hairline bg-surface p-6 sm:p-10 lg:col-span-4 lg:border-b-0 lg:border-r">
          <div className="font-mono text-[10px] uppercase tracking-[0.14em] text-muted">
            Index
          </div>
          <nav className="mt-4 space-y-2.5 text-sm">
            {SECTIONS.map((s) => (
              <a
                key={s.id}
                href={`#${s.id}`}
                className="block text-silver hover:text-ember-text"
              >
                {s.title}
              </a>
            ))}
          </nav>
        </aside>

        <div className="divide-y divide-hairline lg:col-span-8">
          {SECTIONS.map((s) => (
            <section key={s.id} id={s.id} className="p-6 sm:p-10">
              <h2 className="font-display text-3xl text-ink">{s.title}</h2>
              <p className="mt-3 text-sm leading-relaxed text-silver sm:text-base">
                {s.body}
              </p>
            </section>
          ))}
        </div>
      </div>
    </div>
  );
}
