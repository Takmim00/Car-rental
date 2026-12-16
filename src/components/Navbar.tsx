"use client";

import { AnimatePresence, motion } from "motion/react";
import {
  CalendarCheck,
  CarFront,
  ChevronDown,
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

const PUBLIC_LINKS = [
  { href: "/", label: "Home" },
  { href: "/availableCar", label: "Fleet" },
  { href: "/services", label: "Services" },
  { href: "/about", label: "About" },
];

const MEMBER_LINKS = [
  { href: "/myBooking", label: "My Bookings", icon: CalendarCheck },
  { href: "/myCar", label: "My Garage", icon: CarFront },
  { href: "/addCar", label: "List Car", icon: Plus },
];

function Avatar({
  src,
  name,
  email,
  size = 34,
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
        alt={name || "Member"}
        referrerPolicy="no-referrer"
        className="rounded-full border border-gold-400/40 object-cover"
        style={{ width: size, height: size }}
      />
    );
  }
  return (
    <span
      className="flex items-center justify-center rounded-full border border-gold-400/40 bg-gold-400/15 text-xs font-semibold text-gold-300"
      style={{ width: size, height: size }}
    >
      {initials(name, email)}
    </span>
  );
}

export default function Navbar() {
  const pathname = usePathname();
  const { user, logout } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);

  useEffect(() => {
    setMenuOpen(false);
    setProfileOpen(false);
  }, [pathname]);

  const isActive = (href: string) => {
    if (href === "/") return pathname === "/";
    return pathname === href || pathname?.startsWith(`${href}/`);
  };

  const handleLogout = async () => {
    setProfileOpen(false);
    setMenuOpen(false);
    await logout();
  };

  return (
    <>
      <header className="fixed inset-x-0 top-0 z-50 h-[72px] border-b border-white/[0.07] bg-ink-950/85 backdrop-blur-xl">
        <div className="container-lux flex h-full items-center justify-between gap-4">
          {/* Brand */}
          <Link href="/" className="flex items-center gap-3">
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

          {/* Center Primary Navigation */}
          <nav
            aria-label="Primary"
            className="hidden items-center gap-1 lg:flex"
          >
            {PUBLIC_LINKS.map((link) => {
              const active = isActive(link.href);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={cn(
                    "relative rounded-lg px-3.5 py-2 text-sm font-medium transition-colors",
                    active ? "text-ivory" : "text-mist hover:text-ivory"
                  )}
                >
                  {link.label}
                  {active && (
                    <motion.span
                      layoutId="navbar-indicator"
                      transition={{ type: "spring", stiffness: 380, damping: 32 }}
                      className="absolute inset-x-3 -bottom-[17px] h-[2px] rounded-full bg-gold-400"
                    />
                  )}
                </Link>
              );
            })}

            {user && (
              <>
                <span className="mx-2 h-4 w-px bg-white/10" />
                <Link
                  href="/myBooking"
                  className={cn(
                    "relative rounded-lg px-3.5 py-2 text-sm font-medium transition-colors",
                    isActive("/myBooking")
                      ? "text-ivory"
                      : "text-mist hover:text-ivory"
                  )}
                >
                  My Bookings
                  {isActive("/myBooking") && (
                    <motion.span
                      layoutId="navbar-indicator"
                      transition={{ type: "spring", stiffness: 380, damping: 32 }}
                      className="absolute inset-x-3 -bottom-[17px] h-[2px] rounded-full bg-gold-400"
                    />
                  )}
                </Link>
                <Link
                  href="/myCar"
                  className={cn(
                    "relative rounded-lg px-3.5 py-2 text-sm font-medium transition-colors",
                    isActive("/myCar")
                      ? "text-ivory"
                      : "text-mist hover:text-ivory"
                  )}
                >
                  My Garage
                  {isActive("/myCar") && (
                    <motion.span
                      layoutId="navbar-indicator"
                      transition={{ type: "spring", stiffness: 380, damping: 32 }}
                      className="absolute inset-x-3 -bottom-[17px] h-[2px] rounded-full bg-gold-400"
                    />
                  )}
                </Link>
              </>
            )}
          </nav>

          {/* Right Actions */}
          <div className="flex items-center gap-2.5">
            {user ? (
              <>
                <Link
                  href="/addCar"
                  className="btn-outline hidden !rounded-xl !px-3.5 !py-2 text-xs sm:inline-flex"
                >
                  <Plus size={14} className="text-gold-400" /> List Car
                </Link>

                <div className="relative hidden lg:block">
                  <button
                    type="button"
                    onClick={() => setProfileOpen((v) => !v)}
                    className="flex items-center gap-2 rounded-xl border border-white/10 bg-white/[0.03] py-1.5 pl-1.5 pr-3 transition-colors hover:border-gold-400/40"
                    aria-label="Account menu"
                  >
                    <Avatar
                      src={user.photoURL}
                      name={user.displayName}
                      email={user.email}
                      size={30}
                    />
                    <span className="max-w-[110px] truncate text-xs font-medium text-ivory">
                      {user.displayName || "Member"}
                    </span>
                    <ChevronDown size={14} className="text-mist" />
                  </button>

                  <AnimatePresence>
                    {profileOpen && (
                      <>
                        <div
                          className="fixed inset-0 z-40"
                          onClick={() => setProfileOpen(false)}
                        />
                        <motion.div
                          initial={{ opacity: 0, y: 8, scale: 0.97 }}
                          animate={{ opacity: 1, y: 0, scale: 1 }}
                          exit={{ opacity: 0, y: 6, scale: 0.97 }}
                          transition={{ duration: 0.2, ease: EASE_LUX }}
                          className="glass-panel absolute right-0 top-12 z-50 w-64 rounded-2xl p-2 shadow-2xl"
                        >
                          <div className="flex items-center gap-3 border-b border-white/[0.07] px-3 pb-3 pt-2">
                            <Avatar
                              src={user.photoURL}
                              name={user.displayName}
                              email={user.email}
                              size={38}
                            />
                            <div className="min-w-0">
                              <p className="truncate text-sm font-semibold text-ivory">
                                {user.displayName || "Member"}
                              </p>
                              <p className="truncate text-xs text-mist">
                                {user.email}
                              </p>
                            </div>
                          </div>

                          <div className="py-1.5">
                            {MEMBER_LINKS.map(({ href, label, icon: Icon }) => (
                              <Link
                                key={href}
                                href={href}
                                className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm text-mist transition-colors hover:bg-white/[0.06] hover:text-ivory"
                              >
                                <Icon size={15} className="text-gold-400" />
                                {label}
                              </Link>
                            ))}
                          </div>

                          <button
                            type="button"
                            onClick={handleLogout}
                            className="flex w-full items-center gap-2.5 rounded-xl border-t border-white/[0.07] px-3 py-2.5 text-sm text-red-300 transition-colors hover:bg-red-500/10"
                          >
                            <LogOut size={15} />
                            Sign Out
                          </button>
                        </motion.div>
                      </>
                    )}
                  </AnimatePresence>
                </div>
              </>
            ) : (
              <>
                <Link
                  href="/login"
                  className="hidden px-3 py-2 text-sm font-medium text-mist transition-colors hover:text-ivory sm:inline-flex"
                >
                  Sign In
                </Link>
                <Link
                  href="/availableCar"
                  className="btn-gold hidden !px-4 !py-2.5 text-xs sm:inline-flex"
                >
                  Book a Car
                </Link>
              </>
            )}

            <button
              type="button"
              onClick={() => setMenuOpen(true)}
              className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/10 bg-white/[0.03] text-ivory transition-colors hover:border-gold-400/50 lg:hidden"
              aria-label="Open menu"
            >
              <Menu size={18} />
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Navigation Drawer */}
      <AnimatePresence>
        {menuOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="fixed inset-0 z-[60] bg-black/70 backdrop-blur-sm lg:hidden"
          >
            <motion.div
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ duration: 0.35, ease: EASE_LUX }}
              className="ml-auto flex h-full w-full max-w-sm flex-col border-l border-white/10 bg-ink-950 p-6"
            >
              <div className="flex items-center justify-between border-b border-white/[0.07] pb-4">
                <span className="font-display text-lg font-bold tracking-[0.26em] text-ivory">
                  CAROLA
                </span>
                <button
                  type="button"
                  onClick={() => setMenuOpen(false)}
                  className="flex h-9 w-9 items-center justify-center rounded-xl border border-white/10 text-ivory"
                  aria-label="Close menu"
                >
                  <X size={16} />
                </button>
              </div>

              <div className="mt-6 flex-1 space-y-1 overflow-y-auto">
                <p className="px-3 pb-1 text-[10px] font-semibold uppercase tracking-[0.22em] text-mist">
                  Navigation
                </p>
                {PUBLIC_LINKS.map((link) => (
                  <Link
                    key={link.href}
                    href={link.href}
                    onClick={() => setMenuOpen(false)}
                    className={cn(
                      "block rounded-xl px-3 py-3 text-base font-medium transition-colors",
                      isActive(link.href)
                        ? "bg-gold-400/10 text-gold-300"
                        : "text-ivory hover:bg-white/[0.04]"
                    )}
                  >
                    {link.label}
                  </Link>
                ))}

                {user && (
                  <div className="pt-5">
                    <p className="px-3 pb-1 text-[10px] font-semibold uppercase tracking-[0.22em] text-mist">
                      Account
                    </p>
                    {MEMBER_LINKS.map(({ href, label, icon: Icon }) => (
                      <Link
                        key={href}
                        href={href}
                        onClick={() => setMenuOpen(false)}
                        className={cn(
                          "flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium transition-colors",
                          isActive(href)
                            ? "bg-gold-400/10 text-gold-300"
                            : "text-mist hover:bg-white/[0.04] hover:text-ivory"
                        )}
                      >
                        <Icon size={16} className="text-gold-400" />
                        {label}
                      </Link>
                    ))}
                  </div>
                )}
              </div>

              <div className="border-t border-white/[0.07] pt-5">
                {user ? (
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex min-w-0 items-center gap-3">
                      <Avatar
                        src={user.photoURL}
                        name={user.displayName}
                        email={user.email}
                        size={38}
                      />
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-ivory">
                          {user.displayName || "Member"}
                        </p>
                        <p className="truncate text-xs text-mist">
                          {user.email}
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={handleLogout}
                      className="rounded-xl border border-red-500/30 bg-red-500/10 p-2.5 text-red-300"
                      aria-label="Sign out"
                    >
                      <LogOut size={16} />
                    </button>
                  </div>
                ) : (
                  <div className="grid grid-cols-2 gap-3">
                    <Link
                      href="/login"
                      onClick={() => setMenuOpen(false)}
                      className="btn-outline"
                    >
                      Sign In
                    </Link>
                    <Link
                      href="/register"
                      onClick={() => setMenuOpen(false)}
                      className="btn-gold"
                    >
                      Join Now
                    </Link>
                  </div>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
