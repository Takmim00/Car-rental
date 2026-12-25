"use client";

import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import Footer from "@/components/Footer";
import MobileBookingBar from "@/components/MobileBookingBar";
import Navbar from "@/components/Navbar";
import DashboardShell from "@/components/dashboard/DashboardShell";

const DASHBOARD_PREFIXES = [
  "/account",
  "/admin",
  "/myBooking",
  "/myCar",
  "/addCar",
  "/updateCar",
];

const AUTH_PREFIXES = ["/login", "/signup", "/register", "/reset-password"];

/**
 * Separates public storefront, full-viewport auth showcase, and dedicated Workspace Dashboard shells.
 */
export default function AppShell({ children }: { children: ReactNode }) {
  const pathname = usePathname() || "/";

  const isAuth = AUTH_PREFIXES.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`)
  );
  if (isAuth) {
    return <main id="main-content" className="min-h-screen">{children}</main>;
  }

  const isDashboard = DASHBOARD_PREFIXES.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`)
  );
  if (isDashboard) {
    return <DashboardShell>{children}</DashboardShell>;
  }

  return (
    <>
      <Navbar />
      <main id="main-content" className="flex-1">
        {children}
      </main>
      <Footer />
      <MobileBookingBar />
    </>
  );
}
