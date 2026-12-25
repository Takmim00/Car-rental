"use client";

import { motion, useReducedMotion } from "framer-motion";
import {
  ArrowRight,
  CalendarCheck2,
  CheckCircle2,
  Clock,
  FileText,
  Gauge,
  Navigation,
  Plane,
  ShieldCheck,
  Star,
} from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";
import { SpotlightSurface } from "@/components/ui/SpotlightSurface";
import { useTheme } from "@/providers/ThemeProvider";

const EASE_EDITORIAL = [0.22, 1, 0.36, 1] as const;

/**
 * Blur-to-focus hero editorial entrance respecting prefers-reduced-motion and Day/Nocturne polarity.
 */
export function HeroEditorialContent() {
  const prefersReduced = useReducedMotion();
  const { theme } = useTheme();
  const isLight = theme === "light";

  const itemMotion = (delay: number) =>
    prefersReduced
      ? {}
      : {
          initial: { opacity: 0, y: 18, filter: "blur(6px)" },
          animate: { opacity: 1, y: 0, filter: "blur(0px)" },
          transition: { duration: 0.72, delay, ease: EASE_EDITORIAL },
        };

  return (
    <div className="pointer-events-none relative z-10 grid grid-cols-1 items-end gap-6 px-4 pb-5 pt-6 sm:px-8 sm:pb-6 lg:grid-cols-12 lg:gap-8">
      <div className="lg:col-span-7">
        <motion.div
          {...itemMotion(0.05)}
          className={`inline-flex items-center gap-2 border px-3 py-1 font-mono text-[10px] uppercase tracking-[0.18em] backdrop-blur-md transition-colors ${
            isLight
              ? "border-ember/35 bg-white/85 text-ember-text"
              : "border-ember/40 bg-[#121418]/80 text-[#E66B53]"
          }`}
        >
          <span className="h-1.5 w-1.5 rounded-full bg-ember" />
          Private Garage Collection
        </motion.div>

        <motion.h1
          {...itemMotion(0.14)}
          className={`mt-3 font-display text-5xl leading-[0.94] tracking-[-0.02em] sm:text-6xl lg:text-[76px] ${
            isLight
              ? "text-[#121418]"
              : "text-[#F4F2EE] drop-shadow-[0_6px_30px_rgba(0,0,0,0.75)]"
          }`}
        >
          Private Grand Touring,
          <br />
          <em className={isLight ? "text-[#515968]" : "text-[#C4C9D2]"}>
            Ready Tonight.
          </em>
        </motion.h1>
      </div>

      <motion.div
        {...itemMotion(0.24)}
        className={`pointer-events-auto border-l pl-5 backdrop-blur-[2px] lg:col-span-5 ${
          isLight ? "border-[#121418]/18" : "border-white/15"
        }`}
      >
        <p
          className={`max-w-md text-sm leading-relaxed sm:text-base ${
            isLight ? "text-[#3F4654]" : "text-[#C2C7D0]"
          }`}
        >
          Hand-inspected coupés, executive SUVs, and chauffeur-ready vehicles.
          Guest browsing, live date locks, and transparent USD pricing from the
          first click.
        </p>
        <div className="mt-5 flex flex-wrap items-center gap-3">
          <Link
            href="/fleet"
            className="cta-shimmer group inline-flex items-center gap-2 border border-ember bg-ember px-5 py-2.5 font-mono text-[11px] font-medium uppercase tracking-[0.14em] text-white transition-colors hover:bg-ember-hover"
          >
            <span>Explore Fleet</span>
            <ArrowRight
              className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5"
              aria-hidden="true"
            />
          </Link>
          <Link
            href="/chauffeur"
            className={`inline-flex items-center gap-2 border px-4 py-2.5 font-mono text-[11px] uppercase tracking-[0.12em] backdrop-blur-md transition-colors ${
              isLight
                ? "border-[#C9C1B3] bg-white/85 text-[#121418] hover:border-[#121418]"
                : "border-white/15 bg-[#121418]/75 text-[#D8DCE3] hover:border-white/35 hover:text-white"
            }`}
          >
            <span>Chauffeur Tiers</span>
            <span aria-hidden="true">→</span>
          </Link>
        </div>
      </motion.div>
    </div>
  );
}

