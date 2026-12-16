"use client";

import {
  addDays,
  areIntervalsOverlapping,
  differenceInCalendarDays,
  format,
  startOfDay,
} from "date-fns";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Heart,
  Scale,
  ShieldCheck,
  Star,
  UserCheck,
} from "lucide-react";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import {
  Badge,
  DateRangePicker,
  EmptyState,
  type CarCardVehicle,
  type DateInterval,
  type DateRangeValue,
} from "@/components/ui";
import { CHAUFFEUR_DAILY_RATE_USD } from "@/lib/pricing-constants";
import { formatCurrency, normalizeCarImage, parsePrice } from "@/lib/format";
import type { CarReview } from "@/types";
import Orbit3DViewer from "./Orbit3DViewer";

interface CarDetailViewProps {
  car: CarCardVehicle & {
    brand?: string;
    seats?: number;
    fuel?: string;
    transmission?: string;
    year?: number;
    powerHp?: number;
    deposit?: number;
    ratingAvg?: number;
    ratingCount?: number;
  };
}

interface AvailabilityResponse {
  bookedIntervals: { start: string; end: string }[];
  maintenanceIntervals: { start: string; end: string; reason?: string }[];
  reviews: CarReview[];
  ratingAvg: number;
  ratingCount: number;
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
  const [withDriver, setWithDriver] = useState(false);

  const [bookedIntervals, setBookedIntervals] = useState<DateInterval[]>([]);
  const [maintenanceIntervals, setMaintenanceIntervals] = useState<DateInterval[]>([]);
  const [reviews, setReviews] = useState<CarReview[]>([]);
  const [ratingAvg, setRatingAvg] = useState<number>(car.ratingAvg || 0);
  const [ratingCount, setRatingCount] = useState<number>(car.ratingCount || 0);
  const [loadingAvailability, setLoadingAvailability] = useState(true);

  const [isSaved, setIsSaved] = useState(false);
  const [isCompared, setIsCompared] = useState(false);

  const today = useMemo(() => startOfDay(new Date()), []);
  const [dateRange, setDateRange] = useState<DateRangeValue>({
    pickupDate: addDays(today, 1),
    returnDate: addDays(today, 4),
    pickupTime: "10:00",
    returnTime: "10:00",
  });

  useEffect(() => {
    let active = true;
    fetch(`/api/cars/${car._id}/availability`)
      .then((res) => (res.ok ? res.json() : null))
      .then((data: AvailabilityResponse | null) => {
        if (!active || !data) return;
        setBookedIntervals(
          (data.bookedIntervals || []).map((item) => ({
            start: startOfDay(new Date(item.start)),
            end: startOfDay(new Date(item.end)),
          }))
        );
        setMaintenanceIntervals(
          (data.maintenanceIntervals || []).map((item) => ({
            start: startOfDay(new Date(item.start)),
            end: startOfDay(new Date(item.end)),
          }))
        );
        setReviews(data.reviews || []);
        setRatingAvg(data.ratingAvg || 0);
        setRatingCount(data.ratingCount || 0);
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoadingAvailability(false);
      });

    try {
      const saved = JSON.parse(localStorage.getItem("carola-saved-ids") || "[]");
      if (Array.isArray(saved)) setIsSaved(saved.includes(car._id));
      const compared = JSON.parse(
        localStorage.getItem("carola-compare-ids") || "[]"
      );
      if (Array.isArray(compared)) setIsCompared(compared.includes(car._id));
    } catch {
      // ignore storage failure
    }

    return () => {
      active = false;
    };
  }, [car._id]);

  const toggleLocalSaved = () => {
    try {
      const raw = JSON.parse(localStorage.getItem("carola-saved-ids") || "[]");
      const list: string[] = Array.isArray(raw) ? raw : [];
      const next = list.includes(car._id)
        ? list.filter((id) => id !== car._id)
        : [...list, car._id];
      localStorage.setItem("carola-saved-ids", JSON.stringify(next));
      setIsSaved(next.includes(car._id));
      window.dispatchEvent(new CustomEvent("carola-saved-change"));
    } catch {
      // ignore
    }
  };

  const toggleLocalCompare = () => {
    try {
      const raw = JSON.parse(localStorage.getItem("carola-compare-ids") || "[]");
      const list: string[] = Array.isArray(raw) ? raw : [];
      let next: string[];
      if (list.includes(car._id)) {
        next = list.filter((id) => id !== car._id);
      } else {
        next = [...list.slice(-2), car._id];
      }
      localStorage.setItem("carola-compare-ids", JSON.stringify(next));
      setIsCompared(next.includes(car._id));
      window.dispatchEvent(new CustomEvent("carola-compare-change"));
    } catch {
      // ignore
    }
  };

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

