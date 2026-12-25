"use client";

import { ArrowUpRight } from "lucide-react";
import Link from "next/link";
import { useState, type FormEvent } from "react";
import { BrandLogo, carolaToast } from "@/components/ui";

export default function Footer() {
  const [email, setEmail] = useState("");

  const handleSubscribe = (e: FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    carolaToast.success("Subscribed to Carola Private Dispatch", {
      description: `Seasonal fleet drops will arrive at ${email.trim()}.`,
    });
    setEmail("");
  };

  return (
    <footer className="border-t border-hairline bg-surface">
      <div className="mx-auto max-w-[1440px] border-x border-hairline">
        <div className="grid grid-cols-1 border-b border-hairline md:grid-cols-12">
          {/* Brand Column */}
          <div className="border-b border-hairline px-6 py-10 md:col-span-4 md:border-b-0 md:border-r md:px-8">
            <Link href="/">
              <BrandLogo size="md" />
            </Link>
            <p className="mt-4 max-w-xs text-sm leading-relaxed text-silver">
              Private luxury garage and chauffeur mobility across Dhaka and
              Chattogram. Transparent rates, verified handovers, zero hidden
              fees.
            </p>
            <div className="mt-6 space-y-1 font-mono text-xs text-silver">
              <div>Gulshan Avenue, Road 71 · Dhaka 1212</div>
              <div>concierge@carola.rentals</div>
              <div>+880 1700-000000</div>
            </div>
          </div>

          {/* Fleet & Services */}
          <div className="border-b border-hairline px-6 py-10 md:col-span-2 md:border-b-0 md:border-r">
            <h2 className="font-mono text-[10px] uppercase tracking-[0.16em] text-muted">
              Garage
            </h2>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li>
                <Link href="/fleet" className="text-silver hover:text-ink">
                  Available Fleet
                </Link>
              </li>
              <li>
                <Link href="/chauffeur" className="text-silver hover:text-ink">
                  Chauffeur Service
                </Link>
              </li>
              <li>
                <Link href="/locations" className="text-silver hover:text-ink">
                  Pickup Hubs
                </Link>
              </li>
              <li>
                <Link href="/offers" className="text-silver hover:text-ink">
                  Seasonal Offers
                </Link>
              </li>
            </ul>
          </div>

          {/* Company & Legal */}
          <div className="border-b border-hairline px-6 py-10 md:col-span-2 md:border-b-0 md:border-r">
            <h2 className="font-mono text-[10px] uppercase tracking-[0.16em] text-muted">
              Information
            </h2>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li>
                <Link href="/about" className="text-silver hover:text-ink">
                  About Carola
                </Link>
              </li>
              <li>
                <Link href="/faq" className="text-silver hover:text-ink">
                  FAQ
                </Link>
              </li>
              <li>
                <Link href="/contact" className="text-silver hover:text-ink">
                  Contact &amp; Support
                </Link>
              </li>
              <li>
                <Link href="/terms" className="text-silver hover:text-ink">
                  Terms of Service
                </Link>
              </li>
              <li>
                <Link href="/privacy" className="text-silver hover:text-ink">
                  Privacy Policy
                </Link>
              </li>
            </ul>
          </div>

          {/* Private Dispatch & Concierge */}
          <div className="px-6 py-10 md:col-span-4 md:px-8">
            <h2 className="font-mono text-[10px] uppercase tracking-[0.16em] text-muted">
              Private Dispatch
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-silver">
              Receive new fleet arrivals and member privilege codes before
              public release.
            </p>
            <form onSubmit={handleSubscribe} className="mt-4 flex gap-2">
              <label htmlFor="footer-newsletter" className="sr-only">
                Email address for Carola dispatch
              </label>
              <input
                id="footer-newsletter"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@domain.com"
                className="h-10 min-w-0 flex-1 border border-hairline bg-inset px-3 text-sm text-ink placeholder:text-muted focus:border-ember focus:outline-none"
              />
              <button
                type="submit"
                className="h-10 shrink-0 bg-ember px-4 font-mono text-[11px] uppercase tracking-[0.12em] text-white transition-colors hover:bg-ember-hover"
              >
                Join
              </button>
            </form>

            <div className="mt-5 flex flex-wrap items-center gap-4 border-t border-hairline pt-4">
              <a
                href="https://wa.me/8801700000000"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 font-mono text-[11px] uppercase tracking-[0.1em] text-ember-text hover:text-ink"
              >
                <span>WhatsApp Concierge</span>
                <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
              <Link
                href="/login"
                className="font-mono text-[11px] uppercase tracking-[0.1em] text-silver hover:text-ink"
              >
                Member Sign In
              </Link>
            </div>
          </div>
        </div>

        {/* Monumental editorial brand signature */}
        <div
          aria-hidden="true"
          className="overflow-hidden border-t border-hairline px-4 pt-6 sm:px-8"
        >
          <div className="select-none text-center font-display text-[clamp(4.2rem,17vw,14rem)] leading-[0.82] tracking-[0.04em] text-ink/[0.045]">
            CAROLA
          </div>
        </div>

        <div className="flex flex-col items-start justify-between gap-3 border-t border-hairline px-6 py-5 font-mono text-[11px] text-muted sm:flex-row sm:items-center sm:px-8">
          <span>
            © {new Date().getFullYear()} CAROLA PRIVATE GARAGE. ALL RIGHTS
            RESERVED.
          </span>
          <span>TRANSPARENT RATES · SERVER-VERIFIED RESERVATIONS</span>
        </div>
      </div>
    </footer>
  );
}
