"use client";

import { motion, useScroll, useTransform } from "motion/react";
import { CalendarCheck, CarFront, Search } from "lucide-react";
import { useRef } from "react";
import { Reveal, SplitWords } from "@/components/motion/Reveal";

const STEPS = [
  {
    icon: Search,
    title: "Choose your icon",
    text: "Browse our hand-picked fleet and filter by marque, body style or city.",
  },
  {
    icon: CalendarCheck,
    title: "Reserve in seconds",
    text: "Pick your dates, see the total instantly and confirm with one tap.",
  },
  {
    icon: CarFront,
    title: "Drive away",
    text: "We deliver to your door. Keys in hand, concierge on call, road ahead.",
  },
];

export default function Process() {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start 80%", "end 60%"],
  });
  const lineScale = useTransform(scrollYProgress, [0, 1], [0, 1]);

  return (
    <section className="relative py-28 sm:py-36">
      <div className="container-lux">
        <div className="max-w-2xl">
          <Reveal>
            <span className="eyebrow">How it works</span>
          </Reveal>
          <h2 className="heading-lg mt-5">
            <SplitWords text="Three steps to" />
            <br />
            <SplitWords text="the open road." delay={0.15} wordClassName="italic text-mist" />
          </h2>
        </div>

        <div ref={ref} className="relative mt-20 grid gap-12 md:grid-cols-3 md:gap-8">
          <div className="absolute left-0 right-0 top-7 hidden h-px bg-white/10 md:block">
            <motion.div
              style={{ scaleX: lineScale }}
              className="h-full origin-left bg-gradient-to-r from-gold-600 via-gold-300 to-gold-500"
            />
          </div>

          {STEPS.map((step, i) => {
            const Icon = step.icon;
            return (
              <Reveal key={step.title} delay={i * 0.15} className="relative">
                <div className="flex items-center gap-4">
                  <span className="relative z-10 flex h-14 w-14 items-center justify-center rounded-full border border-gold-500/40 bg-ink-950 text-gold-300 shadow-[0_0_40px_-8px_rgba(201,169,110,0.5)]">
                    <Icon size={22} />
                  </span>
                  <span className="font-display text-6xl italic text-white/10">
                    0{i + 1}
                  </span>
                </div>
                <h3 className="mt-8 font-display text-3xl">{step.title}</h3>
                <p className="mt-3 max-w-xs text-sm leading-relaxed text-mist">
                  {step.text}
                </p>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}