  const hasOverlap = useMemo(() => {
    if (!dateRange.pickupDate || !dateRange.returnDate) return false;
    const rangeStart = startOfDay(dateRange.pickupDate);
    const rangeEnd = startOfDay(dateRange.returnDate);
    const allBlocked = [...bookedIntervals, ...maintenanceIntervals];
    return allBlocked.some((interval) =>
      areIntervalsOverlapping(
        { start: rangeStart, end: rangeEnd },
        { start: startOfDay(interval.start), end: startOfDay(interval.end) },
        { inclusive: true }
      )
    );
  }, [dateRange.pickupDate, dateRange.returnDate, bookedIntervals, maintenanceIntervals]);

  const dailyRate = parsePrice(car.dailyRentalPrice);
  const baseSubtotal = rentalDays * dailyRate;
  const driverSubtotal = withDriver ? rentalDays * CHAUFFEUR_DAILY_RATE_USD : 0;
  const estimatedTotal = baseSubtotal + driverSubtotal;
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
    if (withDriver) params.set("withDriver", "1");
    return `/book/${car._id}?${params.toString()}`;
  }, [car._id, dateRange, withDriver]);

  const specs = [
    { label: "Location Hub", value: car.location || "Dhaka Hub" },
    { label: "Daily Rate", value: `${formatCurrency(dailyRate)}/day` },
    { label: "Brand / Class", value: car.brand || car.category || car.carType || "Grand Tourer" },
    { label: "Cabin / Seats", value: `${car.seats || 4} Seats` },
    { label: "Powertrain", value: `${car.fuel || "Petrol"} · ${car.transmission || "Automatic"}` },
    { label: "Security Deposit", value: formatCurrency(car.deposit ?? 300) },
    {
      label: "Registration",
      value: car.vehicleRegNumber || "Verified Fleet Plate",
    },
    { label: "Features", value: car.features || "GPS · Climate Control" },
    { label: "Completed Trips", value: String(car.bookingCount ?? 0) },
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

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={toggleLocalSaved}
            aria-pressed={isSaved}
            className={`inline-flex items-center gap-1.5 border px-3 py-1.5 font-mono text-[11px] uppercase tracking-[0.12em] transition-colors ${
              isSaved
                ? "border-ember bg-ember/10 text-ember-text"
                : "border-hairline bg-inset text-silver hover:text-ink"
            }`}
          >
            <Heart
              className={`h-3.5 w-3.5 ${isSaved ? "fill-current" : ""}`}
              aria-hidden="true"
            />
            <span>{isSaved ? "Saved" : "Save"}</span>
          </button>

          <button
            type="button"
            onClick={toggleLocalCompare}
            aria-pressed={isCompared}
            className={`inline-flex items-center gap-1.5 border px-3 py-1.5 font-mono text-[11px] uppercase tracking-[0.12em] transition-colors ${
              isCompared
                ? "border-ember bg-ember/10 text-ember-text"
                : "border-hairline bg-inset text-silver hover:text-ink"
            }`}
          >
            {isCompared ? (
              <Check className="h-3.5 w-3.5" aria-hidden="true" />
            ) : (
              <Scale className="h-3.5 w-3.5" aria-hidden="true" />
            )}
            <span>{isCompared ? "In Compare" : "Compare"}</span>
          </button>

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
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="font-mono text-[11px] uppercase tracking-[0.14em] text-silver">
                  Live Availability Calendar
                </h2>
                <p className="mt-1 text-xs text-muted">
                  {loadingAvailability
                    ? "Syncing live bookings and maintenance blocks..."
                    : "Strikethrough dates are booked or scheduled for workshop care."}
                </p>
              </div>
              {ratingCount > 0 && (
                <div className="inline-flex items-center gap-1.5 border border-hairline bg-surface px-3 py-1.5 font-mono text-xs text-ink">
                  <Star className="h-3.5 w-3.5 fill-current text-ember-text" aria-hidden="true" />
                  <span>{ratingAvg.toFixed(1)}</span>
                  <span className="text-muted">({ratingCount} verified)</span>
                </div>
              )}
            </div>
            <DateRangePicker
              value={dateRange}
              onChange={setDateRange}
              bookedIntervals={bookedIntervals}
              maintenanceIntervals={maintenanceIntervals}
              months={2}
              error={
                hasOverlap
                  ? "Selected dates overlap an existing reservation or maintenance window. Please pick clear dates."
                  : undefined
              }
            />
          </div>

          {/* Verified Client Reviews */}
          <div className="p-6 sm:p-8">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-ember-text">
                  Post-Rental Ledger
                </p>
                <h2 className="mt-1 font-display text-3xl text-ink">
                  Verified Client Reviews
                </h2>
              </div>
              {ratingCount > 0 && (
                <div className="font-mono text-xs text-silver">
                  {ratingAvg.toFixed(1)} / 5.0 average across {ratingCount}{" "}
                  {ratingCount === 1 ? "trip" : "trips"}
                </div>
              )}
            </div>

            {reviews.length === 0 ? (
              <div className="mt-6">
                <EmptyState
                  title="No verified reviews yet"
                  description="Only clients who complete a rental on this vehicle can submit a rating and field report."
                />
              </div>
            ) : (
              <div className="mt-6 divide-y divide-hairline border border-hairline bg-surface">
                {reviews.map((review) => (
                  <article key={review._id} className="p-5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-xs font-medium text-ink">
                          {review.reviewerName}
                        </span>
                        <Badge variant="available">Verified Trip</Badge>
                      </div>
                      <div className="flex items-center gap-1 font-mono text-xs text-ember-text">
                        <Star className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
                        <span>{review.rating}.0</span>
                      </div>
                    </div>
                    <h3 className="mt-2 font-sans text-sm font-medium text-ink">
                      {review.title}
                    </h3>
                    <p className="mt-1 text-xs leading-relaxed text-silver">
                      {review.comment}
                    </p>
                    <div className="mt-2 font-mono text-[10px] text-muted">
                      {format(new Date(review.createdAt), "MMM d, yyyy")}
                    </div>
                  </article>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Sticky Transparent Price Ledger */}
        <aside className="bg-surface p-6 sm:p-8 lg:col-span-5">
          <div className="border border-hairline bg-canvas p-6 sm:p-7">
            <div className="border-b border-hairline pb-4 font-mono text-[11px] uppercase tracking-[0.14em] text-silver">
              Transparent Price Ledger
            </div>

            {/* Self-drive vs Chauffeur selector */}
            <div className="border-b border-hairline py-4">
              <span className="block font-mono text-[10px] uppercase tracking-[0.12em] text-muted">
                Driving Mode
              </span>
              <div
                role="group"
                aria-label="Driving mode"
                className="mt-2 grid grid-cols-2 border border-hairline bg-inset"
              >
                <button
                  type="button"
                  onClick={() => setWithDriver(false)}
                  className={`px-3 py-2 font-mono text-[11px] uppercase tracking-[0.1em] transition-colors ${
                    !withDriver
                      ? "bg-ink font-medium text-canvas"
                      : "text-silver hover:text-ink"
                  }`}
                >
                  Self-Drive
                </button>
                <button
                  type="button"
                  onClick={() => setWithDriver(true)}
                  className={`inline-flex items-center justify-center gap-1.5 px-3 py-2 font-mono text-[11px] uppercase tracking-[0.1em] transition-colors ${
                    withDriver
                      ? "bg-ink font-medium text-canvas"
                      : "text-silver hover:text-ink"
                  }`}
                >
                  <UserCheck className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Chauffeur +${CHAUFFEUR_DAILY_RATE_USD}/d</span>
                </button>
              </div>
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
                  {formatCurrency(baseSubtotal, { decimals: 2 })}
                </span>
              </div>
              {withDriver && (
                <div className="flex justify-between py-3 text-sm text-silver">
                  <span>
                    Dedicated Chauffeur ({rentalDays}d ×{" "}
                    {formatCurrency(CHAUFFEUR_DAILY_RATE_USD)})
                  </span>
                  <span className="font-mono tabular-nums text-ink">
                    {formatCurrency(driverSubtotal, { decimals: 2 })}
                  </span>
                </div>
              )}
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

            {isAvailable && !hasOverlap ? (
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
                {hasOverlap ? "Select Non-Overlapping Dates" : "Currently Unavailable"}
              </button>
            )}

            <div className="mt-5 flex items-start gap-3 border-l-2 border-ember pl-3 text-xs leading-relaxed text-silver">
              <ShieldCheck
                className="mt-0.5 h-4 w-4 shrink-0 text-ember-text"
                aria-hidden="true"
              />
              <span>
                Free cancellation or reschedule up to 24 hours prior to pickup.
                Protection add-ons, promo codes, and server-verified tax are finalized in booking.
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
              {withDriver ? "Chauffeur included · " : ""}No hidden fees
            </div>
          </div>
          {isAvailable && !hasOverlap && (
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
