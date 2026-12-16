"use client";

import { addDays, format } from "date-fns";
import { ArrowRight } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";

const HUB_OPTIONS = [
  { label: "All Hubs (Dhaka & Chattogram)", value: "" },
  { label: "Gulshan Private Lounge · Dhaka", value: "Gulshan" },
  { label: "Banani Showroom · Dhaka", value: "Banani" },
  { label: "Hazrat Shahjalal Airport · Dhaka", value: "Airport" },
  { label: "Uttara North · Dhaka", value: "Uttara" },
  { label: "Khulshi Hub · Chattogram", value: "Chittagong" },
];

/**
 * Bottom-anchored architectural 4-field search dock for immediate fleet filtering.
 */
export default function HeroBookingDock() {
  const router = useRouter();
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

  return (
    <form
      onSubmit={handleSubmit}
      className="relative z-10 mx-4 mb-6 grid grid-cols-1 border border-[#25282E] bg-[#15171A] text-[#F4F2EE] sm:mx-8 sm:mb-8 lg:grid-cols-[1.35fr_1fr_1fr_auto]"
    >
      <div className="border-b border-[#25282E] px-5 py-4 lg:border-b-0 lg:border-r">
        <label
          htmlFor="hero-hub"
          className="block font-mono text-[10px] uppercase tracking-[0.14em] text-[#858B96]"
        >
          01 Pickup Hub
        </label>
        <select
          id="hero-hub"
          value={location}
          onChange={(e) => setLocation(e.target.value)}
          className="mt-1.5 w-full bg-transparent text-sm font-medium text-[#F4F2EE] focus:outline-none"
        >
          {HUB_OPTIONS.map((hub) => (
            <option
              key={hub.label}
              value={hub.value}
              className="bg-[#15171A] text-[#F4F2EE]"
            >
              {hub.label}
            </option>
          ))}
        </select>
      </div>

      <div className="border-b border-[#25282E] px-5 py-4 lg:border-b-0 lg:border-r">
        <label
          htmlFor="hero-pickup"
          className="block font-mono text-[10px] uppercase tracking-[0.14em] text-[#858B96]"
        >
          02 Pickup Date
        </label>
        <input
          id="hero-pickup"
          type="date"
          value={pickup}
          onChange={(e) => setPickup(e.target.value)}
          className="mt-1.5 w-full bg-transparent font-mono text-sm tabular-nums text-[#F4F2EE] focus:outline-none [color-scheme:dark]"
        />
      </div>

      <div className="border-b border-[#25282E] px-5 py-4 lg:border-b-0 lg:border-r">
        <label
          htmlFor="hero-return"
          className="block font-mono text-[10px] uppercase tracking-[0.14em] text-[#858B96]"
        >
          03 Return Date
        </label>
        <input
          id="hero-return"
          type="date"
          value={returnDate}
          min={pickup}
          onChange={(e) => setReturnDate(e.target.value)}
          className="mt-1.5 w-full bg-transparent font-mono text-sm tabular-nums text-[#F4F2EE] focus:outline-none [color-scheme:dark]"
        />
      </div>

      <button
        type="submit"
        className="flex items-center justify-center gap-2.5 bg-ember px-7 py-4 font-mono text-xs font-medium uppercase tracking-[0.14em] text-white transition-colors hover:bg-ember-hover"
      >
        <span>Search Fleet</span>
        <ArrowRight className="h-4 w-4" aria-hidden="true" />
      </button>
    </form>
  );
}
