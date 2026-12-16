"use client";

import { AnimatePresence, motion } from "motion/react";
import {
  Award,
  Clock3,
  MapPin,
  Phone,
  Plus,
  Send,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import Link from "next/link";
import { useState, type FormEvent } from "react";
import toast from "react-hot-toast";
import PageHeader from "@/components/ui/PageHeader";
import { cn, EASE_LUX } from "@/lib/utils";

const STANDARDS = [
  {
    icon: ShieldCheck,
    title: "36-Point Inspection",
    text: "Every vehicle undergoes mechanical, tyre, and interior telemetry checks prior to each handover.",
  },
  {
    icon: Sparkles,
    title: "Showroom Detailing",
    text: "Ceramic-protected paintwork and sanitized cabins prepared in our climate-controlled bays.",
  },
  {
    icon: Clock3,
    title: "Punctual Dispatch",
    text: "On-time delivery guarantee across terminals, corporate towers, and private residences.",
  },
  {
    icon: Award,
    title: "Transparent Rates",
    text: "All-inclusive daily pricing with comprehensive insurance and zero hidden dealership fees.",
  },
];

const LOUNGES = [
  {
    city: "Dhaka · Gulshan Flagship",
    address: "57 Gulshan Avenue, Gulshan-1, Dhaka 1212",
    hours: "Daily · 07:00 AM – 11:00 PM",
    phone: "+880 1700-000001",
  },
  {
    city: "Chittagong · Khulshi Lounge",
    address: "House 14, Zakir Hossain Road, Khulshi, Chattogram",
    hours: "Daily · 08:00 AM – 10:00 PM",
    phone: "+880 1700-000002",
  },
  {
    city: "HSIA Airport · VIP Terminal Bay",
    address: "VIP Arrival Zone, Hazrat Shahjalal International Airport",
    hours: "24/7 Flight-Synced Dispatch",
    phone: "+880 1700-000003",
  },
];

const FAQS = [
  {
    q: "What documents are required to rent a vehicle?",
    a: "A valid driving licence held for at least two years, a government-issued ID or passport, and a verified member account. Verification takes under two minutes.",
  },
  {
    q: "Is comprehensive insurance included in the daily rate?",
    a: "Yes. Every reservation includes comprehensive insurance coverage and 24/7 roadside assistance at no extra cost.",
  },
  {
    q: "Can I modify or cancel my booking dates later?",
    a: "Yes — visit My Bookings at any time before pick-up to reschedule your dates or cancel your reservation.",
  },
  {
    q: "Can vehicle owners list their own luxury cars?",
    a: "Yes. Verified members can publish vehicles from the Owner Studio (List Car), set daily rates, and track bookings directly from My Garage.",
  },
];

export default function AboutPage() {
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [sending, setSending] = useState(false);

  const handleInquiry = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSending(true);
    setTimeout(() => {
      e.currentTarget.reset();
      setSending(false);
      toast.success("Inquiry received! A Carola concierge will reply shortly.");
    }, 350);
  };

  return (
    <div className="pb-24">
      <PageHeader
        eyebrow="About Carola"
        title={
          <>
            Built for drivers who value{" "}
            <span className="text-gold-gradient">precision.</span>
          </>
        }
        description="Carola combines a curated collection of modern performance and executive vehicles with five-star hospitality."
        actions={
          <Link href="/availableCar" className="btn-gold">
            Browse Fleet
          </Link>
        }
      />

      {/* Editorial Story & Standards */}
      <section className="container-lux pt-14">
        <div className="grid items-center gap-10 lg:grid-cols-12">
          <div className="lg:col-span-6">
            <div className="overflow-hidden rounded-3xl border border-white/[0.08] bg-ink-900">
              <img
                src="/images/showroom-interior.jpg"
                alt="Carola private showroom"
                className="aspect-[16/10] w-full object-cover"
              />
            </div>
          </div>

          <div className="lg:col-span-6">
            <span className="eyebrow">Our philosophy</span>
            <h2 className="heading-md mt-3">
              A private garage without the ownership overhead.
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-mist sm:text-base">
              We founded Carola to replace slow rental counters and outdated
              fleets with instant digital reservations, transparent pricing, and
              immaculately maintained automobiles ready on demand.
            </p>

            <div className="mt-8 grid gap-4 sm:grid-cols-2">
              {STANDARDS.map(({ icon: Icon, title, text }) => (
                <div key={title} className="surface-card p-5">
                  <Icon size={18} className="text-gold-400" />
                  <h3 className="mt-3 font-display text-base font-bold text-ivory">
                    {title}
                  </h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-mist">
                    {text}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Pickup Lounges */}
      <section className="container-lux pt-20">
        <div>
          <span className="eyebrow">Locations</span>
          <h2 className="heading-lg mt-3">Showrooms &amp; VIP pickup lounges</h2>
        </div>

        <div className="mt-8 grid gap-5 md:grid-cols-3">
          {LOUNGES.map((lounge) => (
            <div key={lounge.city} className="surface-card p-6">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-gold-400/35 bg-gold-400/10 text-gold-300">
                <MapPin size={18} />
              </span>
              <h3 className="mt-4 font-display text-lg font-bold text-ivory">
                {lounge.city}
              </h3>
              <p className="mt-2 text-xs leading-relaxed text-mist">
                {lounge.address}
              </p>
              <div className="mt-4 space-y-1.5 border-t border-white/[0.06] pt-4 text-xs text-ivory/85">
                <p className="flex items-center gap-2">
                  <Clock3 size={13} className="text-gold-400" />
                  {lounge.hours}
                </p>
                <p className="flex items-center gap-2">
                  <Phone size={13} className="text-gold-400" />
                  {lounge.phone}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* FAQ + Concierge Form */}
      <section className="container-lux pt-20">
        <div className="grid gap-10 lg:grid-cols-12">
          {/* FAQ */}
          <div className="lg:col-span-7">
            <span className="eyebrow">FAQ</span>
            <h2 className="heading-md mt-3">Frequently asked questions</h2>

            <div className="mt-6 divide-y divide-white/[0.07] border-y border-white/[0.07]">
              {FAQS.map((faq, i) => {
                const isOpen = openFaq === i;
                return (
                  <div key={faq.q}>
                    <button
                      type="button"
                      onClick={() => setOpenFaq(isOpen ? null : i)}
                      className="flex w-full items-center justify-between gap-4 py-5 text-left"
                      aria-expanded={isOpen}
                    >
                      <span
                        className={cn(
                          "font-display text-base font-semibold transition-colors sm:text-lg",
                          isOpen ? "text-gold-300" : "text-ivory"
                        )}
                      >
                        {faq.q}
                      </span>
                      <motion.span
                        animate={{ rotate: isOpen ? 45 : 0 }}
                        transition={{ duration: 0.3, ease: EASE_LUX }}
                        className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-white/10 text-gold-400"
                      >
                        <Plus size={15} />
                      </motion.span>
                    </button>
                    <AnimatePresence initial={false}>
                      {isOpen && (
                        <motion.div
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: "auto", opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{ duration: 0.35, ease: EASE_LUX }}
                          className="overflow-hidden"
                        >
                          <p className="pb-5 text-sm leading-relaxed text-mist">
                            {faq.a}
                          </p>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Concierge Form */}
          <div className="lg:col-span-5">
            <form
              onSubmit={handleInquiry}
              className="surface-card space-y-4 p-7"
            >
              <span className="eyebrow">Direct desk</span>
              <h3 className="font-display text-2xl font-bold text-ivory">
                Message our concierge
              </h3>
              <p className="text-xs text-mist">
                Need a custom delivery schedule or corporate account? Send us a
                note.
              </p>

              <div>
                <label className="label-lux">Your name</label>
                <input
                  type="text"
                  placeholder="Full name"
                  className="input-lux"
                  required
                />
              </div>
              <div>
                <label className="label-lux">Email address</label>
                <input
                  type="email"
                  placeholder="you@example.com"
                  className="input-lux"
                  required
                />
              </div>
              <div>
                <label className="label-lux">Message</label>
                <textarea
                  rows={3}
                  placeholder="Preferred vehicle, dates, or city…"
                  className="input-lux"
                  required
                />
              </div>

              <button
                type="submit"
                disabled={sending}
                className="btn-gold w-full"
              >
                <Send size={14} />
                {sending ? "Sending…" : "Send Inquiry"}
              </button>
            </form>
          </div>
        </div>
      </section>
    </div>
  );
}
