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
import { Suspense, useEffect, useState } from "react";
import CarCard, { CarCardSkeleton } from "@/components/cars/CarCard";
import PageHeader from "@/components/ui/PageHeader";
import Spinner from "@/components/ui/Spinner";
import { CAR_TYPES, cn } from "@/lib/utils";
import type { Car } from "@/types";

const CATEGORIES = ["All", ...CAR_TYPES] as const;

function AvailableCarsContent() {
  const searchParams = useSearchParams();
  const initialSearch = searchParams.get("search") || "";

  const [cars, setCars] = useState<Car[]>([]);
  const [search, setSearch] = useState<string>(initialSearch);
  const [debouncedSearch, setDebouncedSearch] = useState<string>(initialSearch);
  const [category, setCategory] = useState<string>("All");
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

  const hasFilters = Boolean(search || category !== "All" || availableOnly);

  const resetFilters = () => {
    setSearch("");
    setDebouncedSearch("");
    setCategory("All");
    setAvailableOnly(false);
    setSortOption("dateAdded-desc");
  };

  return (
    <div className="pb-28">
      <PageHeader
        eyebrow="The collection"
        title={
          <>
            Explore our <em className="text-gold-gradient italic">curated</em>{" "}
            fleet.
          </>
        }
        description="Every vehicle is inspected, detailed and ready for doorstep delivery. Search by marque, body style or city."
      />

      <section className="container-lux">
        {/* Filter & Control Bar */}
        <div className="glass rounded-3xl p-4 sm:p-5">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            {/* Search input */}
            <div className="relative flex-1 lg:max-w-md">
              <Search
                size={16}
                className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-gold-400"
              />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search model, city, feature…"
                aria-label="Search cars"
                className="input-lux !rounded-full !py-3 !pl-11 !pr-10"
              />
              {search && (
                <button
                  type="button"
                  onClick={() => setSearch("")}
                  aria-label="Clear search"
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-mist hover:text-ivory"
                >
                  <X size={15} />
                </button>
              )}
            </div>

            {/* Right Controls */}
            <div className="flex flex-wrap items-center gap-3">
              {/* Available only toggle */}
              <button
                type="button"
                onClick={() => setAvailableOnly((v) => !v)}
                className={cn(
                  "inline-flex items-center gap-2 rounded-full border px-4 py-2.5 text-xs font-medium transition-all",
                  availableOnly
                    ? "border-gold-500/60 bg-gold-500/15 text-gold-300"
                    : "border-white/10 bg-white/[0.03] text-mist hover:text-ivory"
                )}
              >
                <span
                  className={cn(
                    "h-2 w-2 rounded-full",
                    availableOnly ? "bg-emerald-400" : "bg-mist/60"
                  )}
                />
                Available now
              </button>

              {/* Sort selector */}
              <div className="relative flex items-center">
                <ArrowUpDown
                  size={14}
                  className="pointer-events-none absolute left-3.5 text-gold-400"
                />
                <select
                  value={sortOption}
                  onChange={(e) => setSortOption(e.target.value)}
                  aria-label="Sort vehicles"
                  className="rounded-full border border-white/10 bg-white/[0.03] py-2.5 pl-9 pr-8 text-xs text-ivory outline-none transition-colors focus:border-gold-500/60"
                >
                  <option value="dateAdded-desc">Newest first</option>
                  <option value="dateAdded-asc">Oldest first</option>
                  <option value="dailyRentalPrice-asc">Price: Low to high</option>
                  <option value="dailyRentalPrice-desc">
                    Price: High to low
                  </option>
                </select>
              </div>

              {/* View switcher */}
              <div className="flex rounded-full border border-white/10 bg-white/[0.03] p-1">
                <button
                  type="button"
                  onClick={() => setLayout("grid")}
                  aria-label="Grid view"
                  className={cn(
                    "flex h-8 w-9 items-center justify-center rounded-full transition-colors",
                    layout === "grid"
                      ? "bg-gold-500 text-ink-950"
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
                    "flex h-8 w-9 items-center justify-center rounded-full transition-colors",
                    layout === "row"
                      ? "bg-gold-500 text-ink-950"
                      : "text-mist hover:text-ivory"
                  )}
                >
                  <List size={15} />
                </button>
              </div>
            </div>
          </div>

          {/* Category pills */}
          <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-white/5 pt-4">
            <span className="mr-1 inline-flex items-center gap-1.5 text-[11px] uppercase tracking-[0.2em] text-mist">
              <SlidersHorizontal size={12} className="text-gold-400" /> Style
            </span>
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                className={cn(
                  "rounded-full px-4 py-1.5 text-xs transition-all",
                  category === cat
                    ? "bg-gold-500 font-semibold text-ink-950"
                    : "border border-white/10 bg-white/[0.02] text-mist hover:border-gold-500/40 hover:text-ivory"
                )}
              >
                {cat}
              </button>
            ))}

            {hasFilters && (
              <button
                type="button"
                onClick={resetFilters}
                className="ml-auto inline-flex items-center gap-1 text-xs text-gold-400 hover:text-gold-300"
              >
                <X size={13} /> Clear filters
              </button>
            )}
          </div>
        </div>

        {/* Result count */}
        <div className="mt-8 flex items-center justify-between text-xs uppercase tracking-[0.22em] text-mist">
          <span>
            {loading
              ? "Updating collection…"
              : `${cars.length} ${cars.length === 1 ? "vehicle" : "vehicles"} found`}
          </span>
        </div>

        {/* Cars Grid / List */}
        {loading ? (
          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, i) => (
              <CarCardSkeleton key={i} />
            ))}
          </div>
        ) : cars.length === 0 ? (
          <div className="card-lux mt-10 px-8 py-20 text-center">
            <p className="font-display text-3xl text-ivory">
              No matching vehicles
            </p>
            <p className="mx-auto mt-3 max-w-md text-sm text-mist">
              Try adjusting your search keywords or clearing the active filters
              to explore the full collection.
            </p>
            {hasFilters && (
              <button
                type="button"
                onClick={resetFilters}
                className="btn-gold mt-8"
              >
                Reset filters
              </button>
            )}
          </div>
        ) : (
          <div
            className={cn(
              "mt-8",
              layout === "grid"
                ? "grid gap-6 sm:grid-cols-2 lg:grid-cols-3"
                : "flex flex-col gap-5"
            )}
          >
            {cars.map((car, i) => (
              <CarCard key={car._id} car={car} layout={layout} index={i} />
            ))}
          </div>
        )}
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
