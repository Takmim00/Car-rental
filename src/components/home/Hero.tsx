"use client";

import { motion, useScroll, useTransform } from "motion/react";
import { ArrowRight, Search } from "lucide-react";
import dynamic from "next/dynamic";
import { useRouter } from "next/navigation";
import { useRef, useState, type FormEvent } from "react";
import { SplitWords } from "@/components/motion/Reveal";
import { EASE_LUX } from "@/lib/utils";

const HeroScene = dynamic(() => import("@/components/three/HeroScene"), {
  ssr: false,
  loading: () => (
    <div className="flex h-full w-full items-center justify-center">
      <div className="h-64 w-64 animate-pulse-glow rounded-full bg-gold-500/10 blur-3xl" />
    </div>
  ),
});

const QUICK_FILTERS = ["Sports", "SUV", "Electric", "Convertible"];

export default function Hero() {
  const router = useRouter();
  const ref = useRef<HTMLElement>(null);
  const [query, setQuery] = useState("");

  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start start", "end start"],
  });
  const textY = useTransform(scrollYProgress, [0, 1], ["0%", "35%"]);
  const sceneScale = useTransform(scrollYProgress, [0, 1], [1, 1.25]);
  const fade = useTransform(scrollYProgress, [0, 0.8], [1, 0]);

  const goSearch = (value: string) => {
    const q = value.trim();
    router.push(q ? `/availableCar?search=${encodeURIComponent(q)}` : "/availableCar");
  };

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    goSearch(query);
  };

  return (
    <section
      ref={ref}
      className="relative flex min-h-[100svh] items-center overflow-hidden pb-16 pt-32"
    >
      {/* Ambient light */}
      <div aria-hidden className="pointer-events-none absolute inset-0">
        <div className="absolute -left-40 top-1/4 h-[520px] w-[520px] animate-pulse-glow rounded-full bg-gold-500/[0.12] blur-[140px]" />
        <div className="absolute -right-20 bottom-0 h-[420px] w-[620px] rounded-full bg-gold-700/[0.15] blur-[140px]" />
        <div
          className="absolute inset-0 opacity-[0.07]"
          style={{
            backgroundImage:
              "linear-gradient(rgba(255,255,255,0.4) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.4) 1px, transparent 1px)",
            backgroundSize: "80px 80px",
            maskImage: "radial-gradient(ellipse at center, black 20%, transparent 70%)",
            WebkitMaskImage:
              "radial-gradient(ellipse at center, black 20%, transparent 70%)",
          }}
        />
      </div>

      <div className="container-lux relative grid items-center gap-10 lg:grid-cols-12">
        <motion.div style={{ y: textY, opacity: fade }} className="relative z-10 lg:col-span-7">
          <motion.span
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1, ease: EASE_LUX }}
            className="eyebrow"
          >
            Luxury car rental · Since 2024
          </motion.span>

          <h1 className="heading-xl mt-7">
            <SplitWords text="Drive the" delay={0.15} />
            <br />
            <SplitWords
              text="extraordinary."
              delay={0.35}
              wordClassName="text-gold-gradient italic"
            />
          </h1>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1, delay: 0.7, ease: EASE_LUX }}
            className="mt-8 max-w-lg text-base leading-relaxed text-mist sm:text-lg"
          >
            Hand-picked supercars, grand tourers and electric icons — delivered to
            your door, insured, detailed and ready with a 24/7 private concierge.
          </motion.p>

          <motion.form
            onSubmit={handleSubmit}
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1, delay: 0.85, ease: EASE_LUX }}
            className="glass mt-10 flex max-w-xl items-center gap-2 rounded-full p-2 pl-5"
          >
            <Search size={18} className="shrink-0 text-gold-400" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search a model, type or city…"
              className="min-w-0 flex-1 bg-transparent py-2 text-sm text-ivory outline-none placeholder:text-mist/70"
              aria-label="Search cars"
            />
            <button type="submit" className="btn-gold !px-5 !py-3 text-xs">
              Find a car
              <ArrowRight size={14} />
            </button>
          </motion.form>

          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 1, delay: 1.05 }}
            className="mt-5 flex flex-wrap items-center gap-2"
          >
            <span className="mr-1 text-xs text-mist">Popular:</span>
            {QUICK_FILTERS.map((f) => (
              <button
                key={f}
                type="button"
                onClick={() => goSearch(f)}
                className="chip transition-colors hover:border-gold-500/50 hover:text-gold-300"
              >
                {f}
              </button>
            ))}
          </motion.div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 1.6, delay: 0.2, ease: EASE_LUX }}
          className="relative h-[380px] sm:h-[480px] lg:col-span-5 lg:h-[620px]"
        >
          <motion.div style={{ scale: sceneScale }} className="h-full w-full">
            <HeroScene />
          </motion.div>
        </motion.div>
      </div>

      {/* Scroll cue */}
      <motion.div
        style={{ opacity: fade }}
        className="absolute bottom-8 left-1/2 hidden -translate-x-1/2 flex-col items-center gap-3 md:flex"
      >
        <span className="text-[10px] uppercase tracking-[0.4em] text-mist">Scroll</span>
        <span className="relative h-12 w-px overflow-hidden bg-white/10">
          <motion.span
            className="absolute left-0 top-0 h-4 w-px bg-gold-400"
            animate={{ y: [-16, 48] }}
            transition={{ duration: 1.8, repeat: Infinity, ease: "easeInOut" }}
          />
        </span>
      </motion.div>
    </section>
  );
}
