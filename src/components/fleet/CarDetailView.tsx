"use client";

import { addDays, differenceInCalendarDays, format, startOfDay } from "date-fns";
import { ArrowLeft, ArrowRight, ShieldCheck } from "lucide-react";
import Link from "next/link";
import { useMemo, useState } from "react";
import {
  Badge,
  DateRangePicker,
  type CarCardVehicle,
  type DateRangeValue,
} from "@/components/ui";
import { formatCurrency, normalizeCarImage, parsePrice } from "@/lib/format";
import Orbit3DViewer from "./Orbit3DViewer";

interface CarDetailViewProps {
  car: CarCardVehicle;
}

export default function CarDetailView({ car }: CarDetailViewProps) {
  const gallery = useMemo(() => {
    const raw = Array.isArray(car.images) ? car.images : [];
    const normalized = raw.map((img) => normalizeCarImage(img)).filter(Boolean);
    return normalized.length > 0
      ? normalized
      : ["/images/studio/gt-coupe-hero.jpg"];
  }, [car.images]);

  const [mediaMode, setMediaMode] = useState<"photos" | "3d">("photos");
  const [activePhotoIdx, setActivePhotoIdx] = useState(0);

  const today = useMemo(() => startOfDay(new Date()), []);
  const [dateRange, setDateRange] = useState<DateRangeValue>({
    pickupDate: addDays(today, 1),
    returnDate: addDays(today, 4),
    pickupTime: "10:00",
    returnTime: "10:00",
  });

  const rentalDays = useMemo(() => {
    if (!dateRange.pickupDate || !dateRange.returnDate) return 1;
    return Math.max(
      1,
      differenceInCalendarDays(
        startOfDay(dateRange.returnDate),
        startOfDay(dateRange.pickupDate)
      )
    );
  }, [dateRange.pickupDate, dateRange.returnDate]);

  const dailyRate = parsePrice(car.dailyRentalPrice);
  const estimatedTotal = rentalDays * dailyRate;
  const isAvailable =
    String(car.availability || "").toLowerCase() !== "unavailable";

  const bookHref = useMemo(() => {
    const params = new URLSearchParams();
    if (dateRange.pickupDate) {
      params.set("pickup", format(dateRange.pickupDate, "yyyy-MM-dd"));
    }
    if (dateRange.returnDate) {
      params.set("return", format(dateRange.returnDate, "yyyy-MM-dd"));
    }
    if (dateRange.pickupTime) params.set("pickupTime", dateRange.pickupTime);
    if (dateRange.returnTime) params.set("returnTime", dateRange.returnTime);
    return `/book/${car._id}?${params.toString()}`;
  }, [car._id, dateRange]);

  const specs = [
    { label: "Location Hub", value: car.location || "Dhaka Hub" },
    { label: "Daily Rate", value: `${formatCurrency(dailyRate)}/day` },
    { label: "Category", value: car.category || car.carType || "Grand Tourer" },
    { label: "Features", value: car.features || "GPS · Climate Control" },
    {
      label: "Registration",
      value: car.vehicleRegNumber || "Verified Fleet Plate",
    },
    { label: "Total Trips", value: String(car.bookingCount ?? 0) },
  ];

  return (
    <div className="mx-auto max-w-[1440px] border-x border-hairline">
      {/* Top Stage Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-hairline bg-surface px-4 py-4 sm:px-8">
        <Link
          href="/fleet"
          className="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.12em] text-silver hover:text-ink"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Back to Fleet</span>
        </Link>

        <div
          role="group"
          aria-label="Vehicle viewer mode"
          className="inline-flex border border-hairline bg-inset"
        >
          <button
            type="button"
            onClick={() => setMediaMode("photos")}
            className={`px-3.5 py-1.5 font-mono text-[11px] uppercase tracking-[0.12em] transition-colors ${
              mediaMode === "photos"
                ? "bg-ink font-medium text-canvas"
                : "text-silver hover:text-ink"
            }`}
          >
            Studio Photos ({gallery.length})
          </button>
          <button
            type="button"
            onClick={() => setMediaMode("3d")}
            className={`px-3.5 py-1.5 font-mono text-[11px] uppercase tracking-[0.12em] transition-colors ${
              mediaMode === "3d"
                ? "bg-ink font-medium text-canvas"
                : "text-silver hover:text-ink"
            }`}
          >
            360° 3D Orbit
          </button>
        </div>
      </div>

      {/* Hero Media Stage */}
      <section className="relative h-[300px] border-b border-hairline bg-[#090A0C] sm:h-[460px] lg:h-[520px]">
        {mediaMode === "3d" ? (
          <Orbit3DViewer
            posterSrc={gallery[0]}
            alt={`${car.carModel} 3D view`}
          />
        ) : (
          <div className="relative h-full w-full">
            <img
              src={gallery[activePhotoIdx]}
              alt={car.carModel}
              className="h-full w-full object-cover"
            />
            {gallery.length > 1 && (
              <div className="absolute bottom-4 right-4 flex gap-2">
                {gallery.map((src, idx) => (
                  <button
                    key={`${src}-${idx}`}
                    type="button"
                    onClick={() => setActivePhotoIdx(idx)}
                    aria-label={`View photo ${idx + 1}`}
                    className={`h-14 w-24 overflow-hidden border transition-opacity ${
                      activePhotoIdx === idx
                        ? "border-ember opacity-100"
                        : "border-hairline opacity-65 hover:opacity-100"
                    }`}
                  >
                    <img
                      src={src}
                      alt=""
                      className="h-full w-full object-cover"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>
        )}
      </section>

      {/* Asymmetric 7/5 Dossier & Price Ledger */}
      <section className="grid grid-cols-1 lg:grid-cols-12">
        <div className="divide-y divide-hairline border-b border-hairline lg:col-span-7 lg:border-b-0 lg:border-r">
          <div className="p-6 sm:p-8">
            <div className="flex flex-wrap items-center gap-2.5">
              <Badge variant={isAvailable ? "available" : "unavailable"} dot>
                {isAvailable ? "Available for Booking" : "Currently Unavailable"}
              </Badge>
              <Badge variant="neutral">{car.location || "Dhaka Hub"}</Badge>
            </div>

            <h1 className="mt-4 font-display text-5xl leading-[0.98] text-ink sm:text-6xl">
              {car.carModel}
            </h1>
            <p className="mt-4 max-w-2xl text-sm leading-relaxed text-silver sm:text-base">
              {car.description ||
                "Inspected Carola fleet vehicle maintained to manufacturer tolerances with transparent daily pricing."}
            </p>

            {/* 6-Cell Telemetry Grid */}
            <div className="mt-8 grid grid-cols-2 border-l border-t border-hairline sm:grid-cols-3">
              {specs.map((spec) => (
                <div
                  key={spec.label}
                  className="border-b border-r border-hairline bg-surface p-4"
                >
                  <div className="font-mono text-[10px] uppercase tracking-[0.12em] text-muted">
                    {spec.label}
                  </div>
                  <div className="mt-1 font-mono text-sm font-medium text-ink">
                    {spec.value}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="p-6 sm:p-8">
            <DateRangePicker
              value={dateRange}
              onChange={setDateRange}
              months={2}
            />
          </div>
        </div>

        {/* Sticky Transparent Price Ledger */}
        <aside className="bg-surface p-6 sm:p-8 lg:col-span-5">
          <div className="border border-hairline bg-canvas p-6 sm:p-7">
            <div className="border-b border-hairline pb-4 font-mono text-[11px] uppercase tracking-[0.14em] text-silver">
              Transparent Price Ledger
            </div>

            <div className="grid grid-cols-2 border-b border-hairline py-4">
              <div className="border-r border-hairline pr-3">
                <div className="font-mono text-[10px] uppercase tracking-[0.12em] text-muted">
                  Pickup
                </div>
                <div className="mt-1 font-mono text-xs tabular-nums text-ink">
                  {dateRange.pickupDate
                    ? `${format(dateRange.pickupDate, "MMM d, yyyy")} · ${
                        dateRange.pickupTime || "10:00"
                      }`
                    : "Select date"}
                </div>
              </div>
              <div className="pl-4">
                <div className="font-mono text-[10px] uppercase tracking-[0.12em] text-muted">
                  Return
                </div>
                <div className="mt-1 font-mono text-xs tabular-nums text-ink">
                  {dateRange.returnDate
                    ? `${format(dateRange.returnDate, "MMM d, yyyy")} · ${
                        dateRange.returnTime || "10:00"
                      }`
                    : "Select date"}
                </div>
              </div>
            </div>

            <div className="divide-y divide-hairline">
              <div className="flex justify-between py-3 text-sm text-silver">
                <span>
                  {rentalDays} {rentalDays === 1 ? "day" : "days"} ×{" "}
                  {formatCurrency(dailyRate)}
                </span>
                <span className="font-mono tabular-nums text-ink">
                  {formatCurrency(estimatedTotal, { decimals: 2 })}
                </span>
              </div>
              <div className="flex justify-between py-3 text-sm text-silver">
                <span>Comprehensive cover &amp; 24/7 roadside</span>
                <span className="font-mono text-ink">Included</span>
              </div>
              <div className="flex justify-between py-3 text-sm text-silver">
                <span>Hidden booking or desk fees</span>
                <span className="font-mono tabular-nums text-ink">$0.00</span>
              </div>
            </div>

            <div className="flex items-baseline justify-between py-5">
              <span className="font-mono text-[11px] uppercase tracking-[0.12em] text-silver">
                Estimated Subtotal
              </span>
              <span className="font-mono text-3xl font-medium tabular-nums text-ink">
                {formatCurrency(estimatedTotal, { decimals: 2 })}
              </span>
            </div>

            {isAvailable ? (
              <Link
                href={bookHref}
                className="inline-flex w-full items-center justify-center gap-2 bg-ember px-5 py-3.5 font-mono text-xs font-medium uppercase tracking-[0.12em] text-white transition-colors hover:bg-ember-hover"
              >
                <span>Continue to Booking</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            ) : (
              <button
                type="button"
                disabled
                className="w-full cursor-not-allowed border border-hairline bg-inset px-5 py-3.5 font-mono text-xs uppercase tracking-[0.12em] text-muted"
              >
                Currently Unavailable
              </button>
            )}

            <div className="mt-5 flex items-start gap-3 border-l-2 border-ember pl-3 text-xs leading-relaxed text-silver">
              <ShieldCheck
                className="mt-0.5 h-4 w-4 shrink-0 text-ember-text"
                aria-hidden="true"
              />
              <span>
                Free cancellation or reschedule up to 24 hours prior to pickup.
                Chauffeur, add-ons, and promo codes are applied in the next
                step.
              </span>
            </div>
          </div>
        </aside>
      </section>

      {/* Mobile Sticky Summary Bar */}
      <div className="sticky bottom-0 z-30 border-t border-hairline bg-surface px-4 py-3 md:hidden">
        <div className="flex items-center justify-between gap-3">
          <div>
            <div className="font-mono text-sm font-medium tabular-nums text-ink">
              {formatCurrency(estimatedTotal)} total{" "}
              <span className="text-xs font-normal text-silver">
                ({rentalDays} {rentalDays === 1 ? "day" : "days"})
              </span>
            </div>
            <div className="font-mono text-[10px] text-muted">
              No hidden fees
            </div>
          </div>
          {isAvailable && (
            <Link
              href={bookHref}
              className="inline-flex shrink-0 items-center gap-1.5 bg-ember px-4 py-2.5 font-mono text-[11px] font-medium uppercase tracking-[0.12em] text-white"
            >
              <span>Reserve</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          )}
        </div>
      </div>
    </div>
  );
}
