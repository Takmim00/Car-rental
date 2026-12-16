"use client";

import axios, { type AxiosResponse } from "axios";
import { ArrowRight, Trash2 } from "lucide-react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import { Badge, Button, CarCardSkeleton, EmptyState } from "@/components/ui";
import { formatCurrency, normalizeCarImage, parsePrice } from "@/lib/format";
import { useSavedCompare } from "@/providers/SavedCompareProvider";
import type { Car } from "@/types";

function CompareContent() {
  const searchParams = useSearchParams();
  const { compareIds, toggleCompare, clearCompare } = useSavedCompare();
  const [cars, setCars] = useState<Car[]>([]);
  const [loading, setLoading] = useState(true);

  const idsParam = searchParams.get("ids");
  const joinedIds = idsParam
    ? idsParam.split(",").filter(Boolean).slice(0, 3).join(",")
    : compareIds.join(",");

  useEffect(() => {
    const activeIds = joinedIds ? joinedIds.split(",").filter(Boolean) : [];
    let active = true;
    const loadCars = async () => {
      if (activeIds.length === 0) {
        setCars([]);
        setLoading(false);
        return;
      }
      setLoading(true);
      try {
        const results = await Promise.allSettled(
          activeIds.map((id) => axios.get<Car>(`/api/cars/${id}`))
        );
        if (!active) return;
        const loaded = results
          .filter(
            (r): r is PromiseFulfilledResult<AxiosResponse<Car>> =>
              r.status === "fulfilled" && Boolean(r.value.data?._id)
          )
          .map((r) => r.value.data);
        setCars(loaded);
      } finally {
        if (active) setLoading(false);
      }
    };
    void loadCars();
    return () => {
      active = false;
    };
  }, [joinedIds]);

  return (
    <div className="mx-auto max-w-[1440px] border-x border-hairline">
      <div className="border-b border-hairline bg-surface px-4 py-10 sm:px-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-ember-text">
              Technical Matrix
            </p>
            <h1 className="mt-2 font-display text-4xl text-ink sm:text-5xl">
              Side-by-Side Comparison
            </h1>
            <p className="mt-2 max-w-2xl text-sm text-silver">
              Evaluate up to three vehicles side by side on pricing, seating, powertrain, security deposit, and verified rating.
            </p>
          </div>
          <div className="flex gap-2">
            {cars.length > 0 && (
              <Button type="button" variant="secondary" onClick={clearCompare}>
                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Clear Matrix</span>
              </Button>
            )}
            <Link
              href="/fleet"
              className="bg-ember px-4 py-2.5 font-mono text-[11px] font-medium uppercase tracking-[0.12em] text-white hover:bg-ember-hover"
            >
              Add Vehicles
            </Link>
          </div>
        </div>
      </div>

      <div className="p-4 sm:p-8">
        {loading ? (
          <div className="grid gap-6 md:grid-cols-3">
            <CarCardSkeleton />
            <CarCardSkeleton />
          </div>
        ) : cars.length === 0 ? (
          <EmptyState
            eyebrow="Comparison Matrix"
            title="No vehicles selected to compare"
            description="Tap Compare on any vehicle card in the Fleet catalog or dossier to inspect up to three vehicles side by side."
            action={
              <Link
                href="/fleet"
                className="bg-ember px-5 py-2.5 font-mono text-xs uppercase tracking-[0.12em] text-white"
              >
                Explore Fleet
              </Link>
            }
          />
        ) : (
          <div className="overflow-x-auto border border-hairline bg-surface">
            <table className="w-full min-w-[680px] border-collapse text-left">
              <thead>
                <tr className="border-b border-hairline">
                  <th className="w-44 bg-canvas p-4 font-mono text-[11px] uppercase tracking-[0.12em] text-silver">
                    Specification
                  </th>
                  {cars.map((car) => (
                    <th
                      key={car._id}
                      className="border-l border-hairline p-4 align-top"
                    >
                      <div className="aspect-[16/10] overflow-hidden bg-[#090A0C]">
                        <img
                          src={normalizeCarImage(car.images?.[0])}
                          alt={car.carModel}
                          className="h-full w-full object-cover"
                        />
                      </div>
                      <div className="mt-3 flex items-start justify-between gap-2">
                        <div>
                          <Link
                            href={`/fleet/${car._id}`}
                            className="font-display text-2xl text-ink hover:text-ember-text"
                          >
                            {car.carModel}
                          </Link>
                          <div className="mt-1">
                            <Badge
                              variant={
                                String(car.availability).toLowerCase() ===
                                "unavailable"
                                  ? "unavailable"
                                  : "available"
                              }
                            >
                              {car.availability || "Available"}
                            </Badge>
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => toggleCompare(car._id)}
                          aria-label={`Remove ${car.carModel}`}
                          className="border border-hairline p-1.5 text-muted hover:text-ember-text"
                        >
                          <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                      </div>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-hairline text-sm">
                <tr>
                  <td className="bg-canvas p-4 font-mono text-xs text-muted">
                    Daily Rate
                  </td>
                  {cars.map((c) => (
                    <td
                      key={c._id}
                      className="border-l border-hairline p-4 font-mono text-lg font-medium text-ink"
                    >
                      {formatCurrency(parsePrice(c.dailyRentalPrice))}
                      <span className="text-xs font-normal text-muted">
                        /day
                      </span>
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="bg-canvas p-4 font-mono text-xs text-muted">
                    Class / Brand
                  </td>
                  {cars.map((c) => (
                    <td
                      key={c._id}
                      className="border-l border-hairline p-4 text-silver"
                    >
                      {c.brand || "Atelier"} · {c.category || c.carType || "GT"}
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="bg-canvas p-4 font-mono text-xs text-muted">
                    Powertrain
                  </td>
                  {cars.map((c) => (
                    <td
                      key={c._id}
                      className="border-l border-hairline p-4 text-silver"
                    >
                      {c.fuel || "Petrol"} · {c.transmission || "Automatic"}
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="bg-canvas p-4 font-mono text-xs text-muted">
                    Seating
                  </td>
                  {cars.map((c) => (
                    <td
                      key={c._id}
                      className="border-l border-hairline p-4 font-mono text-ink"
                    >
                      {c.seats || 4} seats
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="bg-canvas p-4 font-mono text-xs text-muted">
                    Location Hub
                  </td>
                  {cars.map((c) => (
                    <td
                      key={c._id}
                      className="border-l border-hairline p-4 text-silver"
                    >
                      {c.location || "Dhaka Hub"}
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="bg-canvas p-4 font-mono text-xs text-muted">
                    Security Deposit
                  </td>
                  {cars.map((c) => (
                    <td
                      key={c._id}
                      className="border-l border-hairline p-4 font-mono text-ink"
                    >
                      {formatCurrency(c.deposit ?? 300)}
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="bg-canvas p-4 font-mono text-xs text-muted">
                    Key Equipment
                  </td>
                  {cars.map((c) => (
                    <td
                      key={c._id}
                      className="border-l border-hairline p-4 text-xs leading-relaxed text-silver"
                    >
                      {c.features || "GPS · Climate Control · USB-C"}
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="bg-canvas p-4 font-mono text-xs text-muted">
                    Action
                  </td>
                  {cars.map((c) => (
                    <td key={c._id} className="border-l border-hairline p-4">
                      <Link
                        href={`/book/${c._id}`}
                        className="inline-flex w-full items-center justify-center gap-1.5 bg-ember px-4 py-2.5 font-mono text-[11px] font-medium uppercase tracking-[0.12em] text-white hover:bg-ember-hover"
                      >
                        <span>Reserve</span>
                        <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </Link>
                    </td>
                  ))}
                </tr>
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

export default function ComparePage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-[1440px] border-x border-hairline p-8">
          <CarCardSkeleton />
        </div>
      }
    >
      <CompareContent />
    </Suspense>
  );
}
