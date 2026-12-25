"use client";

import axios from "axios";
import {
  ChevronLeft,
  ChevronRight,
  LayoutGrid,
  List,
  Search,
  SlidersHorizontal,
  X,
} from "lucide-react";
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
import { useSavedCompare } from "@/providers/SavedCompareProvider";

const LOCATION_OPTIONS = [
  { label: "All Hubs", value: "" },
  { label: "Gulshan, Dhaka", value: "Gulshan" },
  { label: "Banani, Dhaka", value: "Banani" },
  { label: "Airport, Dhaka", value: "Airport" },
  { label: "Uttara, Dhaka", value: "Uttara" },
  { label: "Chattogram", value: "Chittagong" },
];

const BRAND_OPTIONS = [
  { label: "All Brands", value: "" },
  { label: "Audi", value: "Audi" },
  { label: "BMW", value: "BMW" },
  { label: "Toyota", value: "Toyota" },
  { label: "Volkswagen", value: "Volkswagen" },
  { label: "Tata", value: "Tata" },
  { label: "Carola Atelier", value: "Carola Atelier" },
];

const CATEGORY_OPTIONS = [
  { label: "All Body Types", value: "" },
  { label: "Sedan", value: "Sedan" },
  { label: "Executive SUV", value: "Executive SUV" },
  { label: "Grand Tourer", value: "Grand Tourer" },
  { label: "Chauffeur", value: "Chauffeur" },
  { label: "Electric", value: "Electric" },
];

const SEATS_OPTIONS = [
  { label: "Any Seats", value: "" },
  { label: "2+ Seats", value: "2" },
  { label: "4+ Seats", value: "4" },
  { label: "5+ Seats", value: "5" },
  { label: "7+ Seats", value: "7" },
];

const FUEL_OPTIONS = [
  { label: "All Fuels", value: "" },
  { label: "Petrol", value: "Petrol" },
  { label: "Hybrid", value: "Hybrid" },
  { label: "Electric", value: "Electric" },
  { label: "Diesel", value: "Diesel" },
];

const TRANSMISSION_OPTIONS = [
  { label: "All Gearboxes", value: "" },
  { label: "Automatic", value: "Automatic" },
  { label: "Manual", value: "Manual" },
];

const SORT_OPTIONS = [
  { label: "Newest Arrivals", value: "dateAdded-desc" },
  { label: "Price: Low to High", value: "dailyRentalPrice-asc" },
  { label: "Price: High to Low", value: "dailyRentalPrice-desc" },
  { label: "Top Rated", value: "ratingAvg-desc" },
];

