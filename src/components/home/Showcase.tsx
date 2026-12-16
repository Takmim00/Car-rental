"use client";

import { motion, useScroll, useTransform } from "motion/react";
import { Check } from "lucide-react";
import Link from "next/link";
import { useRef } from "react";
import CountUp from "@/components/motion/CountUp";
import { Reveal, SplitWords } from "@/components/motion/Reveal";

const STATS = [
  { value: 250, suffix: "+", label: "Curated vehicles" },
  { value: 12, suffix: "k", label: "Happy members" },
  { value: 18, suffix: "", label: "Cities covered" },
  { value: 4.9, suffix: "", decimals: 1, label: "Average rating" },
];

const PERKS = [
  "Priority access to new arrivals",
  "Complimentary upgrades when available",
  "Free airport delivery & collection",
  "Members-only weekend drive events",
];

export default function Showcase() {
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"],
  });
  const imageY = useTransform(scrollYProgress, [0, 1], ["-12%", "12%"]);
  const imageScale = useTransform(scrollYProgress, [0, 0.5, 1], [1.2, 1.05, 1.2]);

  return (
    <section id="membership" ref={ref} className="relative py-28 sm:py-36">
      <div className="container-lux">
        {/* Stats */}
        <div className="grid grid-cols-2 gap-px overflow-hidden rounded-3xl border border-white/[0.07] bg-white/[0.07] lg:grid-cols-4">
          {STATS.map((stat, i) => (
            <Reveal key={stat.label} delay={i * 0.08} className="bg-ink-950 p-8 sm:p-10">
              <p className="font-display text-5xl text-gold-gradient sm:text-6xl">
                <CountUp to={stat.value} suffix={stat.suffix} decimals={stat.decimals ?? 0} />
              </p>
              <p className="mt-3 text-xs uppercase tracking-[0.25em] text-mist">
                {stat.label}
              </p>
            </Reveal>
          ))}
        </div>

        {/* Parallax showcase */}
        <div className="relative mt-24 overflow-hidden rounded-[2rem] border border-white/[0.07]">
          <motion.img
            style={{ y: imageY, scale: imageScale }}
            src="https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=2000&q=80"
            alt="Luxury sports car at dusk"
            loading="lazy"
            className="absolute inset-0 h-full w-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-ink-950 via-ink-950/85 to-ink-950/20" />

          <div className="relative grid gap-12 p-8 sm:p-14 lg:grid-cols-2 lg:p-20">
            <div>
              <Reveal>
                <span className="eyebrow">Carola Black membership</span>
              </Reveal>
              <h2 className="heading-lg mt-5">
                <SplitWords text="Curated for those" />
                <br />
                <SplitWords text="who arrive." delay={0.15} wordClassName="text-gold-gradient italic" />
              </h2>
              <Reveal delay={0.2}>
                <p className="mt-6 max-w-md text-mist">
                  Join a private circle of drivers with priority access to the rarest
                  cars in our collection and benefits money usually can&apos;t buy.
                </p>
              </Reveal>
              <Reveal delay={0.3}>
                <div className="mt-10 flex flex-wrap gap-3">
                  <Link href="/register" className="btn-gold">
                    Become a member
                  </Link>
                  <Link href="/availableCar" className="btn-outline">
                    Browse the fleet
                  </Link>
                </div>
              </Reveal>
            </div>

            <ul className="flex flex-col justify-end gap-4">
              {PERKS.map((perk, i) => (
                <Reveal key={perk} delay={0.1 + i * 0.08}>
                  <li className="glass flex items-center gap-4 rounded-2xl px-5 py-4">
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-gold-500 text-ink-950">
                      <Check size={15} strokeWidth={3} />
                    </span>
                    <span className="text-sm">{perk}</span>
                  </li>
                </Reveal>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
