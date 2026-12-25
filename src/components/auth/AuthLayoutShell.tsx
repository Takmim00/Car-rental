"use client";

import { motion, useReducedMotion } from "framer-motion";
import { ArrowLeft, Lock, Star } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";
import { BrandLogo, ThemeToggle } from "@/components/ui";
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
  mode: "login" | "signup" | "reset";
  redirectQuery?: string;
  imageSrc: string;
  imageAlt: string;
  quote: string;
  quoteAuthor: string;
  quoteMeta: string;
}

/**
 * Clean, distraction-free full-viewport split-card authentication shell
 * with vivid studio photography, segmented mode switcher, and Day/Nocturne support.
 */
export default function AuthLayoutShell({
  children,
  mode,
  redirectQuery = "",
  imageSrc,
  imageAlt,
  quote,
  quoteAuthor,
  quoteMeta,
}: AuthLayoutShellProps) {
  const { theme } = useTheme();
  const isLight = theme === "light";
  const prefersReduced = useReducedMotion();

  const loginHref = redirectQuery
    ? `/login?redirect=${encodeURIComponent(redirectQuery)}`
    : "/login";
  const signupHref = redirectQuery
    ? `/signup?redirect=${encodeURIComponent(redirectQuery)}`
    : "/signup";

  return (
    <div
      className="relative flex min-h-screen flex-col bg-canvas px-4 py-4 sm:px-6 sm:py-5 lg:px-10"
      style={{
        backgroundImage: isLight
          ? "radial-gradient(60% 45% at 50% 0%, rgba(185,56,32,0.06) 0%, rgba(247,245,240,0) 70%)"
          : "radial-gradient(60% 45% at 50% 0%, rgba(200,69,45,0.12) 0%, rgba(13,14,16,0) 70%)",
      }}
    >
      {/* Minimal Single Top Bar */}
      <header className="mx-auto flex w-full max-w-[1120px] items-center justify-between gap-4 pb-4">
        <Link href="/" className="inline-flex items-center">
          <BrandLogo size="md" />
        </Link>

        <div className="flex items-center gap-2.5 sm:gap-3">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 rounded-xl border border-hairline bg-surface px-3 py-1.5 text-xs font-medium text-silver transition-colors hover:border-border-strong hover:text-ink"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span className="hidden sm:inline">Back to Showroom</span>
            <span className="sm:hidden">Back</span>
          </Link>
          <ThemeToggle className="rounded-xl" />
        </div>
      </header>

      {/* Elevated Split-Card Container */}
      <div className="flex flex-1 items-center justify-center">
        <motion.div
          initial={prefersReduced ? undefined : { opacity: 0, y: 18, scale: 0.99 }}
          animate={prefersReduced ? undefined : { opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.48, ease: [0.22, 1, 0.36, 1] }}
          className={`grid w-full max-w-[1120px] grid-cols-1 overflow-hidden rounded-2xl border border-hairline bg-surface lg:min-h-[580px] lg:grid-cols-12 ${
            isLight
              ? "shadow-[0_28px_80px_-32px_rgba(18,20,24,0.2)]"
              : "shadow-[0_32px_90px_-30px_rgba(0,0,0,0.85)]"
          }`}
        >
          {/* Left Vivid Studio Visual Column */}
          <div className="hidden p-3 lg:col-span-5 lg:flex">
            <div className="relative flex h-full w-full flex-col justify-between overflow-hidden rounded-xl bg-[#0D0E10]">
              <img
                src={imageSrc}
                alt={imageAlt}
                className="absolute inset-0 h-full w-full object-cover object-center opacity-90 transition-transform duration-700 hover:scale-[1.02]"
              />
              {/* Scrim strictly behind bottom quote so the vehicle stays vivid & sharp */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0D0E10]/92 via-[#0D0E10]/18 to-[#0D0E10]/35"
              />

              <div className="relative z-10 p-5">
                <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-[#0D0E10]/55 px-3 py-1 font-mono text-[10px] uppercase tracking-[0.14em] text-[#F4F2EE] backdrop-blur-md">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#E05A42]" />
                  Private Garage · Dhaka &amp; Chattogram
                </span>
              </div>

              <div className="relative z-10 p-5">
                <div className="rounded-xl border border-white/15 bg-[#0D0E10]/70 p-5 text-[#F4F2EE] backdrop-blur-md">
                  <div
                    className="flex items-center gap-1 text-[#E05A42]"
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
                  <blockquote className="mt-3 font-display text-xl leading-snug text-[#F4F2EE]">
                    “{quote}”
                  </blockquote>
                  <div className="mt-4 flex items-center justify-between gap-2 border-t border-white/12 pt-3">
                    <div>
                      <div className="text-xs font-medium text-[#F4F2EE]">
                        {quoteAuthor}
                      </div>
                      <div className="font-mono text-[10px] text-[#B8BEC9]">
                        {quoteMeta}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Right Form Column */}
          <div className="flex flex-col justify-center px-6 py-7 sm:px-10 sm:py-8 lg:col-span-7 lg:px-14 lg:py-9">
            <div className="mx-auto w-full max-w-[420px]">
              {/* Segmented Pill Mode Switcher */}
              {(mode === "login" || mode === "signup") && (
                <div
                  role="tablist"
                  aria-label="Authentication mode"
                  className="mb-5 grid grid-cols-2 rounded-xl border border-hairline bg-inset p-1"
                >
                  <Link
                    href={loginHref}
                    role="tab"
                    aria-selected={mode === "login"}
                    className={`rounded-lg py-2 text-center text-xs font-medium transition-all ${
                      mode === "login"
                        ? "bg-surface text-ink shadow-sm"
                        : "text-silver hover:text-ink"
                    }`}
                  >
                    Sign In
                  </Link>
                  <Link
                    href={signupHref}
                    role="tab"
                    aria-selected={mode === "signup"}
                    className={`rounded-lg py-2 text-center text-xs font-medium transition-all ${
                      mode === "signup"
                        ? "bg-surface text-ink shadow-sm"
                        : "text-silver hover:text-ink"
                    }`}
                  >
                    Create Account
                  </Link>
                </div>
              )}

              {children}
            </div>
          </div>
        </motion.div>
      </div>

      {/* Minimal Security Footer */}
      <footer className="mx-auto flex w-full max-w-[1120px] items-center justify-center gap-2 pt-4 text-center font-mono text-[10px] uppercase tracking-[0.14em] text-muted">
        <Lock className="h-3 w-3" aria-hidden="true" />
        <span>Encrypted Firebase Auth · Instant Stripe &amp; Cash Settlement</span>
      </footer>
    </div>
  );
}
