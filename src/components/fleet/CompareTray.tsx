"use client";

import { ArrowRight, GitCompareArrows, X } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useSavedCompare } from "@/providers/SavedCompareProvider";

export default function CompareTray() {
  const { compareIds, clearCompare } = useSavedCompare();
  const pathname = usePathname();

  if (compareIds.length === 0 || pathname === "/compare") return null;

  return (
    <div className="fixed bottom-16 right-4 z-40 md:bottom-6 md:right-6">
      <div className="flex items-center gap-3 border border-ember/50 bg-surface px-4 py-2.5 shadow-2xl">
        <GitCompareArrows
          className="h-4 w-4 text-ember-text"
          aria-hidden="true"
        />
        <span className="font-mono text-xs text-ink">
          {compareIds.length}{" "}
          {compareIds.length === 1 ? "vehicle" : "vehicles"} queued
        </span>
        <Link
          href={`/compare?ids=${compareIds.join(",")}`}
          className="inline-flex items-center gap-1 bg-ember px-3 py-1.5 font-mono text-[10px] font-medium uppercase tracking-[0.12em] text-white hover:bg-ember-hover"
        >
          <span>Compare</span>
          <ArrowRight className="h-3 w-3" aria-hidden="true" />
        </Link>
        <button
          type="button"
          onClick={clearCompare}
          aria-label="Clear comparison tray"
          className="text-muted hover:text-ink"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
