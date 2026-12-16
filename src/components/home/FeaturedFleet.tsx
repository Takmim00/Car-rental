"use client";

import axios from "axios";
import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import CarCard, { CarCardSkeleton } from "@/components/cars/CarCard";
import { cn, isCarAvailable } from "@/lib/utils";
import type { Car } from "@/types";

const FILTER_TABS = [
  "All",
  "Available Now",
  "Under $150",
  "Executive $150+",
] as const;

export default function FeaturedFleet() {
  const [cars, setCars] = useState<Car[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] =
    useState<(typeof FILTER_TABS)[number]>("All");

  useEffect(() => {
    axios
      .get<Car[]>("/api/cars")
      .then(({ data }) => setCars(data))
      .catch((err) => console.error("Error fetching featured cars:", err))
      .finally(() => setLoading(false));
  }, []);

  const filteredCars = cars
    .filter((car) => {
      const price = Number(car.dailyRentalPrice) || 0;
      if (activeTab === "Available Now") return isCarAvailable(car);
      if (activeTab === "Under $150") return price < 150;
      if (activeTab === "Executive $150+") return price >= 150;
      return true;
    })
    .slice(0, 6);

  return (
    <section className="border-y border-white/[0.06] bg-ink-900/35 py-16 lg:py-20">
      <div className="container-lux">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <span className="eyebrow">Featured fleet</span>
            <h2 className="heading-lg mt-3">Ready for immediate dispatch</h2>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {FILTER_TABS.map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => setActiveTab(tab)}
                className={cn(
                  "rounded-xl px-4 py-2 text-xs font-medium transition-all",
                  activeTab === tab
                    ? "bg-gold-400 font-semibold text-ink-950"
                    : "border border-white/10 bg-ink-900 text-mist hover:text-ivory"
                )}
              >
                {tab}
              </button>
            ))}

            <Link
              href="/availableCar"
              className="btn-outline !rounded-xl !px-4 !py-2 text-xs"
            >
              View Full Fleet <ArrowRight size={14} />
            </Link>
          </div>
        </div>

        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {loading
            ? Array.from({ length: 6 }).map((_, i) => (
                <CarCardSkeleton key={i} />
              ))
            : filteredCars.map((car, i) => (
                <CarCard key={car._id} car={car} index={i} />
              ))}
        </div>

        {!loading && filteredCars.length === 0 && (
          <div className="surface-card mt-10 p-12 text-center">
            <p className="font-display text-xl font-semibold text-ivory">
              No vehicles match this filter right now
            </p>
            <button
              type="button"
              onClick={() => setActiveTab("All")}
              className="btn-outline mt-5 text-xs"
            >
              Show all vehicles
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
