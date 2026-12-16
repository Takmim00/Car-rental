import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Privacy Policy | Carola",
  description:
    "How Carola handles authentication cookies, private driving licence documents, payment verification, and trip-only GPS telemetry.",
};

const SECTIONS = [
  {
    id: "data",
    title: "1. Account & Reservation Data",
    body: "We store your name, email address, contact number, and booking history strictly to fulfill vehicle reservations, issue PDF invoices, and deliver transactional status updates.",
  },
  {
    id: "documents",
    title: "2. Private Driving Licence Storage",
    body: "Driving licence images are uploaded using server-signed authenticated assets and never placed in public directories. Only the document owner and authorized verification admins can access them.",
  },
  {
    id: "payments",
    title: "3. Payment Processing",
    body: "Card payments are processed directly through Stripe Checkout. Carola never stores raw card numbers or CVV codes; we retain only server-verified Stripe session and intent identifiers for receipts and refunds.",
  },
  {
    id: "telemetry",
    title: "4. Trip-Only GPS Visibility",
    body: "When active trip tracking is enabled, live coordinates are recorded strictly during the active trip window and shared exclusively with the booking's verified customer and Carola operations admins.",
  },
];

export default function PrivacyPage() {
  return (
    <div className="mx-auto max-w-[1440px] border-x border-hairline">
      <section className="border-b border-hairline px-6 py-12 sm:px-10">
        <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-ember-text">
          Privacy · Updated December 2026
        </p>
        <h1 className="mt-3 font-display text-5xl text-ink sm:text-6xl">
          Privacy &amp; Data Protection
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
