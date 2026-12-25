"use client";

import {
  ArrowUpRight,
  Bell,
  Calendar,
  Car,
  ChevronDown,
  LayoutDashboard,
  LogOut,
  Menu,
  Plus,
  Scale,
  ShieldAlert,
  User as UserIcon,
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { BrandLogo, Drawer, ThemeToggle } from "@/components/ui";
import { useAuth } from "@/providers/AuthProvider";

const PUBLIC_NAV_LINKS = [
  { href: "/fleet", label: "Fleet" },
  { href: "/chauffeur", label: "Chauffeur" },
  { href: "/locations", label: "Locations" },
  { href: "/offers", label: "Offers" },
];

const DRAWER_SECONDARY_LINKS = [
  { href: "/about", label: "About Atelier" },
  { href: "/faq", label: "FAQ" },
  { href: "/contact", label: "Concierge & Support" },
  { href: "/terms", label: "Terms of Rental" },
  { href: "/privacy", label: "Privacy Policy" },
];

export default function Navbar() {
  const pathname = usePathname();
  const { user, logout } = useAuth();
  const [indexOpen, setIndexOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!user?.email) {
      setUnreadCount(0);
      return;
    }
    let active = true;
    fetch("/api/notifications")
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { unreadCount?: number } | null) => {
        if (active && typeof data?.unreadCount === "number") {
          setUnreadCount(data.unreadCount);
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [user?.email, pathname]);

  const isActive = (href: string) =>
    pathname === href || (href !== "/" && pathname.startsWith(`${href}/`));

  return (
    <>
      <header
        className={`sticky top-0 z-40 border-b transition-all duration-300 ${
          scrolled
            ? "border-border-strong/70 bg-canvas/90 shadow-[0_10px_30px_-20px_rgba(0,0,0,0.65)] backdrop-blur-md"
            : "border-hairline bg-canvas/85 backdrop-blur-sm"
        }`}
      >
        <div className="mx-auto grid h-16 max-w-[1440px] grid-cols-[1fr_auto_1fr] items-center border-x border-hairline px-4 sm:px-8">
          {/* Left Slot: Index Trigger & Desktop Nav */}
          <div className="flex items-center gap-6">
            <button
              type="button"
              onClick={() => setIndexOpen(true)}
              aria-label="Open navigation index"
              className="inline-flex items-center gap-2 border border-hairline bg-surface px-3 py-1.5 font-mono text-[11px] uppercase tracking-[0.14em] text-ink transition-colors hover:border-border-strong"
            >
              <Menu className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Index</span>
            </button>

            <nav
              aria-label="Primary"
              className="hidden items-center gap-6 lg:flex"
            >
              {PUBLIC_NAV_LINKS.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`relative py-1 font-sans text-xs uppercase tracking-[0.12em] transition-colors after:absolute after:inset-x-0 after:bottom-0 after:h-px after:origin-left after:bg-ember after:transition-transform after:duration-200 ${
                    isActive(link.href)
                      ? "font-semibold text-ember-text after:scale-x-100"
                      : "text-silver after:scale-x-0 hover:text-ink hover:after:scale-x-100"
                  }`}
                >
                  {link.label}
                </Link>
              ))}
            </nav>
          </div>

          {/* Center Slot: Architectural Logo */}
          <Link href="/" className="justify-self-center">
            <BrandLogo size="md" />
          </Link>

          {/* Right Slot: Theme Toggle, Notifications, Auth & Persistent Reserve CTA */}
          <div className="flex items-center justify-end gap-2.5 sm:gap-3">
            <ThemeToggle className="hidden xl:inline-flex" />

            {user && (
              <Link
                href={user.role === "admin" ? "/admin" : "/account"}
                className="hidden items-center gap-1.5 border border-hairline bg-surface px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.12em] text-silver transition-colors hover:border-border-strong hover:text-ink lg:inline-flex"
              >
                <LayoutDashboard className="h-3.5 w-3.5 text-ember-text" aria-hidden="true" />
                <span>Dashboard</span>
              </Link>
            )}

            {user && (
              <Link
                href="/account?tab=notifications"
                aria-label={`Notifications (${unreadCount} unread)`}
                className="relative hidden h-8 w-8 items-center justify-center border border-hairline bg-surface text-silver transition-colors hover:border-border-strong hover:text-ink sm:inline-flex"
              >
                <Bell className="h-3.5 w-3.5" aria-hidden="true" />
                {unreadCount > 0 && (
                  <span className="absolute -right-1 -top-1 flex h-4 min-w-4 items-center justify-center bg-ember px-1 font-mono text-[9px] font-medium text-white">
                    {unreadCount > 9 ? "9+" : unreadCount}
                  </span>
                )}
              </Link>
            )}

            {user ? (
              <div className="relative hidden md:block">
                <button
                  type="button"
                  onClick={() => setProfileOpen((o) => !o)}
                  aria-expanded={profileOpen}
                  aria-haspopup="menu"
                  className="inline-flex items-center gap-2 border border-hairline bg-surface px-3 py-1.5 font-mono text-[11px] uppercase tracking-[0.1em] text-ink transition-colors hover:border-border-strong"
                >
                  <UserIcon className="h-3.5 w-3.5 text-ember-text" aria-hidden="true" />
                  <span className="max-w-[110px] truncate">
                    {user.displayName || user.email?.split("@")[0] || "Account"}
                  </span>
                  <ChevronDown className="h-3 w-3 text-silver" aria-hidden="true" />
                </button>

                {profileOpen && (
                  <>
                    <div
                      className="fixed inset-0 z-40"
                      onClick={() => setProfileOpen(false)}
                    />
                    <div
                      role="menu"
                      className="absolute right-0 z-50 mt-2 w-60 border border-hairline bg-surface shadow-2xl"
                    >
                      <div className="border-b border-hairline px-4 py-3">
                        <div className="truncate text-sm font-medium text-ink">
                          {user.displayName || "Carola Member"}
                        </div>
                        <div className="truncate font-mono text-[11px] text-silver">
                          {user.email}
                        </div>
                      </div>
                      <div className="py-1">
                        <Link
                          href="/account"
                          onClick={() => setProfileOpen(false)}
                          className="flex items-center gap-2.5 px-4 py-2.5 text-sm text-silver hover:bg-surface-2 hover:text-ink"
                        >
                          <LayoutDashboard className="h-4 w-4" aria-hidden="true" />
                          <span>Client Dashboard</span>
                        </Link>
                        {user.role === "admin" && (
                          <Link
                            href="/admin"
                            onClick={() => setProfileOpen(false)}
                            className="flex items-center gap-2.5 px-4 py-2.5 text-sm text-ember-text hover:bg-surface-2"
                          >
                            <ShieldAlert className="h-4 w-4" aria-hidden="true" />
                            <span>Admin Control Room</span>
                          </Link>
                        )}
                        <Link
                          href="/myBooking"
                          onClick={() => setProfileOpen(false)}
                          className="flex items-center gap-2.5 px-4 py-2.5 text-sm text-silver hover:bg-surface-2 hover:text-ink"
                        >
                          <Calendar className="h-4 w-4" aria-hidden="true" />
                          <span>My Bookings</span>
                        </Link>
                        <Link
                          href="/compare"
                          onClick={() => setProfileOpen(false)}
                          className="flex items-center gap-2.5 px-4 py-2.5 text-sm text-silver hover:bg-surface-2 hover:text-ink"
                        >
                          <Scale className="h-4 w-4" aria-hidden="true" />
                          <span>Compare Vehicles</span>
                        </Link>
                        <Link
                          href="/myCar"
                          onClick={() => setProfileOpen(false)}
                          className="flex items-center gap-2.5 px-4 py-2.5 text-sm text-silver hover:bg-surface-2 hover:text-ink"
                        >
                          <Car className="h-4 w-4" aria-hidden="true" />
                          <span>Manage Fleet</span>
                        </Link>
                        <Link
                          href="/addCar"
                          onClick={() => setProfileOpen(false)}
                          className="flex items-center gap-2.5 px-4 py-2.5 text-sm text-silver hover:bg-surface-2 hover:text-ink"
                        >
                          <Plus className="h-4 w-4" aria-hidden="true" />
                          <span>Add Vehicle</span>
                        </Link>
                      </div>
                      <div className="border-t border-hairline p-1">
                        <button
                          type="button"
                          onClick={() => {
                            logout();
                            setProfileOpen(false);
                          }}
                          className="flex w-full items-center gap-2.5 px-3 py-2 text-left font-mono text-[11px] uppercase tracking-[0.12em] text-ember-text hover:bg-ember-subtle"
                        >
                          <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Sign Out</span>
                        </button>
                      </div>
                    </div>
                  </>
                )}
              </div>
            ) : (
              <Link
                href="/login"
                className="hidden border border-hairline bg-surface px-3.5 py-2 font-mono text-[11px] uppercase tracking-[0.12em] text-ink transition-colors hover:border-border-strong sm:inline-flex"
              >
                Sign In
              </Link>
            )}

            <Link
              href="/fleet"
              className="inline-flex items-center gap-1.5 bg-ember px-3.5 py-2 font-mono text-[11px] font-medium uppercase tracking-[0.12em] text-white transition-colors hover:bg-ember-hover sm:px-4"
            >
              <span>Reserve</span>
              <span aria-hidden="true">+</span>
            </Link>
          </div>
        </div>
      </header>

      {/* Full Navigation Index Drawer */}
      <Drawer
        open={indexOpen}
        onClose={() => setIndexOpen(false)}
        side="left"
        subtitle="Navigation Index"
        title="Atelier Carola"
        footer={
          <div className="flex items-center justify-between gap-3">
            <ThemeToggle />
            <Link
              href="/fleet"
              onClick={() => setIndexOpen(false)}
              className="inline-flex items-center gap-1.5 bg-ember px-4 py-2 font-mono text-[11px] uppercase tracking-[0.12em] text-white hover:bg-ember-hover"
            >
              <span>Browse Fleet</span>
              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>
        }
      >
        <div className="space-y-8">
          <div>
            <div className="font-mono text-[10px] uppercase tracking-[0.14em] text-muted">
              01 / Garage &amp; Booking
            </div>
            <div className="mt-3 divide-y divide-hairline border-y border-hairline">
              <Link
                href="/"
                onClick={() => setIndexOpen(false)}
                className="flex items-center justify-between py-3 font-display text-2xl text-ink hover:text-ember-text"
              >
                <span>Home Showcase</span>
                <span className="font-mono text-[11px] text-muted">00</span>
              </Link>
              {PUBLIC_NAV_LINKS.map((link, idx) => (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setIndexOpen(false)}
                  className="flex items-center justify-between py-3 font-display text-2xl text-ink hover:text-ember-text"
                >
                  <span>{link.label}</span>
                  <span className="font-mono text-[11px] text-muted">
                    0{idx + 1}
                  </span>
                </Link>
              ))}
            </div>
          </div>

          <div>
            <div className="font-mono text-[10px] uppercase tracking-[0.14em] text-muted">
              02 / Account &amp; Concierge
            </div>
            <div className="mt-3 space-y-2">
              {user ? (
                <>
                  <Link
                    href="/account"
                    onClick={() => setIndexOpen(false)}
                    className="block border border-ember/40 bg-inset px-4 py-2.5 text-sm text-ink hover:border-border-strong"
                  >
                    Client Dashboard ({user.email})
                  </Link>
                  {user.role === "admin" && (
                    <Link
                      href="/admin"
                      onClick={() => setIndexOpen(false)}
                      className="block border border-hairline bg-inset px-4 py-2.5 text-sm text-ember-text hover:border-border-strong"
                    >
                      Admin Control Room
                    </Link>
                  )}
                  <Link
                    href="/myBooking"
                    onClick={() => setIndexOpen(false)}
                    className="block border border-hairline bg-inset px-4 py-2.5 text-sm text-ink hover:border-border-strong"
                  >
                    My Bookings
                  </Link>
                  <Link
                    href="/compare"
                    onClick={() => setIndexOpen(false)}
                    className="block border border-hairline bg-inset px-4 py-2.5 text-sm text-ink hover:border-border-strong"
                  >
                    Compare Vehicles
                  </Link>
                  <Link
                    href="/myCar"
                    onClick={() => setIndexOpen(false)}
                    className="block border border-hairline bg-inset px-4 py-2.5 text-sm text-ink hover:border-border-strong"
                  >
                    Manage Fleet
                  </Link>
                  <Link
                    href="/addCar"
                    onClick={() => setIndexOpen(false)}
                    className="block border border-hairline bg-inset px-4 py-2.5 text-sm text-ink hover:border-border-strong"
                  >
                    Add Vehicle
                  </Link>
                  <button
                    type="button"
                    onClick={() => {
                      logout();
                      setIndexOpen(false);
                    }}
                    className="w-full border border-hairline px-4 py-2.5 text-left font-mono text-[11px] uppercase tracking-[0.12em] text-ember-text hover:bg-ember-subtle"
                  >
                    Sign Out
                  </button>
                </>
              ) : (
                <div className="grid grid-cols-2 gap-2">
                  <Link
                    href="/login"
                    onClick={() => setIndexOpen(false)}
                    className="border border-hairline bg-inset px-4 py-2.5 text-center font-mono text-[11px] uppercase tracking-[0.12em] text-ink hover:border-border-strong"
                  >
                    Sign In
                  </Link>
                  <Link
                    href="/signup"
                    onClick={() => setIndexOpen(false)}
                    className="bg-ember px-4 py-2.5 text-center font-mono text-[11px] uppercase tracking-[0.12em] text-white hover:bg-ember-hover"
                  >
                    Sign Up
                  </Link>
                </div>
              )}
            </div>
          </div>

          <div>
            <div className="font-mono text-[10px] uppercase tracking-[0.14em] text-muted">
              03 / Information
            </div>
            <div className="mt-3 grid grid-cols-2 gap-2">
              {DRAWER_SECONDARY_LINKS.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setIndexOpen(false)}
                  className="text-sm text-silver hover:text-ink"
                >
                  {item.label}
                </Link>
              ))}
            </div>
          </div>
        </div>
      </Drawer>
    </>
  );
}
