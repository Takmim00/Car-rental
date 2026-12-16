"use client";

import { ArrowUpRight, Mail, MapPin, Phone } from "lucide-react";
import Link from "next/link";
import { useState, type FormEvent } from "react";
import toast from "react-hot-toast";
import {
  FaFacebookF,
  FaInstagram,
  FaLinkedinIn,
  FaXTwitter,
} from "react-icons/fa6";

const NAVIGATION_LINKS = [
  { label: "Home", href: "/" },
  { label: "Explore Fleet", href: "/availableCar" },
  { label: "Concierge Services", href: "/services" },
  { label: "About & Lounges", href: "/about" },
];

const ACCOUNT_LINKS = [
  { label: "My Bookings", href: "/myBooking" },
  { label: "My Garage", href: "/myCar" },
  { label: "List a Vehicle", href: "/addCar" },
  { label: "Member Sign In", href: "/login" },
];

const SOCIALS = [
  { icon: FaInstagram, label: "Instagram" },
  { icon: FaFacebookF, label: "Facebook" },
  { icon: FaXTwitter, label: "X" },
  { icon: FaLinkedinIn, label: "LinkedIn" },
];

export default function Footer() {
  const [email, setEmail] = useState("");

  const handleSubscribe = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!email.trim()) return;
    toast.success("Subscribed to Carola Private Editions.");
    setEmail("");
  };

  return (
    <footer className="border-t border-white/[0.07] bg-ink-950">
      <div className="container-lux py-16">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-12">
          {/* Brand Column */}
          <div className="lg:col-span-4">
            <Link href="/" className="inline-flex items-center gap-3">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-gold-400/40 bg-gold-400/10">
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  className="h-4 w-4 text-gold-300"
                  stroke="currentColor"
                  strokeWidth={2}
                >
                  <circle cx="12" cy="12" r="9" />
                  <path d="M12 3v9m0 0-6.5 4.5M12 12l6.5 4.5" />
                </svg>
              </span>
              <span className="font-display text-lg font-bold tracking-[0.26em] text-ivory">
                CAROLA
              </span>
            </Link>

            <p className="mt-4 max-w-xs text-sm leading-relaxed text-mist">
              Curated luxury mobility and supercar rentals with doorstep
              delivery, comprehensive coverage, and 24/7 private concierge.
            </p>

            <div className="mt-6 flex items-center gap-2">
              {SOCIALS.map(({ icon: Icon, label }) => (
                <a
                  key={label}
                  href="#"
                  aria-label={label}
                  className="flex h-9 w-9 items-center justify-center rounded-xl border border-white/10 bg-white/[0.02] text-mist transition-colors hover:border-gold-400/50 hover:text-gold-300"
                >
                  <Icon size={13} />
                </a>
              ))}
            </div>
          </div>

          {/* Navigation */}
          <div className="lg:col-span-2">
            <h4 className="text-[11px] font-semibold uppercase tracking-[0.22em] text-gold-400">
              Platform
            </h4>
            <ul className="mt-4 space-y-2.5">
              {NAVIGATION_LINKS.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="group inline-flex items-center gap-1 text-sm text-mist transition-colors hover:text-ivory"
                  >
                    {link.label}
                    <ArrowUpRight
                      size={13}
                      className="opacity-0 transition-opacity group-hover:opacity-100"
                    />
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Account */}
          <div className="lg:col-span-2">
            <h4 className="text-[11px] font-semibold uppercase tracking-[0.22em] text-gold-400">
              Members
            </h4>
            <ul className="mt-4 space-y-2.5">
              {ACCOUNT_LINKS.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="group inline-flex items-center gap-1 text-sm text-mist transition-colors hover:text-ivory"
                  >
                    {link.label}
                    <ArrowUpRight
                      size={13}
                      className="opacity-0 transition-opacity group-hover:opacity-100"
                    />
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact & Dispatch */}
          <div className="lg:col-span-4">
            <h4 className="text-[11px] font-semibold uppercase tracking-[0.22em] text-gold-400">
              Concierge Desk
            </h4>
            <ul className="mt-4 space-y-2.5 text-sm text-mist">
              <li className="flex items-center gap-2.5">
                <MapPin size={15} className="shrink-0 text-gold-400" />
                57 Gulshan Avenue, Dhaka 1212
              </li>
              <li className="flex items-center gap-2.5">
                <Phone size={15} className="shrink-0 text-gold-400" />
                +880 1700-000000
              </li>
              <li className="flex items-center gap-2.5">
                <Mail size={15} className="shrink-0 text-gold-400" />
                concierge@carola.com
              </li>
            </ul>

            <form
              onSubmit={handleSubscribe}
              className="mt-5 flex items-center gap-2 rounded-xl border border-white/10 bg-ink-900 p-1.5 focus-within:border-gold-400/50"
            >
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Private fleet updates via email"
                className="min-w-0 flex-1 bg-transparent px-3 text-xs text-ivory outline-none placeholder:text-mist/60"
                aria-label="Newsletter email"
                required
              />
              <button
                type="submit"
                className="btn-gold !rounded-lg !px-4 !py-2 text-xs"
              >
                Join
              </button>
            </form>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-white/[0.06] pt-6 text-xs text-mist sm:flex-row">
          <p>© {new Date().getFullYear()} Carola Mobility. All rights reserved.</p>
          <div className="flex gap-6">
            <Link href="/about" className="hover:text-ivory">
              FAQ
            </Link>
            <Link href="/services" className="hover:text-ivory">
              Membership
            </Link>
            <Link href="/availableCar" className="hover:text-ivory">
              Fleet Terms
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
