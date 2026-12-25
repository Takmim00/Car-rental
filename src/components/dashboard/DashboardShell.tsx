"use client";

import {
  ArrowLeft,
  BarChart3,
  Bell,
  Calendar,
  Car,
  FileCheck2,
  Heart,
  LayoutDashboard,
  LogOut,
  Menu,
  PlusCircle,
  ShieldAlert,
  User as UserIcon,
  X,
} from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState, type ReactNode } from "react";
import { BrandLogo, ThemeToggle } from "@/components/ui";
import { useAuth } from "@/providers/AuthProvider";

interface NavItem {
  label: string;
  href: string;
  icon: typeof LayoutDashboard;
  match: (pathname: string, tab: string | null) => boolean;
  badge?: number;
}

function getWorkspaceTitle(pathname: string, tab: string | null): string {
  if (pathname.startsWith("/admin")) return "Admin Control Room";
  if (pathname.startsWith("/myCar")) return "My Listed Fleet";
  if (pathname.startsWith("/addCar")) return "Add New Vehicle";
  if (pathname.startsWith("/updateCar")) return "Update Vehicle";
  if (pathname.startsWith("/myBooking")) return "Booking Analytics";
  if (pathname.startsWith("/account/bookings/")) return "Reservation Details";
  if (pathname.startsWith("/account")) {
    if (tab === "saved") return "Saved Fleet";
    if (tab === "documents") return "Licence Vault";
    if (tab === "notifications") return "Notifications";
    if (tab === "profile") return "Profile & Security";
    return "Client Overview & Bookings";
  }
  return "Workspace";
}