const TRUST_STATS = [
  {
    icon: Gauge,
    value: "510+ HP",
    label: "Peak Fleet Output",
    sub: "Twin-turbo & hybrid grand tourers",
  },
  {
    icon: Clock,
    value: "15 MIN",
    label: "Concierge Dispatch",
    sub: "Rapid hub staging across Dhaka",
  },
  {
    icon: ShieldCheck,
    value: "100%",
    label: "Inspected & Insured",
    sub: "Comprehensive cover on every booking",
  },
  {
    icon: Star,
    value: "4.98 ★",
    label: "Verified Client Rating",
    sub: "From executive & private trips",
  },
];

/**
 * Architectural 4-column telemetry & trust stat bar beneath the hero.
 */
export function TelemetryTrustStrip() {
  const prefersReduced = useReducedMotion();

  return (
    <section
      aria-label="Fleet performance and trust metrics"
      className="grid grid-cols-1 border-b border-hairline bg-surface sm:grid-cols-2 lg:grid-cols-4"
    >
      {TRUST_STATS.map((stat, idx) => {
        const Icon = stat.icon;
        return (
          <motion.div
            key={stat.label}
            initial={prefersReduced ? undefined : { opacity: 0, y: 14 }}
            whileInView={prefersReduced ? undefined : { opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.35 }}
            transition={{
              duration: 0.5,
              delay: idx * 0.06,
              ease: EASE_EDITORIAL,
            }}
            className="flex items-start gap-4 border-b border-hairline px-6 py-6 sm:border-r lg:border-b-0 lg:last:border-r-0"
          >
            <div className="flex h-10 w-10 shrink-0 items-center justify-center border border-hairline bg-inset text-ember-text">
              <Icon className="h-4 w-4" aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <div className="font-mono text-2xl font-medium tabular-nums tracking-tight text-ink">
                {stat.value}
              </div>
              <div className="mt-0.5 font-mono text-[10px] uppercase tracking-[0.14em] text-ember-text">
                {stat.label}
              </div>
              <div className="mt-1 text-xs text-silver">{stat.sub}</div>
            </div>
          </motion.div>
        );
      })}
    </section>
  );
}

/**
 * Double-hairline framed Bento panel adapted from 21st.dev Bento Grid
 * (https://21st.dev/@rama/components/fancy-bento-grid) using Carola theme tokens.
 */
