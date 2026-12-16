"use client";

import axios from "axios";
import { LayoutGrid, List, Search, SlidersHorizontal } from "lucide-react";
import { useSearchParams } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import {
  Button,
  CarCard,
  CarCardSkeleton,
  Drawer,
  EmptyState,
  ErrorState,
  Input,
  SelectField,
  type CarCardVehicle,
} from "@/components/ui";

const LOCATION_OPTIONS = [
  { label: "All Hubs", value: "" },
  { label: "Gulshan, Dhaka", value: "Gulshan" },
  { label: "Banani, Dhaka", value: "Banani" },
  { label: "Airport, Dhaka", value: "Airport" },
  { label: "Uttara, Dhaka", value: "Uttara" },
  { label: "Chattogram", value: "Chittagong" },
];

const SORT_OPTIONS = [
  { label: "Newest Arrivals", value: "dateAdded-desc" },
  { label: "Price: Low to High", value: "dailyRentalPrice-asc" },
  { label: "Price: High to Low", value: "dailyRentalPrice-desc" },
  { label: "Oldest First", value: "dateAdded-asc" },
];

const AVAILABILITY_OPTIONS = [
  { label: "All Statuses", value: "" },
  { label: "Available Only", value: "Available" },
  { label: "Unavailable", value: "Unavailable" },
];