function DashboardShellInner({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const router = useRouter();
  const { user, logout } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);

  const activeTab = searchParams.get("tab");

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
  }, [user?.email, pathname, activeTab]);

  const handleSignOut = async () => {
    await logout();
    router.push("/");
  };

  const clientNav: NavItem[] = [
    {
      label: "Overview & Bookings",
      href: "/account",
      icon: LayoutDashboard,
      match: (p, t) =>
        (p === "/account" && (!t || t === "bookings")) ||
        p.startsWith("/account/bookings/"),
    },
    {
      label: "Saved Fleet",
      href: "/account?tab=saved",
      icon: Heart,
      match: (p, t) => p === "/account" && t === "saved",
    },
    {
      label: "Licence Vault",
      href: "/account?tab=documents",
      icon: FileCheck2,
      match: (p, t) => p === "/account" && t === "documents",
    },
    {
      label: "Notifications",
      href: "/account?tab=notifications",
      icon: Bell,
      match: (p, t) => p === "/account" && t === "notifications",
      badge: unreadCount > 0 ? unreadCount : undefined,
    },
    {
      label: "Booking Analytics",
      href: "/myBooking",
      icon: BarChart3,
      match: (p) => p.startsWith("/myBooking"),
    },
    {
      label: "Profile & Security",
      href: "/account?tab=profile",
      icon: UserIcon,
      match: (p, t) => p === "/account" && t === "profile",
    },
  ];

  const hostNav: NavItem[] = [
    {
      label: "My Listed Fleet",
      href: "/myCar",
      icon: Car,
      match: (p) => p.startsWith("/myCar") || p.startsWith("/updateCar"),
    },
    {
      label: "Add New Vehicle",
      href: "/addCar",
      icon: PlusCircle,
      match: (p) => p.startsWith("/addCar"),
    },
  ];

  const adminNav: NavItem[] = [
    {
      label: "Admin Console",
      href: "/admin",
      icon: ShieldAlert,
      match: (p) => p.startsWith("/admin"),
    },
  ];

  const initials = (user?.displayName || user?.email || "C")
    .slice(0, 2)
    .toUpperCase();
  const roleLabel = user?.role === "admin" ? "ADMIN" : "MEMBER";
  const pageTitle = getWorkspaceTitle(pathname, activeTab);

  const renderNavGroup = (title: string, items: NavItem[]) => (
    <div>
      <div className="px-3 font-mono text-[10px] uppercase tracking-[0.16em] text-muted">
        {title}
      </div>
      <nav className="mt-2 space-y-1">
        {items.map((item) => {
          const Icon = item.icon;
          const active = item.match(pathname, activeTab);
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setSidebarOpen(false)}
              className={`flex items-center justify-between border px-3 py-2.5 text-sm transition-colors ${
                active
                  ? "border-ember/40 bg-ember-subtle font-medium text-ember-text"
                  : "border-transparent text-silver hover:border-hairline hover:bg-surface-2 hover:text-ink"
              }`}
            >
              <span className="flex items-center gap-2.5">
                <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{item.label}</span>
              </span>
              {item.badge !== undefined && (
                <span className="flex h-5 min-w-5 items-center justify-center bg-ember px-1.5 font-mono text-[10px] font-medium text-white">
                  {item.badge > 9 ? "9+" : item.badge}
                </span>
              )}
            </Link>
          );
        })}
      </nav>
    </div>
  );

  const sidebarContent = (
    <div className="flex h-full flex-col justify-between bg-surface">
      <div className="overflow-y-auto">
        <div className="flex h-16 items-center justify-between border-b border-hairline px-4">
          <Link href="/" className="inline-flex items-center">
            <BrandLogo size="sm" />
          </Link>
          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            aria-label="Close workspace navigation"
            className="flex h-8 w-8 items-center justify-center border border-hairline text-silver hover:text-ink lg:hidden"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div className="border-b border-hairline p-3">
          <Link
            href="/"
            className="flex items-center gap-2 border border-hairline bg-inset px-3 py-2 font-mono text-[10px] uppercase tracking-[0.14em] text-silver transition-colors hover:border-border-strong hover:text-ink"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Back to Showroom</span>
          </Link>
        </div>

        <div className="space-y-6 p-3">
          {renderNavGroup("Client Workspace", clientNav)}
          {renderNavGroup("Host Garage", hostNav)}
          {user?.role === "admin" && renderNavGroup("Control Room", adminNav)}
        </div>
      </div>

      <div className="border-t border-hairline p-4">
        <div className="flex items-center gap-3">
          {user?.photoURL ? (
            <img
              src={user.photoURL}
              alt={user.displayName || "User avatar"}
              className="h-9 w-9 shrink-0 rounded-full border border-hairline object-cover"
            />
          ) : (
            <div className="flex h-9 w-9 shrink-0 items-center justify-center border border-ember/40 bg-ember-subtle font-mono text-xs font-medium text-ember-text">
              {initials}
            </div>
          )}
          <div className="min-w-0 flex-1">
            <div className="truncate text-sm font-medium text-ink">
              {user?.displayName || "Carola Member"}
            </div>
            <div className="truncate font-mono text-[10px] text-muted">
              {user?.email || "Not signed in"}
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={() => void handleSignOut()}
          className="mt-3 flex w-full items-center justify-center gap-2 border border-hairline bg-inset px-3 py-2 font-mono text-[10px] uppercase tracking-[0.14em] text-silver transition-colors hover:border-ember hover:text-ember-text"
        >
          <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Sign Out</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-canvas">
      {/* Desktop Sticky Sidebar */}
      <aside className="hidden w-64 shrink-0 border-r border-hairline lg:sticky lg:top-0 lg:block lg:h-screen">
        {sidebarContent}
      </aside>

      {/* Mobile Slide-Over Sidebar */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-black/50 backdrop-blur-sm"
            onClick={() => setSidebarOpen(false)}
          />
          <aside className="relative z-10 h-full w-72 max-w-[85vw] border-r border-hairline shadow-2xl">
            {sidebarContent}
          </aside>
        </div>
      )}

      {/* Workspace Content Column */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-4 border-b border-hairline bg-surface/95 px-4 backdrop-blur-md sm:px-6 lg:px-8">
          <div className="flex min-w-0 items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open workspace navigation"
              className="flex h-9 w-9 items-center justify-center border border-hairline bg-inset text-ink lg:hidden"
            >
              <Menu className="h-4 w-4" aria-hidden="true" />
            </button>
            <div className="min-w-0">
              <div className="font-mono text-[10px] uppercase tracking-[0.14em] text-muted">
                Carola Workspace
              </div>
              <div className="truncate text-sm font-medium text-ink sm:text-base">
                {pageTitle}
              </div>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-2.5 sm:gap-3">
            <span
              className={`hidden border px-2 py-1 font-mono text-[10px] uppercase tracking-[0.12em] sm:inline-flex ${
                user?.role === "admin"
                  ? "border-ember/40 bg-ember-subtle text-ember-text"
                  : "border-hairline bg-inset text-silver"
              }`}
            >
              {roleLabel}
            </span>

            <ThemeToggle className="hidden sm:inline-flex" />

            <Link
              href="/fleet"
              className="inline-flex items-center gap-1.5 bg-ember px-3 py-2 font-mono text-[10px] font-medium uppercase tracking-[0.12em] text-white transition-colors hover:bg-ember-hover sm:px-3.5"
            >
              <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="hidden sm:inline">Book a Car</span>
              <span className="sm:hidden">Book</span>
            </Link>
          </div>
        </header>

        <main id="main-content" className="min-w-0 flex-1 bg-canvas">
          {children}
        </main>
      </div>
    </div>
  );
}

export default function DashboardShell({ children }: { children: ReactNode }) {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-canvas font-mono text-xs uppercase tracking-[0.16em] text-muted">
          Loading workspace…
        </div>
      }
    >
      <DashboardShellInner>{children}</DashboardShellInner>
    </Suspense>
  );
}
