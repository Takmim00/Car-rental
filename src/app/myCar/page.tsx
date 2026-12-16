"use client";

import axios from "axios";
import {
  ArrowUpDown,
  CarFront,
  CheckCircle2,
  DollarSign,
  ExternalLink,
  Pencil,
  Plus,
  Trash2,
  TrendingUp,
} from "lucide-react";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import PrivateRoute from "@/components/PrivateRoute";
import PageHeader from "@/components/ui/PageHeader";
import Spinner from "@/components/ui/Spinner";
import { luxSwal } from "@/lib/swal";
import {
  cn,
  FALLBACK_CAR_IMAGE,
  formatDate,
  formatPrice,
  isCarAvailable,
} from "@/lib/utils";
import { useAuth } from "@/providers/AuthProvider";
import type { Car } from "@/types";

function MyCarContent() {
  const { user } = useAuth();
  const [cars, setCars] = useState<Car[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [sortOption, setSortOption] = useState<string>("dateAdded-desc");

  const fetchCars = useCallback(async () => {
    if (!user?.email) return;
    setLoading(true);
    try {
      const [sortBy, order] = sortOption.split("-");
      const params = new URLSearchParams({ email: user.email });
      if (sortBy) params.set("sortBy", sortBy);
      if (order) params.set("order", order);

      const { data } = await axios.get<Car[]>(
        `/api/myCars?${params.toString()}`,
        { withCredentials: true }
      );
      setCars(data);
    } catch (error) {
      console.error("Error fetching user cars:", error);
    } finally {
      setLoading(false);
    }
  }, [user?.email, sortOption]);

  useEffect(() => {
    fetchCars();
  }, [fetchCars]);

  const handleDelete = (_id: string, model: string) => {
    luxSwal
      .fire({
        title: `Remove ${model}?`,
        text: "This vehicle will be permanently deleted from your garage.",
        icon: "warning",
        showCancelButton: true,
        confirmButtonText: "Yes, remove it",
        cancelButtonText: "Keep vehicle",
      })
      .then(async (result) => {
        if (!result.isConfirmed) return;
        try {
          const { data } = await axios.delete<{ deletedCount: number }>(
            `/api/cars/${_id}`,
            { withCredentials: true }
          );
          if (data.deletedCount > 0) {
            luxSwal.fire({
              title: "Removed",
              text: "Vehicle has been removed from your garage.",
              icon: "success",
            });
            setCars((prev) => prev.filter((c) => c._id !== _id));
          }
        } catch (error) {
          console.error("Error deleting car:", error);
          luxSwal.fire({
            title: "Error",
            text: "Failed to remove vehicle.",
            icon: "error",
          });
        }
      });
  };

  const availableCount = cars.filter((c) => isCarAvailable(c)).length;
  const totalBookings = cars.reduce(
    (sum, c) => sum + (Number(c.bookingCount) || 0),
    0
  );
  const avgPrice =
    cars.length > 0
      ? Math.round(
          cars.reduce((sum, c) => sum + (Number(c.dailyRentalPrice) || 0), 0) /
            cars.length
        )
      : 0;

  return (
    <div className="pb-28">
      <PageHeader
        eyebrow="Owner garage"
        title={
          <>
            Manage your <em className="text-gold-gradient italic">fleet.</em>
          </>
        }
        description="Monitor live availability, refine pricing and manage every vehicle you have listed on Carola."
        actions={
          <Link href="/addCar" className="btn-gold">
            <Plus size={16} /> List a car
          </Link>
        }
      />

      <section className="container-lux">
        {/* 4 KPI Cards */}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="card-lux p-6">
            <div className="flex items-center justify-between text-mist">
              <span className="text-[11px] uppercase tracking-[0.22em]">
                Total vehicles
              </span>
              <CarFront size={17} className="text-gold-400" />
            </div>
            <p className="mt-4 font-display text-4xl text-ivory">
              {cars.length}
            </p>
          </div>

          <div className="card-lux p-6">
            <div className="flex items-center justify-between text-mist">
              <span className="text-[11px] uppercase tracking-[0.22em]">
                Available now
              </span>
              <CheckCircle2 size={17} className="text-emerald-400" />
            </div>
            <p className="mt-4 font-display text-4xl text-ivory">
              {availableCount}
            </p>
          </div>

          <div className="card-lux p-6">
            <div className="flex items-center justify-between text-mist">
              <span className="text-[11px] uppercase tracking-[0.22em]">
                Total bookings
              </span>
              <TrendingUp size={17} className="text-gold-400" />
            </div>
            <p className="mt-4 font-display text-4xl text-ivory">
              {totalBookings}
            </p>
          </div>

          <div className="card-lux p-6">
            <div className="flex items-center justify-between text-mist">
              <span className="text-[11px] uppercase tracking-[0.22em]">
                Avg. daily rate
              </span>
              <DollarSign size={17} className="text-gold-400" />
            </div>
            <p className="mt-4 font-display text-4xl text-gold-300">
              {formatPrice(avgPrice)}
            </p>
          </div>
        </div>

        {/* Controls */}
        <div className="mt-10 flex items-center justify-between">
          <p className="text-xs uppercase tracking-[0.22em] text-mist">
            {cars.length} {cars.length === 1 ? "listing" : "listings"}
          </p>
          <div className="relative flex items-center">
            <ArrowUpDown
              size={14}
              className="pointer-events-none absolute left-3.5 text-gold-400"
            />
            <select
              value={sortOption}
              onChange={(e) => setSortOption(e.target.value)}
              aria-label="Sort your vehicles"
              className="rounded-full border border-white/10 bg-white/[0.03] py-2.5 pl-9 pr-8 text-xs text-ivory outline-none focus:border-gold-500/60"
            >
              <option value="dateAdded-desc">Newest added</option>
              <option value="dateAdded-asc">Oldest added</option>
              <option value="dailyRentalPrice-asc">Price: Low to high</option>
              <option value="dailyRentalPrice-desc">Price: High to low</option>
            </select>
          </div>
        </div>

        {/* Fleet List */}
        {loading ? (
          <Spinner />
        ) : cars.length === 0 ? (
          <div className="card-lux mt-8 px-8 py-20 text-center">
            <p className="font-display text-3xl text-ivory">
              Your garage is empty
            </p>
            <p className="mx-auto mt-3 max-w-md text-sm text-mist">
              Publish your first vehicle and start welcoming verified Carola
              members.
            </p>
            <Link href="/addCar" className="btn-gold mt-8">
              <Plus size={16} /> Add your first car
            </Link>
          </div>
        ) : (
          <div className="mt-6 space-y-4">
            {cars.map((car) => {
              const available = isCarAvailable(car);
              return (
                <div
                  key={car._id}
                  className="card-lux flex flex-col gap-5 p-5 transition-colors hover:border-gold-500/30 md:flex-row md:items-center md:justify-between"
                >
                  <div className="flex items-center gap-5">
                    <img
                      src={car.images?.[0] || FALLBACK_CAR_IMAGE}
                      alt={car.carModel}
                      className="h-24 w-36 shrink-0 rounded-2xl border border-white/10 object-cover"
                    />
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2.5">
                        <h3 className="font-display text-2xl text-ivory">
                          {car.carModel}
                        </h3>
                        <span
                          className={cn(
                            "inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.18em]",
                            available
                              ? "border border-emerald-400/30 bg-emerald-400/10 text-emerald-300"
                              : "border border-white/15 bg-white/5 text-mist"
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
                        {car.carType && (
                          <span className="chip">{car.carType}</span>
                        )}
                      </div>

                      <p className="mt-2 text-xs text-mist">
                        {car.location} · Added {formatDate(car.dateAdded)} ·{" "}
                        {car.bookingCount}{" "}
                        {car.bookingCount === 1 ? "booking" : "bookings"}
                      </p>

                      <p className="mt-2 font-display text-2xl text-gold-300">
                        {formatPrice(car.dailyRentalPrice)}
                        <span className="ml-1 font-sans text-xs text-mist">
                          / day
                        </span>
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-2.5 md:shrink-0">
                    <Link
                      href={`/carDetails/${car._id}`}
                      className="btn-ghost border border-white/10 !px-4 !py-2.5 text-xs"
                    >
                      <ExternalLink size={14} /> View
                    </Link>
                    <Link
                      href={`/updateCar/${car._id}`}
                      className="btn-outline !px-4 !py-2.5 text-xs"
                    >
                      <Pencil size={14} /> Edit
                    </Link>
                    <button
                      type="button"
                      onClick={() => handleDelete(car._id, car.carModel)}
                      className="inline-flex items-center gap-1.5 rounded-full border border-red-500/25 bg-red-500/10 px-4 py-2.5 text-xs text-red-300 transition-colors hover:bg-red-500/20"
                    >
                      <Trash2 size={14} /> Delete
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}

export default function MyCarPage() {
  return (
    <PrivateRoute>
      <MyCarContent />
    </PrivateRoute>
  );
}
