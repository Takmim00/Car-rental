"use client";

import { addDays, format } from "date-fns";
import { ArrowRight, CalendarDays, MapPin } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { useTheme } from "@/providers/ThemeProvider";

const HUB_OPTIONS = [
  { label: "All Hubs (Dhaka & Chattogram)", value: "" },
  { label: "Gulshan Private Lounge · Dhaka", value: "Gulshan" },
  { label: "Banani Showroom · Dhaka", value: "Banani" },
  { label: "Hazrat Shahjalal Airport · Dhaka", value: "Airport" },
  { label: "Uttara North · Dhaka", value: "Uttara" },
  { label: "Khulshi Hub · Chattogram", value: "Chittagong" },
];

/**
 * Bottom-anchored frosted architectural search dock adapting seamlessly to Nocturne & Day modes.
 */
export default function HeroBookingDock() {
  const router = useRouter();
  const { theme } = useTheme();
  const isLight = theme === "light";

  const [location, setLocation] = useState("");
  const [pickup, setPickup] = useState(() =>
    format(addDays(new Date(), 1), "yyyy-MM-dd")
  );
  const [returnDate, setReturnDate] = useState(() =>
    format(addDays(new Date(), 4), "yyyy-MM-dd")
  );

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (location) params.set("location", location);
    if (pickup) params.set("pickup", pickup);
    if (returnDate) params.set("return", returnDate);
    router.push(`/fleet${params.toString() ? `?${params.toString()}` : ""}`);
  };

  const cellBorder = isLight ? "border-[#DFD9CE]" : "border-[#25282E]";
  const labelText = isLight ? "text-[#5E6675]" : "text-[#9AA1AE]";
  const inputText = isLight ? "text-[#121418]" : "text-[#F4F2EE]";
  const ringOffset = isLight
    ? "focus-visible:ring-offset-white"
    : "focus-visible:ring-offset-[#121418]";

  return (
    <form
      onSubmit={handleSubmit}
      className={`relative z-10 mx-4 mb-6 grid grid-cols-1 border backdrop-blur-xl transition-colors sm:mx-8 sm:mb-8 lg:grid-cols-[1.35fr_1fr_1fr_auto] ${
        isLight
          ? "border-[#D5CEC2] bg-white/90 text-[#121418] shadow-[0_20px_60px_-20px_rgba(18,20,24,0.16)]"
          : "border-[#2A2E37] border-t-white/15 bg-[#121418]/85 text-[#F4F2EE] shadow-[0_24px_80px_-20px_rgba(0,0,0,0.85)]"
      }`}
    >
      <div className={`border-b px-5 py-4 lg:border-b-0 lg:border-r ${cellBorder}`}>
        <label
          htmlFor="hero-hub"
          className={`flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.14em] ${labelText}`}
        >
          <MapPin className="h-3 w-3 text-ember-text" aria-hidden="true" />
          <span>01 Pickup Hub</span>
        </label>
        <select
          id="hero-hub"
          value={location}
          onChange={(e) => setLocation(e.target.value)}
          className={`mt-1.5 w-full bg-transparent text-sm font-medium focus:outline-none focus-visible:ring-1 focus-visible:ring-ember focus-visible:ring-offset-2 ${inputText} ${ringOffset}`}
        >
          {HUB_OPTIONS.map((hub) => (
            <option
              key={hub.label}
              value={hub.value}
              className={
                isLight
                  ? "bg-white text-[#121418]"
                  : "bg-[#121418] text-[#F4F2EE]"
              }
            >
              {hub.label}
            </option>
          ))}
        </select>
      </div>

      <div className={`border-b px-5 py-4 lg:border-b-0 lg:border-r ${cellBorder}`}>
        <label
          htmlFor="hero-pickup"
          className={`flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.14em] ${labelText}`}
        >
          <CalendarDays className="h-3 w-3 text-ember-text" aria-hidden="true" />
          <span>02 Pickup Date</span>
        </label>
        <input
          id="hero-pickup"
          type="date"
          value={pickup}
          onChange={(e) => setPickup(e.target.value)}
          className={`mt-1.5 w-full bg-transparent font-mono text-sm tabular-nums focus:outline-none focus-visible:ring-1 focus-visible:ring-ember focus-visible:ring-offset-2 ${inputText} ${ringOffset} ${
            isLight ? "[color-scheme:light]" : "[color-scheme:dark]"
          }`}
        />
      </div>

      <div className={`border-b px-5 py-4 lg:border-b-0 lg:border-r ${cellBorder}`}>
        <label
          htmlFor="hero-return"
          className={`flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.14em] ${labelText}`}
        >
          <CalendarDays className="h-3 w-3 text-ember-text" aria-hidden="true" />
          <span>03 Return Date</span>
        </label>
        <input
          id="hero-return"
          type="date"
          value={returnDate}
          min={pickup}
          onChange={(e) => setReturnDate(e.target.value)}
          className={`mt-1.5 w-full bg-transparent font-mono text-sm tabular-nums focus:outline-none focus-visible:ring-1 focus-visible:ring-ember focus-visible:ring-offset-2 ${inputText} ${ringOffset} ${
            isLight ? "[color-scheme:light]" : "[color-scheme:dark]"
          }`}
        />
      </div>

      <button
        type="submit"
        className="cta-shimmer group flex items-center justify-center gap-2.5 bg-ember px-7 py-4 font-mono text-xs font-medium uppercase tracking-[0.14em] text-white transition-colors hover:bg-ember-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ember focus-visible:ring-offset-2"
      >
        <span>Search Fleet</span>
        <ArrowRight
          className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1"
          aria-hidden="true"
        />
      </button>
    </form>
  );
}
