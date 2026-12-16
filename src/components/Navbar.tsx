"use client";

import {
  AnimatePresence,
  motion,
  useMotionValueEvent,
  useScroll,
} from "motion/react";
import {
  CalendarCheck,
  CarFront,
  LogOut,
  Menu,
  Plus,
  X,
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { cn, EASE_LUX, initials } from "@/lib/utils";
import { useAuth } from "@/providers/AuthProvider";

const NAV_LINKS = [
  { href: "/", label: "Home" },
  { href: "/availableCar", label: "Fleet" },
  { href: "/#experience", label: "Experience" },
  { href: "/#membership", label: "Membership" },
  { href: "/#contact", label: "Contact" },
];

const ACCOUNT_LINKS = [
  { href: "/myBooking", label: "My Bookings", icon: CalendarCheck },
  { href: "/myCar", label: "My Garage", icon: CarFront },
  { href: "/addCar", label: "List a Car", icon: Plus },
];

function Avatar({
  src,
  name,
  email,
  size = 38,
}: {
  src: string | null;
  name: string | null;
  email: string | null;
  size?: number;
}) {
  if (src) {
    return (
      <img
        src={src}
        alt={name || "Profile"}
        referrerPolicy="no-referrer"
        className="rounded-full border border-gold-500/40 object-cover"
        style={{ width: size, height: size }}
      />
    );
  }
  return (
    <span
      className="flex items-center justify-center rounded-full border border-gold-500/40 bg-gold-500/10 text-xs font-semibold text-gold-300"
      style={{ width: size, height: size }}
    >
      {initials(name, email)}
    </span>
  );
}

export default function Navbar() {
  const pathname = usePathname();
  const { user, logout } = useAuth();
  const { scrollY } = useScroll();
  const [scrolled, setScrolled] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);

  useMotionValueEvent(scrollY, "change", (latest) => {
    const previous = scrollY.getPrevious() ?? 0;
    setScrolled(latest > 24);
    setHidden(latest > previous && latest > 320);
  });

  useEffect(() => {
    setMenuOpen(false);
    setProfileOpen(false);
  }, [pathname]);

  const isActive = (href: string) => {
    if (href.startsWith("/#")) return false;
    if (href === "/") return pathname === "/";
    return pathname?.startsWith(href);
  };

  const handleLogout = async () => {
    setProfileOpen(false);
    setMenuOpen(false);
    await logout();
  };

  return (
    <>
      <motion.header
        animate={{ y: hidden && !menuOpen ? -120 : 0 }}
        transition={{ duration: 0.5, ease: EASE_LUX }}
        className="fixed inset-x-0 top-0 z-50"
      >
        <div
          className={cn(
            "transition-all duration-700 ease-lux",
            scrolled ? "pt-3" : "pt-6"
          )}
        >
          <div className="container-lux">
            <nav
              className={cn(
                "flex items-center justify-between rounded-full py-2.5 pl-6 pr-2.5 transition-all duration-700 ease-lux",
                scrolled
                  ? "glass shadow-[0_20px_60px_-20px_rgba(0,0,0,0.8)]"
                  : "border border-transparent"
              )}
            >
              <Link
                href="/"
                className="font-display text-xl tracking-[0.35em] text-ivory sm:text-2xl"
              >
                CAROLA<span className="text-gold-500">.</span>
              </Link>

              <ul className="hidden items-center gap-1 lg:flex">
                {NAV_LINKS.map((link) => (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      className={cn(
                        "relative rounded-full px-4 py-2 text-[13px] tracking-wide transition-colors duration-300",
                        isActive(link.href)
                          ? "text-ivory"
                          : "text-mist hover:text-ivory"
                      )}
                    >
                      {isActive(link.href) && (
                        <motion.span
                          layoutId="nav-active"
                          className="absolute inset-0 rounded-full bg-white/[0.06]"
                          transition={{ type: "spring", stiffness: 380, damping: 32 }}
                        />
                      )}
                      <span className="relative">{link.label}</span>
                    </Link>
                  </li>
                ))}
              </ul>

              <div className="flex items-center gap-2">
                {user ? (
                  <div className="relative hidden lg:block">
                    <button
                      type="button"
                      onClick={() => setProfileOpen((v) => !v)}
                      className="flex items-center gap-3 rounded-full py-1 pl-1 pr-4 transition-colors hover:bg-white/[0.05]"
                      aria-label="Open account menu"
                    >
                      <Avatar
                        src={user.photoURL}
                        name={user.displayName}
                        email={user.email}
                      />
                      <span className="max-w-[120px] truncate text-sm text-ivory">
                        {user.displayName || "Account"}
                      </span>
                    </button>

                    <AnimatePresence>
                      {profileOpen && (
                        <>
                          <div
                            className="fixed inset-0 z-40"
                            onClick={() => setProfileOpen(false)}
                          />
                          <motion.div
                            initial={{ opacity: 0, y: 10, scale: 0.97 }}
                            animate={{ opacity: 1, y: 0, scale: 1 }}
                            exit={{ opacity: 0, y: 8, scale: 0.98 }}
                            transition={{ duration: 0.3, ease: EASE_LUX }}
                            className="glass absolute right-0 top-14 z-50 w-72 rounded-2xl p-2 shadow-2xl"
                          >
                            <div className="flex items-center gap-3 border-b border-white/5 px-3 pb-4 pt-3">
                              <Avatar
                                src={user.photoURL}
                                name={user.displayName}
                                email={user.email}
                                size={44}
                              />
                              <div className="min-w-0">
                                <p className="truncate font-medium">
                                  {user.displayName || "Member"}
                                </p>
                                <p className="truncate text-xs text-mist">
                                  {user.email}
                                </p>
                              </div>
                            </div>
                            <div className="py-2">
                              {ACCOUNT_LINKS.map(({ href, label, icon: Icon }) => (
                                <Link
                                  key={href}
                                  href={href}
                                  className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-mist transition-colors hover:bg-white/[0.05] hover:text-ivory"
                                >
                                  <Icon size={16} className="text-gold-400" />
                                  {label}
                                </Link>
                              ))}
                            </div>
                            <button
                              type="button"
                              onClick={handleLogout}
                              className="flex w-full items-center gap-3 rounded-xl border-t border-white/5 px-3 py-3 text-sm text-mist transition-colors hover:bg-white/[0.05] hover:text-ivory"
                            >
                              <LogOut size={16} />
                              Sign out
                            </button>
                          </motion.div>
                        </>
                      )}
                    </AnimatePresence>
                  </div>
                ) : (
                  <Link
                    href="/login"
                    className="hidden px-3 text-sm text-mist transition-colors hover:text-ivory lg:inline-flex"
                  >
                    Sign in
                  </Link>
                )}

                <Link
                  href="/availableCar"
                  className="btn-gold hidden !px-5 !py-2.5 text-xs sm:inline-flex"
                >
                  Reserve now
                </Link>

                <button
                  type="button"
                  onClick={() => setMenuOpen(true)}
                  className="flex h-11 w-11 items-center justify-center rounded-full border border-white/10 text-ivory transition-colors hover:border-gold-500/60 lg:hidden"
                  aria-label="Open menu"
                >
                  <Menu size={18} />
                </button>
              </div>
            </nav>
          </div>
        </div>
      </motion.header>

      {/* Mobile full-screen menu */}
      <AnimatePresence>
        {menuOpen && (
          <motion.div
            initial={{ clipPath: "circle(0% at 92% 6%)" }}
            animate={{ clipPath: "circle(150% at 92% 6%)" }}
            exit={{ clipPath: "circle(0% at 92% 6%)" }}
            transition={{ duration: 0.8, ease: EASE_LUX }}
            className="fixed inset-0 z-[60] flex flex-col bg-ink-950/98 backdrop-blur-2xl lg:hidden"
            data-lenis-prevent
          >
            <div className="container-lux flex items-center justify-between pt-8">
              <span className="font-display text-xl tracking-[0.35em]">
                CAROLA<span className="text-gold-500">.</span>
              </span>
              <button
                type="button"
                onClick={() => setMenuOpen(false)}
                className="flex h-11 w-11 items-center justify-center rounded-full border border-white/10"
                aria-label="Close menu"
              >
                <X size={18} />
              </button>
            </div>

            <div className="container-lux flex flex-1 flex-col justify-center gap-2 overflow-y-auto py-10">
              {NAV_LINKS.map((link, i) => (
                <motion.div
                  key={link.href}
                  initial={{ opacity: 0, y: 30 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.25 + i * 0.06, duration: 0.7, ease: EASE_LUX }}
                >
                  <Link
                    href={link.href}
                    onClick={() => setMenuOpen(false)}
                    className={cn(
                      "font-display text-5xl transition-colors",
                      isActive(link.href) ? "text-gold-300" : "text-ivory hover:text-gold-300"
                    )}
                  >
                    {link.label}
                  </Link>
                </motion.div>
              ))}

              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.6 }}
                className="mt-10 border-t border-white/10 pt-8"
              >
                {user ? (
                  <div className="space-y-1">
                    <div className="mb-5 flex items-center gap-3">
                      <Avatar
                        src={user.photoURL}
                        name={user.displayName}
                        email={user.email}
                        size={48}
                      />
                      <div>
                        <p className="font-medium">{user.displayName || "Member"}</p>
                        <p className="text-sm text-mist">{user.email}</p>
                      </div>
                    </div>
                    {ACCOUNT_LINKS.map(({ href, label, icon: Icon }) => (
                      <Link
                        key={href}
                        href={href}
                        onClick={() => setMenuOpen(false)}
                        className="flex items-center gap-3 py-2.5 text-mist hover:text-ivory"
                      >
                        <Icon size={18} className="text-gold-400" />
                        {label}
                      </Link>
                    ))}
                    <button
                      type="button"
                      onClick={handleLogout}
                      className="flex items-center gap-3 py-2.5 text-mist hover:text-ivory"
                    >
                      <LogOut size={18} />
                      Sign out
                    </button>
                  </div>
                ) : (
                  <div className="flex flex-col gap-3 sm:flex-row">
                    <Link href="/login" onClick={() => setMenuOpen(false)} className="btn-outline">
                      Sign in
                    </Link>
                    <Link href="/register" onClick={() => setMenuOpen(false)} className="btn-gold">
                      Become a member
                    </Link>
                  </div>
                )}
              </motion.div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