interface PaginatedCarsResponse {
  items: CarCardVehicle[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export default function FleetCatalog() {
  const searchParams = useSearchParams();
  const { savedIds, compareIds, toggleSave, toggleCompare } = useSavedCompare();
  const [cars, setCars] = useState<CarCardVehicle[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  const [search, setSearch] = useState(() => searchParams.get("search") || "");
  const [location, setLocation] = useState(
    () => searchParams.get("location") || ""
  );
  const [brand, setBrand] = useState("");
  const [category, setCategory] = useState(
    () => searchParams.get("category") || ""
  );
  const [minSeats, setMinSeats] = useState("");
  const [fuel, setFuel] = useState("");
  const [transmission, setTransmission] = useState("");
  const [maxPrice, setMaxPrice] = useState("");
  const [pickup, setPickup] = useState(() => searchParams.get("pickup") || "");
  const [returnDate, setReturnDate] = useState(
    () => searchParams.get("return") || ""
  );
  const [sortValue, setSortValue] = useState("dateAdded-desc");
  const [view, setView] = useState<"grid" | "list">("grid");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [filtersOpen, setFiltersOpen] = useState(false);

  const fetchCars = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [sortBy, order] = sortValue.split("-");
      const params = new URLSearchParams({
        paginate: "1",
        page: String(page),
        limit: "9",
      });
      if (search.trim()) params.set("search", search.trim());
      if (location) params.set("location", location);
      if (brand) params.set("brand", brand);
      if (category) params.set("category", category);
      if (minSeats) params.set("minSeats", minSeats);
      if (fuel) params.set("fuel", fuel);
      if (transmission) params.set("transmission", transmission);
      if (maxPrice) params.set("maxPrice", maxPrice);
      if (pickup && returnDate) {
        params.set("pickup", pickup);
        params.set("return", returnDate);
      }
      if (sortBy) params.set("sortBy", sortBy);
      if (order) params.set("order", order);

      const { data } = await axios.get<PaginatedCarsResponse>(
        `/api/cars?${params.toString()}`
      );
      setCars(data.items);
      setTotal(data.total);
      setTotalPages(data.totalPages);
    } catch {
      setError("Could not load fleet inventory. Please retry.");
    } finally {
      setLoading(false);
    }
  }, [
    brand,
    category,
    fuel,
    location,
    maxPrice,
    minSeats,
    page,
    pickup,
    returnDate,
    search,
    sortValue,
    transmission,
  ]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void fetchCars();
    }, 180);
    return () => window.clearTimeout(timer);
  }, [fetchCars]);

  const resetFilters = () => {
    setSearch("");
    setLocation("");
    setBrand("");
    setCategory("");
    setMinSeats("");
    setFuel("");
    setTransmission("");
    setMaxPrice("");
    setPickup("");
    setReturnDate("");
    setSortValue("dateAdded-desc");
    setPage(1);
  };

  const activeChips: { label: string; clear: () => void }[] = [];
  if (location)
    activeChips.push({
      label: `Hub: ${location}`,
      clear: () => {
        setLocation("");
        setPage(1);
      },
    });
  if (brand)
    activeChips.push({
      label: `Brand: ${brand}`,
      clear: () => {
        setBrand("");
        setPage(1);
      },
    });
  if (category)
    activeChips.push({
      label: `Type: ${category}`,
      clear: () => {
        setCategory("");
        setPage(1);
      },
    });
  if (minSeats)
    activeChips.push({
      label: `${minSeats}+ Seats`,
      clear: () => {
        setMinSeats("");
        setPage(1);
      },
    });
  if (fuel)
    activeChips.push({
      label: `Fuel: ${fuel}`,
      clear: () => {
        setFuel("");
        setPage(1);
      },
    });
  if (transmission)
    activeChips.push({
      label: transmission,
      clear: () => {
        setTransmission("");
        setPage(1);
      },
    });
  if (maxPrice)
    activeChips.push({
      label: `Max $${maxPrice}/day`,
      clear: () => {
        setMaxPrice("");
        setPage(1);
      },
    });
  if (pickup && returnDate)
    activeChips.push({
      label: `Dates: ${pickup} → ${returnDate}`,
      clear: () => {
        setPickup("");
        setReturnDate("");
        setPage(1);
      },
    });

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
          <div className="font-mono text-xs text-silver">
            {loading ? "Checking live inventory..." : `${total} vehicles matched`}
          </div>
        </div>
      </section>

      {/* Primary Filter Bar */}
      <section className="border-b border-hairline bg-surface px-4 py-5 sm:px-8">
        <div className="grid grid-cols-1 items-end gap-3 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <Input
              label="Search Model, Brand or Hub"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="Audi, BMW, Gulshan..."
              leftIcon={<Search className="h-4 w-4" />}
            />
          </div>

          <div className="hidden lg:col-span-2 lg:block">
            <SelectField
              label="Brand"
              value={brand}
              options={BRAND_OPTIONS}
              onChange={(e) => {
                setBrand(e.target.value);
                setPage(1);
              }}
            />
          </div>

          <div className="hidden lg:col-span-2 lg:block">
            <Input
              label="Pickup Date"
              type="date"
              value={pickup}
              onChange={(e) => {
                setPickup(e.target.value);
                setPage(1);
              }}
            />
          </div>

          <div className="hidden lg:col-span-2 lg:block">
            <Input
              label="Return Date"
              type="date"
              value={returnDate}
              min={pickup}
              onChange={(e) => {
                setReturnDate(e.target.value);
                setPage(1);
              }}
            />
          </div>

          <div className="hidden lg:col-span-2 lg:block">
            <SelectField
              label="Sort"
              value={sortValue}
              options={SORT_OPTIONS}
              onChange={(e) => {
                setSortValue(e.target.value);
                setPage(1);
              }}
            />
          </div>
        </div>

        <div className="mt-3 flex flex-wrap items-center justify-between gap-3 border-t border-hairline pt-3">
          <Button
            variant="outline"
            size="md"
            className="whitespace-nowrap"
            leftIcon={<SlidersHorizontal className="h-3.5 w-3.5" />}
            onClick={() => setFiltersOpen(true)}
          >
            All Filters
          </Button>

          <div className="flex items-center gap-2">
            <div className="w-44 lg:hidden">
              <SelectField
                aria-label="Sort vehicles"
                value={sortValue}
                options={SORT_OPTIONS}
                onChange={(e) => {
                  setSortValue(e.target.value);
                  setPage(1);
                }}
              />
            </div>

            <div
              role="group"
              aria-label="Layout view"
              className="inline-flex shrink-0 border border-hairline bg-inset"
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

        {/* Active Filter Chips */}
        {activeChips.length > 0 && (
          <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-hairline pt-4">
            {activeChips.map((chip) => (
              <button
                key={chip.label}
                type="button"
                onClick={chip.clear}
                className="inline-flex items-center gap-1.5 border border-hairline bg-inset px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.1em] text-ink hover:border-ember"
              >
                <span>{chip.label}</span>
                <X className="h-3 w-3 text-ember-text" aria-hidden="true" />
              </button>
            ))}
            <button
              type="button"
              onClick={resetFilters}
              className="font-mono text-[10px] uppercase tracking-[0.12em] text-ember-text hover:underline"
            >
              Clear All
            </button>
          </div>
        )}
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
            description="Adjust your dates, max price, or hub filter to inspect more vehicles in our garage."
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
                isSaved={savedIds.includes(car._id)}
                isCompared={compareIds.includes(car._id)}
                onToggleSave={toggleSave}
                onToggleCompare={toggleCompare}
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
                isSaved={savedIds.includes(car._id)}
                isCompared={compareIds.includes(car._id)}
                onToggleSave={toggleSave}
                onToggleCompare={toggleCompare}
              />
            ))}
          </div>
        )}

        {/* Pagination */}
        {!loading && totalPages > 1 && (
          <div className="mt-10 flex items-center justify-between border-t border-hairline pt-6">
            <span className="font-mono text-xs text-silver">
              Page {page} of {totalPages}
            </span>
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                disabled={page <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                leftIcon={<ChevronLeft className="h-3.5 w-3.5" />}
              >
                Previous
              </Button>
              <Button
                variant="outline"
                size="sm"
                disabled={page >= totalPages}
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                rightIcon={<ChevronRight className="h-3.5 w-3.5" />}
              >
                Next
              </Button>
            </div>
          </div>
        )}
      </section>

      {/* Full Filters Drawer */}
      <Drawer
        open={filtersOpen}
        onClose={() => setFiltersOpen(false)}
        side="right"
        subtitle="Smart Search"
        title="Filter & Sort Fleet"
        footer={
          <div className="flex gap-3">
            <Button variant="outline" fullWidth onClick={resetFilters}>
              Reset
            </Button>
            <Button
              variant="primary"
              fullWidth
              onClick={() => setFiltersOpen(false)}
            >
              Show {total} Cars
            </Button>
          </div>
        }
      >
        <div className="space-y-4">
          <SelectField
            label="Pickup Hub"
            value={location}
            options={LOCATION_OPTIONS}
            onChange={(e) => {
              setLocation(e.target.value);
              setPage(1);
            }}
          />
          <SelectField
            label="Brand"
            value={brand}
            options={BRAND_OPTIONS}
            onChange={(e) => {
              setBrand(e.target.value);
              setPage(1);
            }}
          />
          <SelectField
            label="Body Type"
            value={category}
            options={CATEGORY_OPTIONS}
            onChange={(e) => {
              setCategory(e.target.value);
              setPage(1);
            }}
          />
          <SelectField
            label="Minimum Seats"
            value={minSeats}
            options={SEATS_OPTIONS}
            onChange={(e) => {
              setMinSeats(e.target.value);
              setPage(1);
            }}
          />
          <SelectField
            label="Fuel Type"
            value={fuel}
            options={FUEL_OPTIONS}
            onChange={(e) => {
              setFuel(e.target.value);
              setPage(1);
            }}
          />
          <SelectField
            label="Transmission"
            value={transmission}
            options={TRANSMISSION_OPTIONS}
            onChange={(e) => {
              setTransmission(e.target.value);
              setPage(1);
            }}
          />
          <Input
            label="Max Daily Price (USD)"
            type="number"
            min={0}
            value={maxPrice}
            placeholder="e.g. 300"
            onChange={(e) => {
              setMaxPrice(e.target.value);
              setPage(1);
            }}
          />
          <div className="grid grid-cols-2 gap-3">
            <Input
              label="Pickup Date"
              type="date"
              value={pickup}
              onChange={(e) => {
                setPickup(e.target.value);
                setPage(1);
              }}
            />
            <Input
              label="Return Date"
              type="date"
              value={returnDate}
              min={pickup}
              onChange={(e) => {
                setReturnDate(e.target.value);
                setPage(1);
              }}
            />
          </div>
          <SelectField
            label="Sort By"
            value={sortValue}
            options={SORT_OPTIONS}
            onChange={(e) => {
              setSortValue(e.target.value);
              setPage(1);
            }}
          />
        </div>
      </Drawer>
    </div>
  );
}
