"use client";

import { format } from "date-fns";
import { Check, CircleDot, XCircle } from "lucide-react";
import type { BookingStatusHistoryEntry, BookingTimelineStatus } from "@/types";

const STEPS: { key: BookingTimelineStatus; label: string; caption: string }[] = [
  { key: "requested", label: "Requested", caption: "Itinerary logged" },
  { key: "confirmed", label: "Confirmed", caption: "Vehicle assigned" },
  { key: "picked_up", label: "Picked Up", caption: "Keys handed over" },
  { key: "on_trip", label: "On Trip", caption: "Live route active" },
  { key: "returned", label: "Returned", caption: "Inspection closed" },
];

function resolveStepIndex(status?: string): number {
  const s = String(status || "confirmed").toLowerCase();
  if (s === "completed") return 4;
  const idx = STEPS.findIndex((step) => step.key === s);
  return idx >= 0 ? idx : 1;
}

export default function BookingTimeline({
  timelineStatus,
  statusHistory = [],
}: {
  timelineStatus?: string;
  statusHistory?: BookingStatusHistoryEntry[];
}) {
  const isCancelled =
    String(timelineStatus || "").toLowerCase() === "cancelled" ||
    String(timelineStatus || "").toLowerCase() === "canceled";
  const currentIdx = resolveStepIndex(timelineStatus);

  return (
    <section className="border border-hairline bg-surface p-6">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-hairline pb-4">
        <div>
          <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-ember-text">
            Dispatch Lifecycle
          </p>
          <h2 className="mt-1 font-display text-2xl text-ink">
            Booking Status Timeline
          </h2>
        </div>
        {isCancelled && (
          <div className="inline-flex items-center gap-1.5 border border-status-danger/40 bg-inset px-3 py-1 font-mono text-[11px] uppercase text-ember-text">
            <XCircle className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Cancelled</span>
          </div>
        )}
      </div>

      <ol className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-5">
        {STEPS.map((step, idx) => {
          const done = !isCancelled && idx < currentIdx;
          const active = !isCancelled && idx === currentIdx;
          const entry = statusHistory.find((h) => h.status === step.key);

          return (
            <li
              key={step.key}
              className={`border p-3.5 transition-colors ${
                active
                  ? "border-ember bg-canvas"
                  : done
                    ? "border-hairline bg-canvas/70"
                    : "border-hairline bg-inset/40 opacity-65"
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="font-mono text-[10px] text-muted">
                  0{idx + 1}
                </span>
                {done ? (
                  <Check
                    className="h-4 w-4 text-emerald-400"
                    aria-hidden="true"
                  />
                ) : active ? (
                  <CircleDot
                    className="h-4 w-4 text-ember-text"
                    aria-hidden="true"
                  />
                ) : (
                  <span className="h-2 w-2 rounded-full bg-hairline" />
                )}
              </div>
              <div className="mt-2 font-mono text-xs font-medium uppercase tracking-[0.08em] text-ink">
                {step.label}
              </div>
              <div className="mt-0.5 text-[11px] text-silver">
                {entry?.at
                  ? format(new Date(entry.at), "MMM d · HH:mm")
                  : step.caption}
              </div>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
