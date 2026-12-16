"use client";

import { motion } from "motion/react";
import {
  Clock3,
  Crown,
  KeyRound,
  ShieldCheck,
  Sparkles,
  Truck,
} from "lucide-react";
import { Reveal, SplitWords } from "@/components/motion/Reveal";
import { cn, EASE_LUX } from "@/lib/utils";

const SERVICES = [
  {
    icon: Truck,
    title: "Doorstep delivery",
    text: "Your car arrives detailed and fuelled — at home, the hotel or the private terminal.",
    className: "lg:col-span-2",
    image:
      "https://images.unsplash.com/photo-1492144534655-ae79c964c9d7?auto=format&fit=crop&w=1400&q=80",
  },
  {
    icon: Clock3,
    title: "24/7 concierge",
    text: "A dedicated specialist on call around the clock, wherever the road takes you.",
  },
  {
    icon: ShieldCheck,
    title: "Fully insured",
    text: "Comprehensive cover on every rental. No hidden fees, ever.",
  },
  {
    icon: KeyRound,
    title: "Contactless keys",
    text: "Unlock and go. Digital handovers in under five minutes.",
  },
  {
    icon: Crown,
    title: "Chauffeur on demand",
    text: "Prefer to be driven? Add a professional chauffeur to any booking.",
    className: "lg:col-span-2",
    image:
      "https://images.unsplash.com/photo-1511919884226-fd3cad34687c?auto=format&fit=crop&w=1400&q=80",
  },
];

export default function Experience() {
  return (
    <section id="experience" className="relative py-28 sm:py-36">
      <div className="container-lux">
        <div className="mx-auto max-w-3xl text-center">
          <Reveal>
            <span className="eyebrow">The Carola experience</span>
          </Reveal>
          <h2 className="heading-lg mt-5">
            <SplitWords text="Every detail," />{" "}
            <SplitWords text="considered." delay={0.15} wordClassName="text-gold-gradient italic" />
          </h2>
          <Reveal delay={0.2}>
            <p className="mx-auto mt-6 max-w-xl text-mist">
              Renting a car should feel like checking into a five-star hotel. We built
              every step of Carola around that promise.
            </p>
          </Reveal>
        </div>

        <div className="mt-16 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {SERVICES.map((service, i) => {
            const Icon = service.icon;
            return (
              <motion.article
                key={service.title}
                initial={{ opacity: 0, y: 40 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-60px" }}
                transition={{ duration: 0.9, delay: i * 0.08, ease: EASE_LUX }}
                className={cn(
                  "card-lux group relative min-h-[260px] overflow-hidden p-8 transition-colors duration-500 hover:border-gold-500/30",
                  service.className
                )}
              >
                {service.image && (
                  <>
                    <img
                      src={service.image}
                      alt=""
                      loading="lazy"
                      className="absolute inset-0 h-full w-full object-cover opacity-30 transition-all duration-[1.4s] ease-lux group-hover:scale-105 group-hover:opacity-45"
                    />
                    <div className="absolute inset-0 bg-gradient-to-r from-ink-950 via-ink-950/80 to-transparent" />
                  </>
                )}
                <div className="relative flex h-full flex-col justify-between gap-10">
                  <span className="flex h-12 w-12 items-center justify-center rounded-2xl border border-gold-500/30 bg-gold-500/10 text-gold-300 transition-transform duration-500 group-hover:-rotate-6 group-hover:scale-110">
                    <Icon size={22} />
                  </span>
                  <div className="max-w-sm">
                    <h3 className="font-display text-2xl">{service.title}</h3>
                    <p className="mt-2 text-sm leading-relaxed text-mist">{service.text}</p>
                  </div>
                </div>
                <Sparkles
                  size={16}
                  className="absolute right-6 top-6 text-gold-500/0 transition-colors duration-500 group-hover:text-gold-500/70"
                />
              </motion.article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
