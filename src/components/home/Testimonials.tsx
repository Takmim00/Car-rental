"use client";

import { AnimatePresence, motion } from "motion/react";
import { Plus, Quote, Star } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { Reveal, SplitWords } from "@/components/motion/Reveal";
import { cn, EASE_LUX } from "@/lib/utils";

const TESTIMONIALS = [
  {
    quote:
      "The car was waiting at the terminal, spotless and warm. It felt less like a rental and more like a private garage.",
    name: "Ayesha Rahman",
    role: "Creative Director",
  },
  {
    quote:
      "Booked a convertible for our anniversary in under a minute. The concierge even arranged a coastal route for us.",
    name: "Daniel Okafor",
    role: "Founder, Northwind",
  },
  {
    quote:
      "I rent for client visits every month. Consistent, discreet and the cars are always immaculate.",
    name: "Tanvir Hossain",
    role: "Managing Partner",
  },
];

const FAQS = [
  {
    q: "What do I need to rent a car?",
    a: "A valid driving licence held for at least two years, a government-issued ID and a payment method in your name. Our concierge verifies everything digitally before delivery.",
  },
  {
    q: "Is insurance included?",
    a: "Yes. Every booking includes comprehensive insurance and 24/7 roadside assistance at no extra cost.",
  },
  {
    q: "Can the car be delivered to me?",
    a: "Absolutely. We deliver to homes, hotels, offices and airports within our service cities.",
  },
  {
    q: "Can I modify or cancel my booking?",
    a: "You can change your dates or cancel directly from My Bookings at any time before pick-up.",
  },
  {
    q: "Can I list my own luxury car?",
    a: "Yes — owners can list vehicles from their garage, set a daily price and manage every booking from one place.",
  },
];

export default function Testimonials() {
  const [open, setOpen] = useState<number | null>(0);

  return (
    <section className="relative py-28 sm:py-36">
      <div className="container-lux">
        <div className="mx-auto max-w-3xl text-center">
          <Reveal>
            <span className="eyebrow">Members speak</span>
          </Reveal>
          <h2 className="heading-lg mt-5">
            <SplitWords text="Trusted by people" />{" "}
            <SplitWords text="who notice." delay={0.15} wordClassName="text-gold-gradient italic" />
          </h2>
        </div>

        <div className="mt-16 grid gap-5 md:grid-cols-3">
          {TESTIMONIALS.map((t, i) => (
            <Reveal key={t.name} delay={i * 0.1}>
              <figure className="card-lux flex h-full flex-col p-8">
                <Quote size={28} className="text-gold-500/60" />
                <div className="mt-5 flex gap-1">
                  {Array.from({ length: 5 }).map((_, s) => (
                    <Star key={s} size={14} className="fill-gold-400 text-gold-400" />
                  ))}
                </div>
                <blockquote className="mt-5 flex-1 font-display text-xl leading-relaxed text-ivory/90">
                  &ldquo;{t.quote}&rdquo;
                </blockquote>
                <figcaption className="mt-8 border-t border-white/5 pt-5">
                  <p className="font-medium">{t.name}</p>
                  <p className="text-xs text-mist">{t.role}</p>
                </figcaption>
              </figure>
            </Reveal>
          ))}
        </div>

        {/* FAQ */}
        <div className="mt-32 grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <Reveal>
              <span className="eyebrow">Questions</span>
            </Reveal>
            <h2 className="heading-md mt-5">
              <SplitWords text="Everything you need to know." />
            </h2>
            <Reveal delay={0.2}>
              <p className="mt-5 text-sm text-mist">
                Can&apos;t find an answer? Our concierge replies within minutes.
              </p>
              <Link href="/#contact" className="btn-outline mt-8">
                Contact concierge
              </Link>
            </Reveal>
          </div>

          <div className="divide-y divide-white/[0.07] border-y border-white/[0.07] lg:col-span-8">
            {FAQS.map((faq, i) => {
              const isOpen = open === i;
              return (
                <div key={faq.q}>
                  <button
                    type="button"
                    onClick={() => setOpen(isOpen ? null : i)}
                    className="flex w-full items-center justify-between gap-6 py-6 text-left"
                    aria-expanded={isOpen}
                  >
                    <span
                      className={cn(
                        "font-display text-xl transition-colors sm:text-2xl",
                        isOpen ? "text-gold-300" : "text-ivory"
                      )}
                    >
                      {faq.q}
                    </span>
                    <motion.span
                      animate={{ rotate: isOpen ? 45 : 0 }}
                      transition={{ duration: 0.4, ease: EASE_LUX }}
                      className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-white/10 text-gold-400"
                    >
                      <Plus size={16} />
                    </motion.span>
                  </button>
                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.5, ease: EASE_LUX }}
                        className="overflow-hidden"
                      >
                        <p className="max-w-2xl pb-6 text-sm leading-relaxed text-mist">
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
      </div>
    </section>
  );
}
