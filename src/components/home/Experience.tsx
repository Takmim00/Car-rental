import {
  ArrowRight,
  CheckCircle2,
  Clock3,
  KeyRound,
  ShieldCheck,
  Truck,
} from "lucide-react";
import Link from "next/link";
import CountUp from "@/components/motion/CountUp";

const STATS = [
  { value: 250, suffix: "+", label: "Curated Vehicles" },
  { value: 18, suffix: "", label: "Active Cities" },
  { value: 4.9, suffix: "/5", decimals: 1, label: "Client Rating" },
  { value: 24, suffix: "/7", label: "Concierge Support" },
];

const STEPS = [
  {
    num: "01",
    title: "Select your vehicle & dates",
    text: "Browse live availability by body style, daily rate, and city.",
  },
  {
    num: "02",
    title: "Instant digital verification",
    text: "Confirm your reservation online with transparent daily pricing and zero hidden fees.",
  },
  {
    num: "03",
    title: "Doorstep or VIP terminal handover",
    text: "Receive your detailed vehicle at your hotel, residence, or airport lounge.",
  },
];

const GUARANTEES = [
  { icon: ShieldCheck, label: "Comprehensive Insurance" },
  { icon: Truck, label: "Doorstep Delivery" },
  { icon: KeyRound, label: "5-Min Handover" },
  { icon: Clock3, label: "Free Rescheduling" },
];

export default function Experience() {
  return (
    <section className="py-16 lg:py-20">
      <div className="container-lux grid items-center gap-10 lg:grid-cols-12 lg:gap-12">
        {/* Left: Editorial Showroom + KPI Grid */}
        <div className="lg:col-span-6">
          <div className="overflow-hidden rounded-3xl border border-white/[0.08] bg-ink-900">
            <div className="relative aspect-[16/10] overflow-hidden">
              <img
                src="/images/showroom-interior.jpg"
                alt="Carola private handover bay"
                loading="lazy"
                className="h-full w-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-ink-950/90 via-ink-950/20 to-transparent" />
              <div className="absolute inset-x-0 bottom-0 p-6">
                <span className="text-[11px] font-semibold uppercase tracking-[0.22em] text-gold-400">
                  Private Handover Lounge
                </span>
                <p className="mt-1 font-display text-xl font-bold text-ivory">
                  Every vehicle inspected &amp; detailed before delivery.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-px bg-white/[0.06] sm:grid-cols-4">
              {STATS.map((stat) => (
                <div key={stat.label} className="bg-ink-900 p-4 text-center">
                  <p className="font-display text-2xl font-bold text-gold-300">
                    <CountUp
                      to={stat.value}
                      suffix={stat.suffix}
                      decimals={stat.decimals ?? 0}
                    />
                  </p>
                  <p className="mt-1 text-[11px] text-mist">{stat.label}</p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right: Structured 3-Step Flow */}
        <div className="lg:col-span-6">
          <span className="eyebrow">How Carola works</span>
          <h2 className="heading-lg mt-3">
            Precision from reservation to key handover.
          </h2>
          <p className="mt-4 text-sm leading-relaxed text-mist sm:text-base">
            We stripped away dealership paperwork and opaque surcharges. Book in
            under a minute and drive with total peace of mind.
          </p>

          <div className="mt-8 space-y-4">
            {STEPS.map((step) => (
              <div
                key={step.num}
                className="surface-card flex items-start gap-4 p-4 transition-colors hover:border-gold-400/35"
              >
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-gold-400/35 bg-gold-400/10 font-display text-sm font-bold text-gold-300">
                  {step.num}
                </span>
                <div>
                  <h3 className="font-display text-base font-bold text-ivory">
                    {step.title}
                  </h3>
                  <p className="mt-1 text-xs leading-relaxed text-mist sm:text-sm">
                    {step.text}
                  </p>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-7 grid grid-cols-2 gap-3">
            {GUARANTEES.map(({ icon: Icon, label }) => (
              <div
                key={label}
                className="flex items-center gap-2.5 text-xs font-medium text-ivory/90"
              >
                <Icon size={15} className="shrink-0 text-gold-400" />
                <span>{label}</span>
              </div>
            ))}
          </div>

          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/services" className="btn-gold">
              Explore Concierge Services <ArrowRight size={15} />
            </Link>
            <Link href="/about" className="btn-outline">
              <CheckCircle2 size={15} className="text-gold-400" /> Our
              Standards
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
