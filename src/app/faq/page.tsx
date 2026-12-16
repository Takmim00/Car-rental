import type { Metadata } from "next";
import Link from "next/link";
import FaqExplorer from "@/components/faq/FaqExplorer";
import FaqAssistant from "@/components/support/FaqAssistant";

export const metadata: Metadata = {
  title: "Frequently Asked Questions | Carola",
  description:
    "Answers covering Carola bookings, server-verified pricing, deposits, private driving licences, Stripe & cash payments, and live tracking.",
};

export default function FaqPage() {
  return (
    <div className="mx-auto max-w-[1440px] border-x border-hairline">
      <section className="border-b border-hairline px-6 py-12 sm:px-10 sm:py-16">
        <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-ember-text">
          Knowledge Base
        </p>
        <div className="mt-3 flex flex-wrap items-end justify-between gap-4">
          <h1 className="font-display text-5xl leading-[0.96] text-ink sm:text-6xl">
            Clear Policies, <em className="text-silver">Plain Language.</em>
          </h1>
          <Link
            href="/contact"
            className="border border-hairline bg-surface px-4 py-2.5 font-mono text-[11px] uppercase tracking-[0.12em] text-ink hover:border-border-strong"
          >
            Ask Concierge →
          </Link>
        </div>
      </section>

      <section className="space-y-10 px-6 py-10 sm:px-10">
        <FaqAssistant />
        <FaqExplorer />
      </section>
    </div>
  );
}
