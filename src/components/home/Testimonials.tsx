import { Star } from "lucide-react";

const TESTIMONIALS = [
  {
    quote:
      "The Panamera was waiting at the terminal, spotless and fueled. Smooth digital handover in less than five minutes.",
    name: "Ayesha Rahman",
    role: "Creative Director",
    vehicle: "Porsche Panamera Turbo",
  },
  {
    quote:
      "Reserved a luxury SUV for a weekend retreat. Transparent daily pricing, flexible date changes, and responsive concierge.",
    name: "Daniel Okafor",
    role: "Founder, Northwind",
    vehicle: "Range Rover Sport SVR",
  },
  {
    quote:
      "We rely on Carola for visiting executive clients every month. Consistent fleet quality and punctual doorstep delivery.",
    name: "Tanvir Hossain",
    role: "Managing Partner",
    vehicle: "Mercedes-AMG GT R",
  },
];

export default function Testimonials() {
  return (
    <section className="border-t border-white/[0.06] bg-ink-900/35 py-16 lg:py-20">
      <div className="container-lux">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <span className="eyebrow">Verified clients</span>
            <h2 className="heading-lg mt-3">Trusted across every journey</h2>
          </div>
          <p className="text-sm text-mist">
            4.9 / 5 average across 1,200+ verified trips
          </p>
        </div>

        <div className="mt-10 grid gap-5 md:grid-cols-3">
          {TESTIMONIALS.map((t) => (
            <figure
              key={t.name}
              className="surface-card flex h-full flex-col p-6"
            >
              <div className="flex items-center justify-between">
                <div className="flex gap-1">
                  {Array.from({ length: 5 }).map((_, s) => (
                    <Star
                      key={s}
                      size={14}
                      className="fill-gold-400 text-gold-400"
                    />
                  ))}
                </div>
                <span className="text-[11px] font-medium text-gold-300">
                  {t.vehicle}
                </span>
              </div>

              <blockquote className="mt-5 flex-1 text-sm leading-relaxed text-ivory/90">
                &ldquo;{t.quote}&rdquo;
              </blockquote>

              <figcaption className="mt-6 border-t border-white/[0.06] pt-4">
                <p className="font-display text-sm font-bold text-ivory">
                  {t.name}
                </p>
                <p className="text-xs text-mist">{t.role}</p>
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}
