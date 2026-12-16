"use client";

import { Search } from "lucide-react";
import { useMemo, useState } from "react";
import { EmptyState, Input } from "@/components/ui";

interface FaqItem {
  category: string;
  q: string;
  a: string;
}

const FAQ_ITEMS: FaqItem[] = [
  {
    category: "Booking & Pricing",
    q: "Do I need an account just to browse vehicles and see prices?",
    a: "No. Guests can browse the entire fleet, inspect specs, view the live availability calendar, and see the itemized price breakdown before signing in.",
  },
  {
    category: "Booking & Pricing",
    q: "Are there any hidden airport, cleaning, or service fees?",
    a: "Never. Daily rate, optional add-ons, chauffeur fees, discounts, taxes, and any refundable security hold are broken down line by line before payment.",
  },
  {
    category: "Insurance & Deposit",
    q: "What coverage is included in the standard daily rate?",
    a: "Every booking includes comprehensive third-party and collision coverage with a standard deductible. You can upgrade to Zero-Deductible Waiver in Step 2 of booking.",
  },
  {
    category: "Insurance & Deposit",
    q: "When is the refundable security hold released?",
    a: "Security holds are released within 24–48 hours after vehicle inspection upon return.",
  },
  {
    category: "Licences",
    q: "How is my driving licence stored and verified?",
    a: "Driving licences are uploaded privately using server-signed authenticated storage and accessed solely by verification administrators for your active booking.",
  },
  {
    category: "Payments & Refunds",
    q: "Can I pay in cash on pickup instead of by card?",
    a: "Yes. Both Stripe Checkout (card, Apple Pay, Google Pay) and Cash on Pickup at our verified hubs are supported.",
  },
  {
    category: "Payments & Refunds",
    q: "What is the cancellation and reschedule policy?",
    a: "Cancellations or date modifications made at least 24 hours before pickup incur zero penalty. Refunds are issued directly back to your Stripe payment method.",
  },
  {
    category: "Chauffeur & Tracking",
    q: "Who can view the live trip map during my rental?",
    a: "Only the customer who owns the booking and authorized Carola dispatch admins can view trip location — and strictly while the trip status is active.",
  },
];

const CATEGORIES = [
  "All",
  "Booking & Pricing",
  "Insurance & Deposit",
  "Licences",
  "Payments & Refunds",
  "Chauffeur & Tracking",
];

export default function FaqExplorer() {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("All");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return FAQ_ITEMS.filter((item) => {
      const catMatch = category === "All" || item.category === category;
      const textMatch =
        !q ||
        item.q.toLowerCase().includes(q) ||
        item.a.toLowerCase().includes(q);
      return catMatch && textMatch;
    });
  }, [category, query]);

  return (
    <div className="space-y-8">
      <div className="grid grid-cols-1 items-end gap-4 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <Input
            label="Search Answers"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Deposit, Stripe, licence, chauffeur..."
            leftIcon={<Search className="h-4 w-4" />}
          />
        </div>
        <div className="flex flex-wrap gap-2 lg:col-span-7 lg:justify-end">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={`border px-3.5 py-2 font-mono text-[10px] uppercase tracking-[0.12em] transition-colors ${
                category === cat
                  ? "border-ember bg-ember text-white"
                  : "border-hairline bg-surface text-silver hover:border-border-strong hover:text-ink"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          eyebrow="No Match"
          title="No Matching Answers"
          description="Try clearing your search filter or message Carola Concierge directly."
        />
      ) : (
        <div className="divide-y divide-hairline border-y border-hairline bg-surface">
          {filtered.map((item) => (
            <details key={item.q} className="group px-6 py-5">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4">
                <div>
                  <span className="block font-mono text-[10px] uppercase tracking-[0.12em] text-ember-text">
                    {item.category}
                  </span>
                  <span className="mt-1 block text-base font-medium text-ink">
                    {item.q}
                  </span>
                </div>
                <span className="font-mono text-sm text-ember-text transition-transform group-open:rotate-45">
                  +
                </span>
              </summary>
              <p className="mt-3 max-w-3xl text-sm leading-relaxed text-silver">
                {item.a}
              </p>
            </details>
          ))}
        </div>
      )}
    </div>
  );
}
