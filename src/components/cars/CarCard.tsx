"use client";

import { ArrowUpRight, Fuel, MapPin, Settings2, Users } from "lucide-react";
import Link from "next/link";
import {
  cn,
  formatPrice,
  isCarAvailable,
  normalizeImageUrl,
} from "@/lib/utils";
import type { Car } from "@/types";

interface CarCardProps {
  car: Car;
  layout?: "grid" | "row";
  index?: number;
}

function AvailabilityBadge({ available }: { available: boolean }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-[11px] font-semibold backdrop-blur-md",
        available
          ? "border border-emerald-400/30 bg-ink-950/75 text-emerald-300"
          : "border border-white/15 bg-ink-950/75 text-mist"
      )}
    >
      <span
        className={cn(
          "h-1.5 w-1.5 rounded-full",
          available ? "bg-emerald-400" : "bg-mist"
        )}
      />
      {available ? "Available" : "Reserved"}
    </span>
  );
}

export default function CarCard({ car, layout = "grid" }: CarCardProps) {
  const available = isCarAvailable(car);
  const image = normalizeImageUrl(car.images?.[0]);

  if (layout === "row") {
    return (
      <Link
        href={`/carDetails/${car._id}`}
        className="surface-card group flex flex-col overflow-hidden transition-colors duration-300 hover:border-gold-400/45 md:flex-row"
      >
        <div className="relative aspect-[16/10] overflow-hidden bg-ink-950 md:aspect-auto md:w-[38%]">
          <img
            src={image}
            alt={car.carModel}
            loading="lazy"
            className="h-full w-full object-cover transition-transform duration-700 ease-lux group-hover:scale-105"
          />
          <div className="absolute left-3.5 top-3.5">
            <AvailabilityBadge available={available} />
          </div>
          {car.carType && (
            <span className="absolute right-3.5 top-3.5 rounded-lg border border-white/15 bg-ink-950/75 px-2.5 py-1 text-[11px] font-medium text-ivory backdrop-blur-md">
              {car.carType}
            </span>
          )}
        </div>

        <div className="flex flex-1 flex-col justify-between p-6">
          <div>
            <div className="flex items-start justify-between gap-4">
              <div>
                <h3 className="font-display text-xl font-bold text-ivory">
                  {car.carModel}
                </h3>
                <p className="mt-1 flex items-center gap-1.5 text-xs text-mist">
                  <MapPin size={13} className="text-gold-400" />
                  {car.location}
                </p>
              </div>
              <p className="font-display text-2xl font-bold text-gold-300">
                {formatPrice(car.dailyRentalPrice)}
                <span className="ml-1 font-sans text-xs font-normal text-mist">
                  / day
                </span>
              </p>
            </div>

            <p className="mt-3 line-clamp-2 text-sm leading-relaxed text-mist">
              {car.description}
            </p>

            <div className="mt-4 flex flex-wrap gap-3 text-xs text-mist">
              <span className="badge-pill">
                <Users size={12} className="text-gold-400" />
                {car.seats || 4} Seats
              </span>
              <span className="badge-pill">
                <Settings2 size={12} className="text-gold-400" />
                {car.transmission || "Automatic"}
              </span>
              <span className="badge-pill">
                <Fuel size={12} className="text-gold-400" />
                {car.fuelType || "Petrol"}
              </span>
            </div>
          </div>

          <div className="mt-5 flex items-center justify-between border-t border-white/[0.06] pt-4">
            <span className="text-xs text-mist">
              {car.bookingCount}{" "}
              {car.bookingCount === 1 ? "completed trip" : "completed trips"}
            </span>
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-gold-300 transition-colors group-hover:text-gold-200">
              View Vehicle <ArrowUpRight size={14} />
            </span>
          </div>
        </div>
      </Link>
    );
  }

  return (
    <Link
      href={`/carDetails/${car._id}`}
      className="surface-card group flex h-full flex-col overflow-hidden transition-all duration-300 hover:-translate-y-1 hover:border-gold-400/45"
    >
      <div className="relative aspect-[16/10] overflow-hidden bg-ink-950">
        <img
          src={image}
          alt={car.carModel}
          loading="lazy"
          className="h-full w-full object-cover transition-transform duration-700 ease-lux group-hover:scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-ink-900/70 via-transparent to-transparent" />
        <div className="absolute left-3.5 top-3.5">
          <AvailabilityBadge available={available} />
        </div>
        {car.carType && (
          <span className="absolute right-3.5 top-3.5 rounded-lg border border-white/15 bg-ink-950/75 px-2.5 py-1 text-[11px] font-medium text-ivory backdrop-blur-md">
            {car.carType}
          </span>
        )}
      </div>

      <div className="flex flex-1 flex-col p-5">
        <div className="min-w-0">
          <h3 className="truncate font-display text-lg font-bold text-ivory">
            {car.carModel}
          </h3>
          <p className="mt-1 flex items-center gap-1.5 text-xs text-mist">
            <MapPin size={12} className="shrink-0 text-gold-400" />
            <span className="truncate">{car.location}</span>
          </p>
        </div>

        <div className="mt-4 grid grid-cols-3 gap-2 rounded-xl border border-white/[0.06] bg-ink-950/60 p-2.5 text-[11px] text-mist">
          <span className="flex items-center justify-center gap-1">
            <Users size={12} className="text-gold-400" />
            {car.seats || 4}
          </span>
          <span className="flex items-center justify-center gap-1 border-x border-white/[0.07] px-1">
            <Settings2 size={12} className="text-gold-400" />
            <span className="truncate">{car.transmission || "Auto"}</span>
          </span>
          <span className="flex items-center justify-center gap-1">
            <Fuel size={12} className="text-gold-400" />
            <span className="truncate">{car.fuelType || "Petrol"}</span>
          </span>
        </div>

        <div className="mt-auto flex items-center justify-between border-t border-white/[0.06] pt-4 mt-5">
          <div>
            <p className="font-display text-xl font-bold text-gold-300">
              {formatPrice(car.dailyRentalPrice)}
              <span className="ml-1 font-sans text-xs font-normal text-mist">
                / day
              </span>
            </p>
          </div>
          <span className="inline-flex items-center gap-1 rounded-lg border border-white/10 bg-white/[0.03] px-3 py-1.5 text-xs font-semibold text-ivory transition-colors group-hover:border-gold-400 group-hover:bg-gold-400 group-hover:text-ink-950">
            Book <ArrowUpRight size={13} />
          </span>
        </div>
      </div>
    </Link>
  );
}

export function CarCardSkeleton() {
  return (
    <div className="surface-card overflow-hidden">
      <div className="skeleton aspect-[16/10] !rounded-none" />
      <div className="space-y-3 p-5">
        <div className="skeleton h-5 w-2/3" />
        <div className="skeleton h-3.5 w-1/3" />
        <div className="skeleton h-9 w-full" />
        <div className="skeleton h-7 w-1/2" />
      </div>
    </div>
  );
}
