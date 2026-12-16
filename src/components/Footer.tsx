import { ArrowUpRight, Mail, MapPin, Phone } from "lucide-react";
import Link from "next/link";
import { FaFacebookF, FaInstagram, FaLinkedinIn, FaXTwitter } from "react-icons/fa6";

const COLUMNS = [
  {
    title: "Explore",
    links: [
      { label: "The Fleet", href: "/availableCar" },
      { label: "Experience", href: "/#experience" },
      { label: "Membership", href: "/#membership" },
      { label: "List your car", href: "/addCar" },
    ],
  },
  {
    title: "Account",
    links: [
      { label: "My bookings", href: "/myBooking" },
      { label: "My garage", href: "/myCar" },
      { label: "Sign in", href: "/login" },
      { label: "Become a member", href: "/register" },
    ],
  },
];

const SOCIALS = [
  { icon: FaInstagram, label: "Instagram" },
  { icon: FaFacebookF, label: "Facebook" },
  { icon: FaXTwitter, label: "X" },
  { icon: FaLinkedinIn, label: "LinkedIn" },
];

export default function Footer() {
  return (
    <footer
      id="contact"
      className="relative overflow-hidden border-t border-white/5 bg-ink-950 pt-24"
    >
      <div
        aria-hidden
        className="pointer-events-none absolute -bottom-40 left-1/2 h-[400px] w-[1000px] -translate-x-1/2 rounded-full bg-gold-500/[0.06] blur-[120px]"
      />

      <div className="container-lux relative grid gap-16 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <span className="eyebrow">Private concierge</span>
          <h3 className="heading-md mt-5 max-w-md">
            Let&apos;s plan your next{" "}
            <em className="text-gold-gradient not-italic">unforgettable</em> drive.
          </h3>
          <form className="mt-8 flex max-w-md items-center gap-2 rounded-full border border-white/10 bg-white/[0.03] p-1.5 focus-within:border-gold-500/50">
            <input
              type="email"
              placeholder="Your email for private offers"
              className="flex-1 bg-transparent px-4 text-sm text-ivory outline-none placeholder:text-mist/60"
              aria-label="Email address"
            />
            <button type="button" className="btn-gold !px-5 !py-2.5 text-xs">
              Subscribe
            </button>
          </form>
        </div>

        <div className="grid grid-cols-2 gap-10 sm:grid-cols-3 lg:col-span-7">
          {COLUMNS.map((col) => (
            <div key={col.title}>
              <h4 className="text-[11px] uppercase tracking-[0.3em] text-gold-400">
                {col.title}
              </h4>
              <ul className="mt-6 space-y-3.5">
                {col.links.map((link) => (
                  <li key={link.label}>
                    <Link
                      href={link.href}
                      className="group inline-flex items-center gap-1 text-sm text-mist transition-colors hover:text-ivory"
                    >
                      {link.label}
                      <ArrowUpRight
                        size={13}
                        className="opacity-0 transition-all duration-300 group-hover:-translate-y-0.5 group-hover:opacity-100"
                      />
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}

          <div className="col-span-2 sm:col-span-1">
            <h4 className="text-[11px] uppercase tracking-[0.3em] text-gold-400">
              Contact
            </h4>
            <ul className="mt-6 space-y-3.5 text-sm text-mist">
              <li className="flex items-start gap-2.5">
                <MapPin size={15} className="mt-0.5 shrink-0 text-gold-500" />
                57 Gulshan Avenue, Dhaka
              </li>
              <li className="flex items-center gap-2.5">
                <Phone size={15} className="shrink-0 text-gold-500" />
                +880 1700-000000
              </li>
              <li className="flex items-center gap-2.5">
                <Mail size={15} className="shrink-0 text-gold-500" />
                concierge@carola.com
              </li>
            </ul>
          </div>
        </div>
      </div>

      <div
        aria-hidden
        className="pointer-events-none mt-20 select-none text-center font-display text-[24vw] leading-[0.75] tracking-[0.08em] text-white/[0.03]"
      >
        CAROLA
      </div>

      <div className="relative border-t border-white/5 pb-24 lg:pb-0">
        <div className="container-lux flex flex-col items-center justify-between gap-5 py-8 text-xs text-mist sm:flex-row">
          <p>© {new Date().getFullYear()} Carola Luxury Mobility. All rights reserved.</p>
          <div className="flex items-center gap-2">
            {SOCIALS.map(({ icon: Icon, label }) => (
              <a
                key={label}
                href="#"
                aria-label={label}
                className="flex h-9 w-9 items-center justify-center rounded-full border border-white/10 transition-all hover:border-gold-500/60 hover:text-gold-300"
              >
                <Icon size={13} />
              </a>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
}
