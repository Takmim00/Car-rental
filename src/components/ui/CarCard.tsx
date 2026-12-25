"use client";

import {
  ArrowRight,
  Fuel,
  Gauge,
  GitCompareArrows,
  Heart,
  MapPin,
  Star,
  Users,
} from "lucide-react";
import Link from "next/link";
import { formatCurrency, normalizeCarImage, parsePrice } from "@/lib/format";
import type { Car } from "@/types";
import { Badge } from "./Badge";
import { SpotlightSurface } from "./SpotlightSurface";

export interface CarCardVehicle extends Car {
  brand?: string;
  category?: string;
  seats?: number;
  transmission?: string;
  fuel?: string;
  powerHp?: number;
  ratingAvg?: number;
  ratingCount?: number;
}

export type CarCardVariant = "flagship" | "row" | "catalog";

export interface CarCardProps {
  car: CarCardVehicle;
  variant?: CarCardVariant;
  href?: string;
  isSaved?: boolean;
  isCompared?: boolean;
  onToggleSave?: (carId: string) => void;
  onToggleCompare?: (carId: string) => void;
  className?: string;
}

function buildTelemetryLine(car: CarCardVehicle): string {
  const parts: string[] = [];
  if (car.powerHp) parts.push(`${car.powerHp} HP`);
  if (car.transmission) parts.push(car.transmission);
  if (car.fuel) parts.push(car.fuel);
  if (car.seats) parts.push(`${car.seats} Seats`);
  if (parts.length === 0 && car.features) parts.push(car.features);
  if (car.location) parts.push(car.location);
  return parts.join(" · ");
}

function SpecChips({ car }: { car: CarCardVehicle }) {
  const chips: Array<{ icon: typeof Gauge; label: string }> = [];
  if (car.powerHp) chips.push({ icon: Gauge, label: `${car.powerHp} HP` });
  if (car.fuel) chips.push({ icon: Fuel, label: car.fuel });
  if (car.seats) chips.push({ icon: Users, label: `${car.seats} Seats` });
  if (car.location && chips.length < 3) {
    chips.push({ icon: MapPin, label: car.location });
  }
  if (chips.length === 0) return null;

  return (
    <div className="mt-3 flex flex-wrap gap-1.5">
      {chips.map((chip) => {
        const Icon = chip.icon;
        return (
          <span
            key={chip.label}
            className="inline-flex items-center gap-1 border border-hairline bg-inset px-2 py-1 font-mono text-[10px] uppercase tracking-[0.06em] text-silver"
          >
            <Icon className="h-3 w-3 text-ember-text" aria-hidden="true" />
            <span>{chip.label}</span>
          </span>
        );
      })}
    </div>
  );
}

function ActionIcons({
  car,
  isSaved,
  isCompared,
  onToggleSave,
  onToggleCompare,
}: Pick<
  CarCardProps,
  "car" | "isSaved" | "isCompared" | "onToggleSave" | "onToggleCompare"
>) {
  if (!onToggleSave && !onToggleCompare) return null;

  return (
    <div className="flex items-center gap-1.5">
      {onToggleCompare && (
        <button
          type="button"
          onClick={() => onToggleCompare(car._id)}
          aria-label={
            isCompared
              ? `Remove ${car.carModel} from comparison`
              : `Compare ${car.carModel}`
          }
          aria-pressed={Boolean(isCompared)}
          className={`flex h-8 w-8 items-center justify-center border backdrop-blur-sm transition-colors ${
            isCompared
              ? "border-ember bg-ember-subtle text-ember-text"
              : "border-hairline bg-inset/90 text-silver hover:border-border-strong hover:text-ink"
          }`}
        >
          <GitCompareArrows className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
      )}
      {onToggleSave && (
        <button
          type="button"
          onClick={() => onToggleSave(car._id)}
          aria-label={
            isSaved
              ? `Remove ${car.carModel} from saved cars`
              : `Save ${car.carModel}`
          }
          aria-pressed={Boolean(isSaved)}
          className={`flex h-8 w-8 items-center justify-center border backdrop-blur-sm transition-colors ${
            isSaved
              ? "border-ember bg-ember-subtle text-ember-text"
              : "border-hairline bg-inset/90 text-silver hover:border-border-strong hover:text-ink"
          }`}
        >
          <Heart
            className={`h-3.5 w-3.5 ${isSaved ? "fill-current" : ""}`}
            aria-hidden="true"
          />
        </button>
      )}
    </div>
  );
}

