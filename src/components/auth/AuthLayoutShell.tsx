"use client";

import { motion, useReducedMotion } from "framer-motion";
import { ArrowLeft, ShieldCheck, Star, Zap } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";
import { BrandLogo, SpotlightSurface, ThemeToggle } from "@/components/ui";
import { useTheme } from "@/providers/ThemeProvider";

export function GoogleIcon({ className = "h-4 w-4" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
      />
      <path
        fill="#34A853"
        d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
      />
      <path
        fill="#FBBC05"
        d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
      />
      <path
        fill="#EA4335"
        d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
      />
    </svg>
  );
}

interface AuthLayoutShellProps {
  children: ReactNode;
  imageSrc: string;
  imageAlt: string;
  eyebrow: string;
  headline: ReactNode;
  subcopy: string;
  showcaseSide?: "left" | "right";
}

const TRUST_CHIPS = [
  { icon: Star, label: "4.98 ★ Verified Fleet" },
  { icon: Zap, label: "Instant Stripe Settlement" },
  { icon: ShieldCheck, label: "Free 24h Reschedule" },
];

/**
 * Full-height split-screen automotive atelier auth shell harmonizing in Day & Nocturne modes.
 */
export default function AuthLayoutShell({
  children,
  imageSrc,
  imageAlt,
  eyebrow,
  headline,
  subcopy,
  showcaseSide = "left",
}: AuthLayoutShellProps) {
  const { theme } = useTheme();
  const isLight = theme === "light";
  const prefersReduced = useReducedMotion();

  const showcasePanel = (
    <div
      className={`relative hidden flex-col justify-between overflow-hidden p-10 lg:col-span-6 lg:flex xl:p-12 ${
        showcaseSide === "left"
          ? "border-r border-hairline"
          : "border-l border-hairline"
      } ${isLight ? "bg-[#ECE8DF] text-[#121418]" : "bg-[#0D0E10] text-[#F4F2EE]"}`}
    >
      <img
        src={imageSrc}
        alt={imageAlt}
        className={`absolute inset-0 h-full w-full object-cover ${
          isLight ? "opacity-35" : "opacity-55"
        }`}
      />
      <div
        aria-hidden="true"
        className={`absolute inset-0 bg-gradient-to-t ${
          isLight
            ? "from-[#ECE8DF] via-[#ECE8DF]/72 to-[#ECE8DF]/55"
            : "from-[#0D0E10] via-[#0D0E10]/55 to-[#0D0E10]/70"
        }`}
      />

      <div className="relative z-10 flex items-center justify-between">
        <Link href="/">
          <BrandLogo size="lg" />
        </Link>
        <span
          className={`border px-3 py-1 font-mono text-[10px] uppercase tracking-[0.14em] backdrop-blur-md ${
            isLight
              ? "border-[#C9C1B3] bg-white/80 text-[#3F4654]"
              : "border-white/15 bg-[#121418]/75 text-[#C8CDD6]"
          }`}
        >
          Atelier Concierge
        </span>
      </div>

      <div className="relative z-10 max-w-lg">
        <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-ember-text">
          {eyebrow}
        </p>
        <h2 className="mt-3 font-display text-5xl leading-[0.96] xl:text-6xl">
          {headline}
        </h2>
        <p
          className={`mt-4 max-w-md text-sm leading-relaxed ${
            isLight ? "text-[#3F4654]" : "text-[#B6BCC7]"
          }`}
        >
          {subcopy}
        </p>

        <div className="mt-7 flex flex-wrap gap-2.5">
          {TRUST_CHIPS.map((chip) => {
            const Icon = chip.icon;
            return (
              <div
                key={chip.label}
                className={`inline-flex items-center gap-2 border px-3 py-2 font-mono text-[10px] uppercase tracking-[0.1em] backdrop-blur-md ${
                  isLight
                    ? "border-[#D5CEC2] bg-white/82 text-[#121418]"
                    : "border-white/15 bg-[#121418]/80 text-[#E6E9EF]"
                }`}
              >
                <Icon className="h-3.5 w-3.5 text-ember-text" aria-hidden="true" />
                <span>{chip.label}</span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );

  const formPanel = (
    <div className="flex flex-col justify-between bg-canvas p-5 sm:p-8 lg:col-span-6 lg:p-10">
      <div className="flex items-center justify-between gap-3">
        <Link
          href="/"
          className="inline-flex items-center gap-2 border border-hairline bg-surface px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.14em] text-silver transition-colors hover:border-border-strong hover:text-ink"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Back to Showroom</span>
        </Link>
        <ThemeToggle />
      </div>

      <div className="my-8 flex flex-1 items-center justify-center">
        <motion.div
          initial={prefersReduced ? undefined : { opacity: 0, y: 16 }}
          animate={prefersReduced ? undefined : { opacity: 1, y: 0 }}
          transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
          className="w-full max-w-md"
        >
          <SpotlightSurface
            size={360}
            className="studio-panel-top border border-hairline bg-surface p-7 shadow-[0_24px_70px_-30px_rgba(0,0,0,0.22)] sm:p-9"
          >
            {children}
          </SpotlightSurface>
        </motion.div>
      </div>

      <div className="text-center font-mono text-[10px] uppercase tracking-[0.14em] text-muted">
        Encrypted Firebase Auth · HTTP-Only Session Cookies
      </div>
    </div>
  );

  return (
    <div className="mx-auto grid min-h-[calc(100vh-64px)] max-w-[1440px] grid-cols-1 border-x border-hairline lg:grid-cols-12">
      {showcaseSide === "left" ? (
        <>
          {showcasePanel}
          {formPanel}
        </>
      ) : (
        <>
          {formPanel}
          {showcasePanel}
        </>
      )}
    </div>
  );
}