function BentoTile({
  className = "",
  eyebrow,
  title,
  description,
  children,
  delay = 0,
}: {
  className?: string;
  eyebrow: string;
  title: string;
  description: string;
  children: ReactNode;
  delay?: number;
}) {
  const prefersReduced = useReducedMotion();

  return (
    <motion.div
      initial={prefersReduced ? undefined : { opacity: 0, y: 18 }}
      whileInView={prefersReduced ? undefined : { opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.25 }}
      transition={{ duration: 0.55, delay, ease: EASE_EDITORIAL }}
      className={`group/bento border border-hairline bg-inset p-1.5 transition-colors hover:border-border-strong ${className}`}
    >
      <SpotlightSurface
        size={360}
        className="studio-panel-top relative flex h-full flex-col justify-between overflow-hidden border border-hairline bg-surface p-6 transition-transform duration-300 group-hover/bento:-translate-y-[1px] sm:p-7"
      >
        {/* Ambient bottom glow rising on hover (21st.dev Bento pattern) */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-ember/[0.11] via-ember/[0.03] to-transparent opacity-0 transition-opacity duration-500 group-hover/bento:opacity-100 motion-reduce:hidden"
        />
        {/* Illuminated bottom hairline */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-10 bottom-0 h-px bg-gradient-to-r from-transparent via-ember/70 to-transparent opacity-0 transition-opacity duration-500 group-hover/bento:opacity-100 motion-reduce:hidden"
        />

        <div className="relative z-10">
          <div className="font-mono text-[10px] uppercase tracking-[0.16em] text-ember-text">
            {eyebrow}
          </div>
          <h3 className="mt-2 font-display text-3xl text-ink">{title}</h3>
          <p className="mt-2 max-w-md text-sm leading-relaxed text-silver">
            {description}
          </p>
        </div>

        <div className="relative z-10 mt-6">{children}</div>
      </SpotlightSurface>
    </motion.div>
  );
}

const CALENDAR_DAYS = [
  { d: "12", state: "open" },
  { d: "13", state: "open" },
  { d: "14", state: "locked" },
  { d: "15", state: "locked" },
  { d: "16", state: "locked" },
  { d: "17", state: "open" },
  { d: "18", state: "maint" },
  { d: "19", state: "open" },
  { d: "20", state: "open" },
  { d: "21", state: "selected" },
  { d: "22", state: "selected" },
  { d: "23", state: "selected" },
  { d: "24", state: "open" },
  { d: "25", state: "open" },
];

/**
 * Asymmetric 4-tile Atelier Capabilities Bento Grid.
 */
export function AtelierBentoSection() {
  return (
    <section className="border-b border-hairline px-4 py-14 sm:px-8">
      <div className="mb-8 flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-ember-text">
            02 / Platform Architecture
          </p>
          <h2 className="mt-2 font-display text-4xl text-ink sm:text-5xl">
            Engineered Beyond Traditional Rental
          </h2>
        </div>
        <Link
          href="/fleet"
          className="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.12em] text-silver transition-colors hover:text-ink"
        >
          <span>Reserve With Live Lock</span>
          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
        </Link>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        {/* Tile 1: Live GPS Trip Telemetry (7 cols) */}
        <BentoTile
          className="lg:col-span-7"
          eyebrow="01 · Live Telemetry"
          title="Live GPS Trip Tracking"
          description="Monitor active vehicle handovers, route progress, and real-time arrival ETA on an interactive hub map shared with passengers."
          delay={0}
        >
          <div className="border border-hairline bg-inset p-4 sm:p-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="inline-flex items-center gap-2 font-mono text-[11px] text-ink">
                <Navigation
                  className="h-3.5 w-3.5 text-ember-text"
                  aria-hidden="true"
                />
                <span>Gulshan Lounge → Airport Terminal 3</span>
              </div>
              <span className="inline-flex items-center gap-1.5 border border-status-success/30 bg-status-success/10 px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-[0.1em] text-status-success">
                <span className="h-1.5 w-1.5 rounded-full bg-status-success" />
                En Route · ETA 14 min
              </span>
            </div>

            <div className="mt-5 flex items-center gap-3">
              <span className="font-mono text-[10px] uppercase tracking-[0.1em] text-muted">
                DAC-GUL
              </span>
              <div className="relative h-1.5 flex-1 overflow-hidden bg-surface-2">
                <div className="h-full w-[68%] bg-gradient-to-r from-ember/70 to-ember" />
              </div>
              <span className="font-mono text-[10px] uppercase tracking-[0.1em] text-muted">
                HSIA-T3
              </span>
            </div>

            <div className="mt-4 grid grid-cols-3 gap-3 border-t border-hairline pt-4 font-mono text-[10px] uppercase tracking-[0.08em]">
              <div>
                <div className="text-muted">Vehicle</div>
                <div className="mt-0.5 text-ink">Aurelia GT</div>
              </div>
              <div>
                <div className="text-muted">Chauffeur</div>
                <div className="mt-0.5 text-ink">Staged · Verified</div>
              </div>
              <div className="text-right">
                <div className="text-muted">Handover</div>
                <div className="mt-0.5 text-ink">Curbside Bay 04</div>
              </div>
            </div>
          </div>
        </BentoTile>

        {/* Tile 2: Server-Verified Date Lock (5 cols) */}
        <BentoTile
          className="lg:col-span-5"
          eyebrow="02 · Zero Conflict"
          title="Server-Verified Date Lock"
          description="Every booking verifies live intersections against active trips and scheduled garage maintenance before confirmation."
          delay={0.07}
        >
          <div className="border border-hairline bg-inset p-4">
            <div className="mb-3 flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.12em] text-silver">
                <CalendarCheck2
                  className="h-3.5 w-3.5 text-ember-text"
                  aria-hidden="true"
                />
                Availability Matrix
              </span>
              <span className="font-mono text-[10px] text-status-success">
                Live Sync
              </span>
            </div>
            <div className="grid grid-cols-7 gap-1.5 font-mono text-[11px] tabular-nums">
              {CALENDAR_DAYS.map((cell) => (
                <div
                  key={cell.d}
                  className={`flex h-9 items-center justify-center border ${
                    cell.state === "selected"
                      ? "border-ember bg-ember text-white"
                      : cell.state === "locked"
                        ? "border-hairline bg-surface-2 text-muted line-through"
                        : cell.state === "maint"
                          ? "border-status-warning/40 bg-status-warning/10 text-status-warning"
                          : "border-hairline bg-surface text-ink"
                  }`}
                >
                  {cell.d}
                </div>
              ))}
            </div>
            <div className="mt-3 flex flex-wrap items-center gap-3 font-mono text-[9px] uppercase tracking-[0.1em] text-muted">
              <span className="inline-flex items-center gap-1">
                <span className="h-2 w-2 bg-ember" /> Locked
              </span>
              <span className="inline-flex items-center gap-1">
                <span className="h-2 w-2 bg-surface-2" /> Booked
              </span>
              <span className="inline-flex items-center gap-1">
                <span className="h-2 w-2 bg-status-warning/50" /> Inspection
              </span>
            </div>
          </div>
        </BentoTile>

        {/* Tile 3: Zero-Deductible Protection (5 cols) */}
        <BentoTile
          className="lg:col-span-5"
          eyebrow="03 · Assurance"
          title="Zero-Deductible Protection"
          description="Transparent all-inclusive coverage with automated PDF invoicing and no surprise desk fees at pickup."
          delay={0.12}
        >
          <div className="space-y-2.5 border border-hairline bg-inset p-4">
            {[
              {
                icon: ShieldCheck,
                title: "Comprehensive Hull Cover",
                meta: "Included",
              },
              {
                icon: CheckCircle2,
                title: "24/7 Priority Roadside Assist",
                meta: "Active",
              },
              {
                icon: FileText,
                title: "Instant Itemized Invoice PDF",
                meta: "USD / Tax",
              },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="flex items-center justify-between border border-hairline bg-surface px-3.5 py-2.5"
                >
                  <div className="flex items-center gap-2.5 text-sm text-ink">
                    <Icon
                      className="h-4 w-4 text-status-success"
                      aria-hidden="true"
                    />
                    <span>{item.title}</span>
                  </div>
                  <span className="font-mono text-[10px] uppercase tracking-[0.1em] text-muted">
                    {item.meta}
                  </span>
                </div>
              );
            })}
          </div>
        </BentoTile>

        {/* Tile 4: Chauffeur & Airport Protocol (7 cols) */}
        <BentoTile
          className="lg:col-span-7"
          eyebrow="04 · Executive Mobility"
          title="Chauffeur & Airport Protocol"
          description="Uniformed drivers track inbound flights automatically and wait curbside with zero extra wait-time surprises."
          delay={0.16}
        >
          <div className="border border-hairline bg-inset p-4 sm:p-5">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              {[
                {
                  step: "01",
                  icon: Plane,
                  label: "Flight Landed",
                  detail: "Auto-synced arrival time",
                },
                {
                  step: "02",
                  icon: Clock,
                  label: "Chauffeur Staged",
                  detail: "15 min prior at Bay 04",
                },
                {
                  step: "03",
                  icon: CheckCircle2,
                  label: "Curbside Handover",
                  detail: "Luggage & live trip link",
                },
              ].map((stage) => {
                const Icon = stage.icon;
                return (
                  <div
                    key={stage.step}
                    className="border border-hairline bg-surface p-3.5"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-[10px] text-ember-text">
                        {stage.step}
                      </span>
                      <Icon
                        className="h-3.5 w-3.5 text-silver"
                        aria-hidden="true"
                      />
                    </div>
                    <div className="mt-2.5 text-sm font-medium text-ink">
                      {stage.label}
                    </div>
                    <div className="mt-0.5 text-xs text-silver">
                      {stage.detail}
                    </div>
                  </div>
                );
              })}
            </div>
            <div className="mt-4 flex items-center justify-between border-t border-hairline pt-3.5">
              <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-muted">
                Airport · Corporate · Intercity
              </span>
              <Link
                href="/chauffeur"
                className="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.12em] text-ember-text transition-colors hover:text-ink"
              >
                <span>View Chauffeur Tiers</span>
                <ArrowRight className="h-3 w-3" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </BentoTile>
      </div>
    </section>
  );
}