/**
 * Editorial vehicle card with flagship, hairline stacked row, and catalog variants.
 * Wrapped in SpotlightSurface for subtle pointer-following lighting across light & dark themes.
 */
export function CarCard({
  car,
  variant = "catalog",
  href,
  isSaved,
  isCompared,
  onToggleSave,
  onToggleCompare,
  className = "",
}: CarCardProps) {
  const imageSrc = normalizeCarImage(car.images?.[0]);
  const price = parsePrice(car.dailyRentalPrice);
  const isAvailable =
    String(car.availability || "").toLowerCase() !== "unavailable";
  const targetHref = href ?? `/carDetails/${car._id}`;
  const telemetry = buildTelemetryLine(car);

  if (variant === "flagship") {
    return (
      <SpotlightSurface
        size={460}
        className={`h-full border border-hairline bg-surface ${className}`}
      >
        <article className="flex h-full flex-col justify-between p-6 sm:p-8">
          <div className="group/img relative aspect-[16/9] w-full overflow-hidden border border-hairline bg-inset">
            <img
              src={imageSrc}
              alt={car.carModel}
              className="h-full w-full object-cover transition-transform duration-700 group-hover/img:scale-[1.03]"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-[#0D0E10]/70 to-transparent"
            />
            <div className="absolute left-3 top-3 flex flex-wrap items-center gap-2">
              <Badge variant={isAvailable ? "available" : "unavailable"} dot>
                {isAvailable ? "Available Now" : "Unavailable"}
              </Badge>
              {car.category && <Badge variant="neutral">{car.category}</Badge>}
            </div>
            <div className="absolute right-3 top-3">
              <ActionIcons
                car={car}
                isSaved={isSaved}
                isCompared={isCompared}
                onToggleSave={onToggleSave}
                onToggleCompare={onToggleCompare}
              />
            </div>
          </div>

          <div className="mt-6 flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
            <div>
              <div className="font-mono text-[10px] uppercase tracking-[0.14em] text-ember-text">
                Flagship Selection
              </div>
              <h3 className="mt-1.5 font-display text-3xl text-ink sm:text-5xl">
                {car.carModel}
              </h3>
              <SpecChips car={car} />
            </div>

            <div className="flex flex-col items-start gap-3 sm:items-end">
              <div className="sm:text-right">
                <div className="font-mono text-2xl font-medium tabular-nums text-ink sm:text-3xl">
                  {formatCurrency(price)}
                  <span className="text-xs font-normal text-silver">/day</span>
                </div>
                <div className="font-mono text-[10px] uppercase tracking-[0.1em] text-muted">
                  All-inclusive · No hidden fees
                </div>
              </div>
              <Link
                href={targetHref}
                className="cta-shimmer group inline-flex items-center gap-2 bg-ember px-5 py-2.5 font-mono text-[11px] font-medium uppercase tracking-[0.12em] text-white transition-colors hover:bg-ember-hover"
              >
                <span>Select Vehicle</span>
                <ArrowRight
                  className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5"
                  aria-hidden="true"
                />
              </Link>
            </div>
          </div>
        </article>
      </SpotlightSurface>
    );
  }

  if (variant === "row") {
    return (
      <SpotlightSurface
        size={300}
        className={`border-b border-hairline bg-surface ${className}`}
      >
        <article className="group/row grid grid-cols-1 items-center gap-4 p-5 sm:grid-cols-[144px_1fr_auto] sm:gap-5">
          <div className="aspect-[16/10] w-full overflow-hidden border border-hairline bg-inset sm:w-36">
            <img
              src={imageSrc}
              alt={car.carModel}
              className="h-full w-full object-cover transition-transform duration-500 group-hover/row:scale-[1.04]"
            />
          </div>

          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="font-display text-2xl text-ink">{car.carModel}</h3>
              {car.ratingAvg !== undefined && (
                <span className="inline-flex items-center gap-1 font-mono text-[11px] text-silver">
                  <Star
                    className="h-3 w-3 fill-current text-ember-text"
                    aria-hidden="true"
                  />
                  {car.ratingAvg.toFixed(2)}
                </span>
              )}
            </div>
            {telemetry && (
              <p className="mt-1 truncate font-mono text-[11px] text-silver">
                {telemetry}
              </p>
            )}
            <div className="mt-2.5 flex flex-wrap items-center gap-2">
              <Badge variant={isAvailable ? "available" : "unavailable"} dot>
                {isAvailable ? "Available" : "Unavailable"}
              </Badge>
              <ActionIcons
                car={car}
                isSaved={isSaved}
                isCompared={isCompared}
                onToggleSave={onToggleSave}
                onToggleCompare={onToggleCompare}
              />
            </div>
          </div>

          <div className="flex items-center justify-between gap-4 sm:flex-col sm:items-end">
            <div className="font-mono text-xl font-medium tabular-nums text-ink">
              {formatCurrency(price)}
              <span className="text-xs font-normal text-silver">/d</span>
            </div>
            <Link
              href={targetHref}
              className="inline-flex items-center gap-1 font-mono text-[11px] uppercase tracking-[0.1em] text-ember-text transition-colors hover:text-ink"
            >
              <span>Details</span>
              <ArrowRight
                className="h-3 w-3 transition-transform duration-200 group-hover/row:translate-x-0.5"
                aria-hidden="true"
              />
            </Link>
          </div>
        </article>
      </SpotlightSurface>
    );
  }

  return (
    <SpotlightSurface
      size={340}
      className={`border border-hairline bg-surface transition-colors hover:border-border-strong ${className}`}
    >
      <article className="flex h-full flex-col justify-between">
        <div>
          <div className="group/cat relative aspect-[16/10] w-full overflow-hidden border-b border-hairline bg-inset">
            <img
              src={imageSrc}
              alt={car.carModel}
              className="h-full w-full object-cover transition-transform duration-500 group-hover/cat:scale-[1.04]"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-[#0D0E10]/65 to-transparent"
            />
            <div className="absolute left-3 top-3">
              <Badge variant={isAvailable ? "available" : "unavailable"} dot>
                {isAvailable ? "Available" : "Unavailable"}
              </Badge>
            </div>
            <div className="absolute right-3 top-3">
              <ActionIcons
                car={car}
                isSaved={isSaved}
                isCompared={isCompared}
                onToggleSave={onToggleSave}
                onToggleCompare={onToggleCompare}
              />
            </div>
          </div>

          <div className="p-5">
            <div className="flex items-start justify-between gap-2">
              <div>
                {car.category && (
                  <div className="font-mono text-[10px] uppercase tracking-[0.14em] text-ember-text">
                    {car.category}
                  </div>
                )}
                <h3 className="mt-1 font-display text-2xl text-ink">
                  {car.carModel}
                </h3>
              </div>
              {car.ratingAvg !== undefined && (
                <span className="inline-flex items-center gap-1 border border-hairline bg-inset px-2 py-0.5 font-mono text-[11px] text-silver">
                  <Star
                    className="h-3 w-3 fill-current text-ember-text"
                    aria-hidden="true"
                  />
                  {car.ratingAvg.toFixed(1)}
                </span>
              )}
            </div>

            <SpecChips car={car} />
            {!car.powerHp && !car.fuel && !car.seats && telemetry && (
              <p className="mt-2 font-mono text-[11px] leading-relaxed text-silver">
                {telemetry}
              </p>
            )}
          </div>
        </div>

        <div className="flex items-center justify-between border-t border-hairline px-5 py-4">
          <div>
            <div className="font-mono text-lg font-medium tabular-nums text-ink">
              {formatCurrency(price)}
              <span className="text-xs font-normal text-silver">/day</span>
            </div>
            <div className="font-mono text-[10px] text-muted">
              Taxes &amp; cover included
            </div>
          </div>

          <Link
            href={targetHref}
            className="group/btn inline-flex items-center gap-1.5 border border-hairline bg-inset px-3.5 py-2 font-mono text-[11px] uppercase tracking-[0.1em] text-ink transition-colors hover:border-ember hover:bg-ember hover:text-white"
          >
            <span>Inspect</span>
            <ArrowRight
              className="h-3 w-3 transition-transform duration-200 group-hover/btn:translate-x-0.5"
              aria-hidden="true"
            />
          </Link>
        </div>
      </article>
    </SpotlightSurface>
  );
}
