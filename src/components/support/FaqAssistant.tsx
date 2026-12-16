"use client";

import { MessageSquare, Send, Sparkles } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { Button, Input } from "@/components/ui";

interface PolicyAnswer {
  keywords: string[];
  topic: string;
  answer: string;
  linkHref?: string;
  linkLabel?: string;
}

const POLICY_KNOWLEDGE: PolicyAnswer[] = [
  {
    keywords: ["cancel", "refund", "reschedule", "24", "change", "modify"],
    topic: "Cancellation & Rescheduling (24-Hour Policy)",
    answer:
      "You can cancel or reschedule free of charge from your Client Dashboard up to 24 hours before pickup. Within 24 hours of pickup, please reach our concierge directly on WhatsApp or via the contact desk.",
    linkHref: "/account",
    linkLabel: "Manage Bookings",
  },
  {
    keywords: ["chauffeur", "driver", "120", "private"],
    topic: "Private Chauffeur Service",
    answer:
      "Any fleet vehicle can be paired with a vetted, bilingual Carola chauffeur for $120/day during Step 2 of booking or directly from the Car Details Price Ledger. Promo code CHAUFFEUR50 applies $50 off chauffeur itineraries.",
    linkHref: "/chauffeur",
    linkLabel: "Explore Chauffeur Service",
  },
  {
    keywords: ["stripe", "cash", "pay", "payment", "card", "invoice", "tax"],
    topic: "Payments, Stripe & Invoices",
    answer:
      "We accept both encrypted online card payments (Stripe Checkout, server-verified) and Cash/Card settlement upon inspection at our pickup hubs. Download itemized PDF invoices anytime inside your dashboard.",
    linkHref: "/fleet",
    linkLabel: "Browse Fleet Pricing",
  },
  {
    keywords: ["licence", "license", "document", "id", "passport", "verify"],
    topic: "Driving Licence Vault & Privacy",
    answer:
      "Upload your driving licence once in the Private Licence Vault inside /account. Files are stored privately using authenticated server-signed access—visible only to you and verified Carola coordinators.",
    linkHref: "/account?tab=documents",
    linkLabel: "Open Licence Vault",
  },
  {
    keywords: ["track", "gps", "location", "map", "trip"],
    topic: "Live Trip Tracking & Privacy",
    answer:
      "Once a trip enters Picked Up or On Trip status, live OpenStreetMap telemetry (from the driver's device or demo simulation) is strictly visible to that booking's customer and administrators.",
    linkHref: "/account",
    linkLabel: "View Active Trips",
  },
  {
    keywords: ["coupon", "promo", "discount", "offer", "code"],
    topic: "Active Privileges & Promo Codes",
    answer:
      "Active codes you can apply in Step 2 of checkout: ATELIER10 (10% off any booking), WEEKEND15 (15% off rentals of 3+ days), and CHAUFFEUR50 ($50 off chauffeur bookings).",
    linkHref: "/offers",
    linkLabel: "View Current Offers",
  },
];

const QUICK_PROMPTS = [
  "What is the cancellation rule?",
  "How much is a chauffeur?",
  "Can I pay cash at pickup?",
  "Where do I upload my driving licence?",
  "Are there active promo codes?",
];

export default function FaqAssistant() {
  const [query, setQuery] = useState("");
  const [messages, setMessages] = useState<
    { role: "user" | "assistant"; text: string; linkHref?: string; linkLabel?: string }[]
  >([
    {
      role: "assistant",
      text: "Ask me about cancellation rules, chauffeur rates, Stripe/cash payments, driving licences, live tracking, or active promo codes.",
    },
  ]);

  const answerQuestion = (rawQ: string) => {
    const clean = rawQ.trim();
    if (!clean) return;
    const lower = clean.toLowerCase();

    const scored = POLICY_KNOWLEDGE.map((item) => ({
      item,
      score: item.keywords.filter((kw) => lower.includes(kw)).length,
    }))
      .filter((x) => x.score > 0)
      .sort((a, b) => b.score - a.score);

    const best = scored[0]?.item;

    setMessages((prev) => [
      ...prev,
      { role: "user", text: clean },
      best
        ? {
            role: "assistant",
            text: `${best.topic}: ${best.answer}`,
            linkHref: best.linkHref,
            linkLabel: best.linkLabel,
          }
        : {
            role: "assistant",
            text: "For bespoke requests or airport dispatch arrangements, connect directly with our 24/7 concierge team on WhatsApp or via the Contact form.",
            linkHref: "/contact",
            linkLabel: "Contact Concierge",
          },
    ]);
    setQuery("");
  };

  return (
    <section className="border border-hairline bg-surface p-6 sm:p-8">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-hairline pb-4">
        <div className="flex items-center gap-2">
          <Sparkles className="h-4 w-4 text-ember-text" aria-hidden="true" />
          <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-ink">
            Carola Policy &amp; Concierge Assistant
          </span>
        </div>
        <a
          href="https://wa.me/8801700000000?text=Hello%20Carola%20Concierge%2C%20I%20need%20assistance%20with%20a%20reservation."
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 border border-hairline px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.12em] text-emerald-400 hover:border-emerald-400/50"
        >
          <MessageSquare className="h-3.5 w-3.5" aria-hidden="true" />
          <span>WhatsApp Desk</span>
        </a>
      </div>

      <div className="mt-4 flex flex-wrap gap-2">
        {QUICK_PROMPTS.map((prompt) => (
          <button
            key={prompt}
            type="button"
            onClick={() => answerQuestion(prompt)}
            className="border border-hairline bg-canvas px-3 py-1.5 font-mono text-[10px] text-silver hover:border-border-strong hover:text-ink"
          >
            {prompt}
          </button>
        ))}
      </div>

      <div className="mt-5 max-h-64 space-y-3 overflow-y-auto border border-hairline bg-canvas p-4">
        {messages.map((m, idx) => (
          <div
            key={idx}
            className={`text-xs leading-relaxed ${
              m.role === "user"
                ? "ml-8 border-l-2 border-ember bg-surface p-3 text-ink"
                : "mr-4 bg-inset p-3 text-silver"
            }`}
          >
            <div className="mb-1 font-mono text-[10px] uppercase tracking-[0.1em] text-muted">
              {m.role === "user" ? "You" : "Carola Desk"}
            </div>
            <p>{m.text}</p>
            {m.linkHref && m.linkLabel && (
              <Link
                href={m.linkHref}
                className="mt-2 inline-block font-mono text-[10px] uppercase tracking-[0.12em] text-ember-text hover:underline"
              >
                {m.linkLabel} →
              </Link>
            )}
          </div>
        ))}
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          answerQuestion(query);
        }}
        className="mt-4 flex gap-2"
      >
        <Input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Ask about cancellations, coupons, licences, or tracking..."
          aria-label="Ask Carola policy question"
        />
        <Button type="submit" variant="primary">
          <Send className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Ask</span>
        </Button>
      </form>
    </section>
  );
}
