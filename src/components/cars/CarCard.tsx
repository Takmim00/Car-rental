"use client";

import { motion } from "motion/react";
import { ArrowUpRight, Fuel, MapPin, Settings2, Users } from "lucide-react";
import Link from "next/link";
import TiltCard from "@/components/motion/TiltCard";
import {
  cn,
  EASE_LUX,
  FALLBACK_CAR_IMAGE,
  formatPrice,
  isCarAvailable,
  parseFeatures,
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
        "inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.18em] backdrop-blur-md",
        available
          ? "border border-emerald-400/30 bg-emerald-400/10 text-emerald-300"
          : "border border-white/15 bg-black/40 text-mist"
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

function Specs({ car }: { car: Car }) {
  const specs = [
    car.seats ? { icon: Users, label: `${car.seats} seats` } : null,
    car.transmission ? { icon: Settings2, label: car.transmission } : null,
    car.fuelType ? { icon: Fuel, label: car.fuelType } : null,
  ].filter(Boolean) as { icon: typeof Users; label: string }[];

  const features = parseFeatures(car.features).slice(0, specs.length ? 1 : 3);

  return (
    <div className="mt-5 flex flex-wrap gap-2">
      {specs.map(({ icon: Icon, label }) => (
        <span key={label} className="chip">
          <Icon size={12} className="text-gold-400" />
          {label}
        </span>
      ))}
      {features.map((f) => (
        <span key={f} className="chip">
          {f}
        </span>
      ))}
    </div>
  );
}

export default function CarCard({ car, layout = "grid", index = 0 }: CarCardProps) {
  const available = isCarAvailable(car);
  const image = car.images?.[0] || FALLBACK_CAR_IMAGE;

  if (layout === "row") {
    return (
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-40px" }}
        transition={{ duration: 0.8, ease: EASE_LUX }}
      >
        <Link
          href={`/carDetails/${car._id}`}
          className="card-lux group flex flex-col overflow-hidden transition-colors duration-500 hover:border-gold-500/30 md:flex-row"
        >
          <div className="relative aspect-[16/10] overflow-hidden md:aspect-auto md:w-[42%]">
            <img
              src={image}
              alt={car.carModel}
              loading="lazy"
              className="h-full w-full object-cover transition-transform duration-[1.4s] ease-lux group-hover:scale-110"
            />
            <div className="absolute left-4 top-4">
              <AvailabilityBadge available={available} />
            </div>
          </div>
          <div className="flex flex-1 flex-col justify-between p-7">
            <div>
              {car.carType && (
                <span className="text-[11px] uppercase tracking-[0.25em] text-gold-400">
                  {car.carType}
                </span>
              )}
              <h3 className="mt-2 font-display text-3xl">{car.carModel}</h3>
              <p className="mt-2 flex items-center gap-1.5 text-sm text-mist">
                <MapPin size={14} /> {car.location}
              </p>
              <p className="mt-4 line-clamp-2 text-sm leading-relaxed text-mist">
                {car.description}
              </p>
              <Specs car={car} />
            </div>
            <div className="mt-6 flex items-end justify-between border-t border-white/5 pt-5">
              <p className="font-display text-3xl text-gold-300">
                {formatPrice(car.dailyRentalPrice)}
                <span className="ml-1 font-sans text-sm text-mist">/ day</span>
              </p>
              <span className="btn-outline !px-5 !py-2.5 text-xs group-hover:border-gold-500/70 group-hover:text-gold-300">
                View details <ArrowUpRight size={14} />
              </span>
            </div>
          </div>
        </Link>
      </motion.div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 50 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-60px" }}
      transition={{ duration: 0.9, delay: (index % 3) * 0.1, ease: EASE_LUX }}
      className="h-full"
    >
      <TiltCard className="group h-full">
        <Link
          href={`/carDetails/${car._id}`}
          className="card-lux flex h-full flex-col overflow-hidden transition-colors duration-500 hover:border-gold-500/30"
        >
          <div className="relative aspect-[4/3] overflow-hidden">
            <img
              src={image}
              alt={car.carModel}
              loading="lazy"
              className="h-full w-full object-cover transition-transform duration-[1.4s] ease-lux group-hover:scale-110"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-ink-950 via-ink-950/10 to-transparent" />
            <div className="absolute left-4 top-4">
              <AvailabilityBadge available={available} />
            </div>
            {car.carType && (
              <span className="absolute right-4 top-4 rounded-full border border-white/15 bg-black/40 px-3 py-1 text-[10px] uppercase tracking-[0.2em] text-ivory backdrop-blur-md">
                {car.carType}
              </span>
            )}
          </div>

          <div className="flex flex-1 flex-col p-6">
            <div className="flex items-start justify-between gap-4">
              <div className="min-w-0">
                <h3 className="truncate font-display text-2xl">{car.carModel}</h3>
                <p className="mt-1 flex items-center gap-1.5 text-sm text-mist">
                  <MapPin size={13} className="shrink-0" />
                  <span className="truncate">{car.location}</span>
                </p>
              </div>
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-white/10 transition-all duration-500 group-hover:rotate-45 group-hover:border-gold-500 group-hover:bg-gold-500 group-hover:text-ink-950">
                <ArrowUpRight size={18} />
              </span>
            </div>

            <Specs car={car} />

            <div className="mt-auto flex items-end justify-between border-t border-white/5 pt-5">
              <div>
                <span className="text-[10px] uppercase tracking-[0.25em] text-mist">
                  From
                </span>
                <p className="font-display text-3xl text-gold-300">
                  {formatPrice(car.dailyRentalPrice)}
                  <span className="ml-1 font-sans text-sm text-mist">/ day</span>
                </p>
              </div>
              <span className="text-xs text-mist">
                {car.bookingCount} {car.bookingCount === 1 ? "booking" : "bookings"}
              </span>
            </div>
          </div>
        </Link>
      </TiltCard>
    </motion.div>
  );
}

export function CarCardSkeleton() {
  return (
    <div className="card-lux overflow-hidden">
      <div className="skeleton aspect-[4/3] !rounded-none" />
      <div className="space-y-3 p-6">
        <div className="skeleton h-6 w-2/3" />
        <div className="skeleton h-4 w-1/3" />
        <div className="skeleton mt-6 h-8 w-1/2" />
      </div>
    </div>
  );
}