const TESTIMONIALS = [
  {
    quote:
      "Handover at Hazrat Shahjalal was seamless. The vehicle arrived spotless, the total rate matched the checkout breakdown to the cent, and live tracking kept my team aligned.",
    name: "Tanvir Rahman",
    role: "Managing Partner · Gulshan",
    vehicle: "Aurelia GT Coupé",
  },
  {
    quote:
      "Easily the most disciplined private fleet platform I have used in Dhaka. Zero phone tag, real-time calendar availability, and instant PDF invoicing for corporate reimbursement.",
    name: "Nadia Karim",
    role: "Principal Architect · Banani",
    vehicle: "Valkyr S8 Shooting Brake",
  },
  {
    quote:
      "Booked a chauffeur-driven transfer for an intercity board meeting. Driver waited ahead of schedule and the cabin was whisper quiet throughout the drive.",
    name: "Arif Chowdhury",
    role: "Director · Chattogram",
    vehicle: "Executive Chauffeur Tier",
  },
];

/**
 * Editorial 3-column verified client testimonials wrapped in SpotlightSurface.
 */
export function ClientChroniclesSection() {
  const prefersReduced = useReducedMotion();

  return (
    <section className="border-b border-hairline">
      <div className="border-b border-hairline px-4 py-10 sm:px-8">
        <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-ember-text">
          04 / Client Chronicles
        </p>
        <h2 className="mt-2 font-display text-4xl text-ink">
          Trusted by Frequent Drivers
        </h2>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3">
        {TESTIMONIALS.map((item, idx) => (
          <motion.div
            key={item.name}
            initial={prefersReduced ? undefined : { opacity: 0, y: 16 }}
            whileInView={prefersReduced ? undefined : { opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{
              duration: 0.5,
              delay: idx * 0.08,
              ease: EASE_EDITORIAL,
            }}
            className="border-b border-hairline lg:border-b-0 lg:border-r lg:last:border-r-0"
          >
            <SpotlightSurface
              size={300}
              className="flex h-full flex-col justify-between bg-surface p-7 sm:p-8"
            >
              <div>
                <div
                  className="flex items-center gap-1 text-ember-text"
                  aria-label="5 out of 5 stars"
                >
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star
                      key={i}
                      className="h-3.5 w-3.5 fill-current"
                      aria-hidden="true"
                    />
                  ))}
                </div>
                <blockquote className="mt-5 font-display text-2xl leading-snug text-ink">
                  “{item.quote}”
                </blockquote>
              </div>

              <div className="mt-8 flex items-end justify-between gap-4 border-t border-hairline pt-4">
                <div>
                  <div className="text-sm font-medium text-ink">
                    {item.name}
                  </div>
                  <div className="font-mono text-[10px] uppercase tracking-[0.1em] text-muted">
                    {item.role}
                  </div>
                </div>
                <span className="shrink-0 border border-hairline bg-inset px-2.5 py-1 font-mono text-[10px] text-silver">
                  {item.vehicle}
                </span>
              </div>
            </SpotlightSurface>
          </motion.div>
        ))}
      </div>
    </section>
  );
}
