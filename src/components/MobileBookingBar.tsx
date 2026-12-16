"use client";

import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";

const HIDDEN_PREFIXES = [
  "/book",
  "/fleet/",
  "/carDetails",
  "/login",
  "/signup",
  "/register",
  "/reset-password",
  "/account",
  "/admin",
  "/myBooking",
  "/myCar",
  "/addCar",
  "/updateCar",
  "/design-system",
];

/**
 * Sticky mobile booking bar visible on public discovery pages for instant 1-tap booking access.
 */
export default function MobileBookingBar() {
  const pathname = usePathname();
  const isHidden = HIDDEN_PREFIXES.some((prefix) =>
    pathname.startsWith(prefix)
  );

  if (isHidden) return null;

  return (
    <div className="sticky bottom-0 z-30 border-t border-hairline bg-surface px-4 py-3 md:hidden">
      <div className="flex items-center justify-between gap-3">
        <div>
          <div className="font-mono text-[10px] uppercase tracking-[0.12em] text-muted">
            Instant Availability
          </div>
          <div className="text-sm font-medium tabular-nums text-ink">
            From $49/day · Zero Hidden Fees
          </div>
        </div>
        <Link
          href="/fleet"
          className="inline-flex shrink-0 items-center gap-1.5 bg-ember px-4 py-2.5 font-mono text-[11px] font-medium uppercase tracking-[0.12em] text-white hover:bg-ember-hover"
        >
          <span>Reserve</span>
          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
        </Link>
      </div>
    </div>
  );
}
