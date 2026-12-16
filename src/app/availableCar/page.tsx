"use client";

import axios from "axios";
import {
  ArrowUpDown,
  LayoutGrid,
  List,
  Search,
  SlidersHorizontal,
  X,
} from "lucide-react";
import { useSearchParams } from "next/navigation";
import { Suspense, useEffect, useMemo, useState } from "react";
import CarCard, { CarCardSkeleton } from "@/components/cars/CarCard";
import PageHeader from "@/components/ui/PageHeader";
import Spinner from "@/components/ui/Spinner";
import { CAR_TYPES, cn } from "@/lib/utils";
import type { Car } from "@/types";

const CATEGORIES = ["All", ...CAR_TYPES] as const;

type PricePreset = "any" | "under100" | "100to300" | "300plus";

const PRICE_PRESETS: Array<{ id: PricePreset; label: string }> = [
  { id: "any", label: "Any daily rate" },
  { id: "under100", label: "Under $100 / day" },
  { id: "100to300", label: "$100 – $300 / day" },
  { id: "300plus", label: "$300+ / day" },
];

function AvailableCarsContent() {
  const searchParams = useSearchParams();
  const initialSearch = searchParams.get("search") || "";
  const initialType = searchParams.get("carType") || "All";

  const [cars, setCars] = useState<Car[]>([]);
  const [search, setSearch] = useState<string>(initialSearch);
  const [debouncedSearch, setDebouncedSearch] = useState<string>(initialSearch);
  const [category, setCategory] = useState<string>(initialType);
  const [pricePreset, setPricePreset] = useState<PricePreset>("any");
  const [availableOnly, setAvailableOnly] = useState<boolean>(false);
  const [sortOption, setSortOption] = useState<string>("dateAdded-desc");
  const [layout, setLayout] = useState<"grid" | "row">("grid");
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    const t = setTimeout(() => setDebouncedSearch(search), 250);
    return () => clearTimeout(t);
  }, [search]);

  useEffect(() => {
    let active = true;
    const fetchCars = async () => {
      setLoading(true);
      try {
        const [sortBy, order] = sortOption.split("-");
        const params = new URLSearchParams();
        if (debouncedSearch) params.set("search", debouncedSearch);
        if (category !== "All") params.set("carType", category);
        if (availableOnly) params.set("availableOnly", "true");
        if (sortBy) params.set("sortBy", sortBy);
        if (order) params.set("order", order);

        const { data } = await axios.get<Car[]>(
          `/api/cars?${params.toString()}`
        );
        if (active) setCars(data);
      } catch (error) {
        console.error("Error fetching cars:", error);
      } finally {
        if (active) setLoading(false);
      }
    };
    fetchCars();
    return () => {
      active = false;
    };
  }, [debouncedSearch, category, availableOnly, sortOption]);

  const displayedCars = useMemo(() => {
    if (pricePreset === "any") return cars;
    return cars.filter((car) => {
      const price = Number(car.dailyRentalPrice) || 0;
      if (pricePreset === "under100") return price < 100;
      if (pricePreset === "100to300") return price >= 100 && price <= 300;
      return price > 300;
    });
  }, [cars, pricePreset]);

  const hasFilters = Boolean(
    search || category !== "All" || availableOnly || pricePreset !== "any"
  );

  const resetFilters = () => {
    setSearch("");
    setDebouncedSearch("");
    setCategory("All");
    setPricePreset("any");
    setAvailableOnly(false);
    setSortOption("dateAdded-desc");
  };

  return (
    <div className="pb-24">
      <PageHeader
        eyebrow="The collection"
        title={
          <>
            Explore our <span className="text-gold-gradient">curated</span>{" "}
            fleet.
          </>
        }
        description="Filter by body style, daily rate, or city to reserve your ideal vehicle."
      />

      <section className="container-lux">
        {/* Top Toolbar */}
        <div className="surface-card flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative flex-1 sm:max-w-md">
            <Search
              size={16}
              className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-gold-400"
            />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search model, city, feature…"
              aria-label="Search cars"
              className="input-lux !pl-10 !pr-9"
            />
            {search && (
              <button
                type="button"
                onClick={() => setSearch("")}
                aria-label="Clear search"
                className="absolute right-3 top-1/2 -translate-y-1/2 text-mist hover:text-ivory"
              >
                <X size={15} />
              </button>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="relative flex items-center">
              <ArrowUpDown
                size={14}
                className="pointer-events-none absolute left-3.5 text-gold-400"
              />
              <select
                value={sortOption}
                onChange={(e) => setSortOption(e.target.value)}
                aria-label="Sort vehicles"
                className="rounded-xl border border-white/10 bg-ink-950/70 py-2.5 pl-9 pr-8 text-xs text-ivory outline-none focus:border-gold-400/60"
              >
                <option value="dateAdded-desc">Newest first</option>
                <option value="dateAdded-asc">Oldest first</option>
                <option value="dailyRentalPrice-asc">Price: Low to high</option>
                <option value="dailyRentalPrice-desc">
                  Price: High to low
                </option>
              </select>
            </div>

            <div className="flex rounded-xl border border-white/10 bg-ink-950/70 p-1">
              <button
                type="button"
                onClick={() => setLayout("grid")}
                aria-label="Grid view"
                className={cn(
                  "flex h-8 w-9 items-center justify-center rounded-lg transition-colors",
                  layout === "grid"
                    ? "bg-gold-400 text-ink-950"
                    : "text-mist hover:text-ivory"
                )}
              >
                <LayoutGrid size={15} />
              </button>
              <button
                type="button"
                onClick={() => setLayout("row")}
                aria-label="List view"
                className={cn(
                  "flex h-8 w-9 items-center justify-center rounded-lg transition-colors",
                  layout === "row"
                    ? "bg-gold-400 text-ink-950"
                    : "text-mist hover:text-ivory"
                )}
              >
                <List size={15} />
              </button>
            </div>
          </div>
        </div>

        {/* Structured Sidebar + Grid */}
        <div className="mt-8 grid gap-8 lg:grid-cols-12">
          {/* Left Filter Sidebar */}
          <aside className="lg:col-span-3">
            <div className="surface-card sticky top-24 space-y-6 p-5">
              <div className="flex items-center justify-between border-b border-white/[0.06] pb-3">
                <span className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.2em] text-ivory">
                  <SlidersHorizontal size={13} className="text-gold-400" />
                  Filters
                </span>
                {hasFilters && (
                  <button
                    type="button"
                    onClick={resetFilters}
                    className="text-xs font-medium text-gold-400 hover:text-gold-300"
                  >
                    Reset all
                  </button>
                )}
              </div>

              {/* Availability */}
              <div>
                <p className="label-lux">Availability</p>
                <button
                  type="button"
                  onClick={() => setAvailableOnly((v) => !v)}
                  className={cn(
                    "flex w-full items-center justify-between rounded-xl border px-3.5 py-2.5 text-xs font-medium transition-all",
                    availableOnly
                      ? "border-gold-400/60 bg-gold-400/15 text-gold-300"
                      : "border-white/10 bg-ink-950/60 text-mist hover:text-ivory"
                  )}
                >
                  <span>Available immediately</span>
                  <span
                    className={cn(
                      "h-2 w-2 rounded-full",
                      availableOnly ? "bg-emerald-400" : "bg-white/20"
                    )}
                  />
                </button>
              </div>

              {/* Body Style */}
              <div>
                <p className="label-lux">Body Style</p>
                <div className="flex flex-wrap gap-2">
                  {CATEGORIES.map((cat) => (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setCategory(cat)}
                      className={cn(
                        "rounded-lg px-3 py-1.5 text-xs transition-all",
                        category === cat
                          ? "bg-gold-400 font-semibold text-ink-950"
                          : "border border-white/10 bg-ink-950/50 text-mist hover:text-ivory"
                      )}
                    >
                      {cat}
                    </button>
                  ))}
                </div>
              </div>

              {/* Price Range */}
              <div>
                <p className="label-lux">Daily Rate</p>
                <div className="space-y-1.5">
                  {PRICE_PRESETS.map((preset) => (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => setPricePreset(preset.id)}
                      className={cn(
                        "flex w-full items-center justify-between rounded-xl px-3 py-2 text-left text-xs transition-colors",
                        pricePreset === preset.id
                          ? "bg-gold-400/15 font-semibold text-gold-300"
                          : "text-mist hover:bg-white/[0.04] hover:text-ivory"
                      )}
                    >
                      {preset.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </aside>

          {/* Right Cars Area */}
          <div className="lg:col-span-9">
            <div className="mb-4 flex items-center justify-between text-xs uppercase tracking-[0.2em] text-mist">
              <span>
                {loading
                  ? "Loading fleet…"
                  : `${displayedCars.length} ${displayedCars.length === 1 ? "vehicle" : "vehicles"} available`}
              </span>
            </div>

            {loading ? (
              <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
                {Array.from({ length: 6 }).map((_, i) => (
                  <CarCardSkeleton key={i} />
                ))}
              </div>
            ) : displayedCars.length === 0 ? (
              <div className="surface-card px-8 py-16 text-center">
                <p className="font-display text-2xl font-bold text-ivory">
                  No matching vehicles
                </p>
                <p className="mx-auto mt-2 max-w-md text-sm text-mist">
                  Try clearing one or more filters to browse the full Carola
                  collection.
                </p>
                {hasFilters && (
                  <button
                    type="button"
                    onClick={resetFilters}
                    className="btn-gold mt-6 text-xs"
                  >
                    Reset filters
                  </button>
                )}
              </div>
            ) : (
              <div
                className={cn(
                  layout === "grid"
                    ? "grid gap-5 sm:grid-cols-2 xl:grid-cols-3"
                    : "flex flex-col gap-5"
                )}
              >
                {displayedCars.map((car, i) => (
                  <CarCard key={car._id} car={car} layout={layout} index={i} />
                ))}
              </div>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}

export default function AvailableCarsPage() {
  return (
    <Suspense fallback={<Spinner className="min-h-[60vh]" />}>
      <AvailableCarsContent />
    </Suspense>
  );
}