export default function FleetCatalog() {
  const searchParams = useSearchParams();
  const [cars, setCars] = useState<CarCardVehicle[]>([]);
  const [search, setSearch] = useState(() => searchParams.get("search") || "");
  const [location, setLocation] = useState(
    () => searchParams.get("location") || ""
  );
  const [category, setCategory] = useState(
    () => searchParams.get("category") || ""
  );
  const [availability, setAvailability] = useState("");
  const [sortValue, setSortValue] = useState("dateAdded-desc");
  const [view, setView] = useState<"grid" | "list">("grid");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [mobileFilterOpen, setMobileFilterOpen] = useState(false);

  const fetchCars = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [sortBy, order] = sortValue.split("-");
      const params = new URLSearchParams();
      if (search.trim()) params.set("search", search.trim());
      if (location) params.set("location", location);
      if (category) params.set("category", category);
      if (availability) params.set("availability", availability);
      if (sortBy) params.set("sortBy", sortBy);
      if (order) params.set("order", order);

      const { data } = await axios.get<CarCardVehicle[]>(
        `/api/cars?${params.toString()}`
      );
      setCars(data);
    } catch {
      setError("Could not load fleet inventory. Please retry.");
    } finally {
      setLoading(false);
    }
  }, [availability, category, location, search, sortValue]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void fetchCars();
    }, 180);
    return () => window.clearTimeout(timer);
  }, [fetchCars]);

  const resetFilters = () => {
    setSearch("");
    setLocation("");
    setCategory("");
    setAvailability("");
    setSortValue("dateAdded-desc");
  };

  return (
    <div className="mx-auto max-w-[1440px] border-x border-hairline">
      {/* Header */}
      <section className="border-b border-hairline px-4 py-10 sm:px-8 sm:py-14">
        <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-ember-text">
          Active Garage Inventory
        </p>
        <div className="mt-2 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <h1 className="font-display text-5xl leading-[0.95] text-ink sm:text-6xl">
            Available Fleet
          </h1>
          <div className="flex items-center gap-2 font-mono text-xs text-silver">
            <span>{loading ? "Syncing..." : `${cars.length} vehicles`}</span>
          </div>
        </div>
      </section>

      {/* Filter Toolbar */}
      <section className="border-b border-hairline bg-surface px-4 py-5 sm:px-8">
        <div className="grid grid-cols-1 items-end gap-3 md:grid-cols-12">
          <div className="md:col-span-4">
            <Input
              label="Search Model or Hub"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Audi, BMW, Gulshan..."
              leftIcon={<Search className="h-4 w-4" />}
            />
          </div>

          <div className="hidden md:col-span-2 md:block">
            <SelectField
              label="Hub"
              value={location}
              options={LOCATION_OPTIONS}
              onChange={(e) => setLocation(e.target.value)}
            />
          </div>

          <div className="hidden md:col-span-2 md:block">
            <SelectField
              label="Availability"
              value={availability}
              options={AVAILABILITY_OPTIONS}
              onChange={(e) => setAvailability(e.target.value)}
            />
          </div>

          <div className="hidden md:col-span-2 md:block">
            <SelectField
              label="Sort"
              value={sortValue}
              options={SORT_OPTIONS}
              onChange={(e) => setSortValue(e.target.value)}
            />
          </div>

          <div className="flex items-center justify-between gap-2 md:col-span-2 md:justify-end">
            <Button
              variant="outline"
              size="md"
              className="md:hidden"
              leftIcon={<SlidersHorizontal className="h-3.5 w-3.5" />}
              onClick={() => setMobileFilterOpen(true)}
            >
              Filters
            </Button>

            <div
              role="group"
              aria-label="Layout view"
              className="inline-flex border border-hairline bg-inset"
            >
              <button
                type="button"
                onClick={() => setView("grid")}
                aria-label="Grid view"
                aria-pressed={view === "grid"}
                className={`flex h-11 w-11 items-center justify-center transition-colors ${
                  view === "grid"
                    ? "bg-ember text-white"
                    : "text-silver hover:text-ink"
                }`}
              >
                <LayoutGrid className="h-4 w-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => setView("list")}
                aria-label="List view"
                aria-pressed={view === "list"}
                className={`flex h-11 w-11 items-center justify-center transition-colors ${
                  view === "list"
                    ? "bg-ember text-white"
                    : "text-silver hover:text-ink"
                }`}
              >
                <List className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Catalog Results */}
      <section className="px-4 py-8 sm:px-8 sm:py-10">
        {error ? (
          <ErrorState description={error} onRetry={() => void fetchCars()} />
        ) : loading ? (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, idx) => (
              <CarCardSkeleton key={idx} />
            ))}
          </div>
        ) : cars.length === 0 ? (
          <EmptyState
            eyebrow="No Match"
            title="No Vehicles Match Your Filters"
            description="Reset your hub or search query to inspect the complete Carola garage."
            action={
              <Button variant="primary" size="sm" onClick={resetFilters}>
                Reset Filters
              </Button>
            }
          />
        ) : view === "grid" ? (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {cars.map((car) => (
              <CarCard
                key={car._id}
                car={car}
                variant="catalog"
                href={`/fleet/${car._id}`}
              />
            ))}
          </div>
        ) : (
          <div className="border-x border-t border-hairline">
            {cars.map((car) => (
              <CarCard
                key={car._id}
                car={car}
                variant="row"
                href={`/fleet/${car._id}`}
              />
            ))}
          </div>
        )}
      </section>

      {/* Mobile Filters Drawer */}
      <Drawer
        open={mobileFilterOpen}
        onClose={() => setMobileFilterOpen(false)}
        side="bottom"
        subtitle="Filter & Sort"
        title="Refine Fleet"
        footer={
          <div className="flex gap-3">
            <Button variant="outline" fullWidth onClick={resetFilters}>
              Reset
            </Button>
            <Button
              variant="primary"
              fullWidth
              onClick={() => setMobileFilterOpen(false)}
            >
              Show {cars.length} Cars
            </Button>
          </div>
        }
      >
        <div className="space-y-4">
          <SelectField
            label="Pickup Hub"
            value={location}
            options={LOCATION_OPTIONS}
            onChange={(e) => setLocation(e.target.value)}
          />
          <SelectField
            label="Availability"
            value={availability}
            options={AVAILABILITY_OPTIONS}
            onChange={(e) => setAvailability(e.target.value)}
          />
          <SelectField
            label="Sort By"
            value={sortValue}
            options={SORT_OPTIONS}
            onChange={(e) => setSortValue(e.target.value)}
          />
        </div>
      </Drawer>
    </div>
  );
}
