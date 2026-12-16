"use client";

import {
  addMonths,
  areIntervalsOverlapping,
  differenceInCalendarDays,
  eachDayOfInterval,
  endOfMonth,
  format,
  getDay,
  isAfter,
  isBefore,
  isSameDay,
  isWithinInterval,
  startOfDay,
  startOfMonth,
  subMonths,
} from "date-fns";
import { ChevronLeft, ChevronRight, Clock } from "lucide-react";
import { useMemo, useState } from "react";
import { SelectField } from "./Input";

export interface DateInterval {
  start: Date;
  end: Date;
}

export interface DateRangeValue {
  pickupDate: Date | null;
  returnDate: Date | null;
  pickupTime?: string;
  returnTime?: string;
}

export interface DateRangePickerProps {
  value: DateRangeValue;
  onChange: (value: DateRangeValue) => void;
  bookedIntervals?: DateInterval[];
  maintenanceIntervals?: DateInterval[];
  minDate?: Date;
  showTimeSelect?: boolean;
  months?: 1 | 2;
  error?: string;
  className?: string;
}

const WEEKDAYS = ["MON", "TUE", "WED", "THU", "FRI", "SAT", "SUN"];

const TIME_OPTIONS = Array.from({ length: 15 }, (_, idx) => {
  const hour = String(idx + 8).padStart(2, "0");
  return { label: `${hour}:00`, value: `${hour}:00` };
});

function isDateInIntervals(date: Date, intervals: DateInterval[]): boolean {
  const day = startOfDay(date);
  return intervals.some((interval) =>
    isWithinInterval(day, {
      start: startOfDay(interval.start),
      end: startOfDay(interval.end),
    })
  );
}

/**
 * Architectural rental date-range picker with overlap prevention,
 * booked/maintenance visual states, and pickup/return time controls.
 */
export function DateRangePicker({
  value,
  onChange,
  bookedIntervals = [],
  maintenanceIntervals = [],
  minDate,
  showTimeSelect = true,
  months = 2,
  error,
  className = "",
}: DateRangePickerProps) {
  const today = useMemo(() => startOfDay(minDate ?? new Date()), [minDate]);
  const [viewMonth, setViewMonth] = useState<Date>(() =>
    startOfMonth(value.pickupDate ?? today)
  );
  const [rangeError, setRangeError] = useState<string | null>(null);

  const blockedIntervals = useMemo(
    () => [...bookedIntervals, ...maintenanceIntervals],
    [bookedIntervals, maintenanceIntervals]
  );

  const visibleMonths = useMemo(() => {
    const list = [viewMonth];
    if (months === 2) {
      list.push(addMonths(viewMonth, 1));
    }
    return list;
  }, [months, viewMonth]);

  const rentalDays = useMemo(() => {
    if (!value.pickupDate || !value.returnDate) return 0;
    const diff = differenceInCalendarDays(
      startOfDay(value.returnDate),
      startOfDay(value.pickupDate)
    );
    return Math.max(1, diff);
  }, [value.pickupDate, value.returnDate]);

  const handleDaySelect = (day: Date) => {
    const normalized = startOfDay(day);
    setRangeError(null);

    if (
      isBefore(normalized, today) ||
      isDateInIntervals(normalized, blockedIntervals)
    ) {
      return;
    }

    // Start new selection if nothing selected or a complete range already exists
    if (!value.pickupDate || (value.pickupDate && value.returnDate)) {
      onChange({
        ...value,
        pickupDate: normalized,
        returnDate: null,
      });
      return;
    }

    // Clicking before pickup restarts range at the clicked day
    if (isBefore(normalized, startOfDay(value.pickupDate))) {
      onChange({
        ...value,
        pickupDate: normalized,
        returnDate: null,
      });
      return;
    }

    // Same-day single-day rental or multi-day end selection
    const candidateStart = startOfDay(value.pickupDate);
    const candidateEnd = normalized;

    const overlapsBlocked = blockedIntervals.some((interval) =>
      areIntervalsOverlapping(
        { start: candidateStart, end: candidateEnd },
        { start: startOfDay(interval.start), end: startOfDay(interval.end) },
        { inclusive: true }
      )
    );

    if (overlapsBlocked) {
      setRangeError(
        "Selected range crosses booked or maintenance dates. Please pick continuous open dates."
      );
      return;
    }

    onChange({
      ...value,
      pickupDate: candidateStart,
      returnDate: candidateEnd,
    });
  };

  const displayError = error || rangeError;

  return (
    <div
      className={`border border-hairline bg-surface p-5 sm:p-6 ${className}`}
    >
      {/* Header & Legend */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-hairline pb-4">
        <div>
          <div className="font-mono text-[10px] uppercase tracking-[0.14em] text-ember-text">
            Availability Calendar
          </div>
          <div className="mt-1 flex items-center gap-3">
            <span className="font-display text-2xl text-ink">
              {value.pickupDate && value.returnDate
                ? `${format(value.pickupDate, "MMM d")} – ${format(
                    value.returnDate,
                    "MMM d, yyyy"
                  )}`
                : value.pickupDate
                  ? `${format(value.pickupDate, "MMM d, yyyy")} → Select return`
                  : "Select pickup & return dates"}
            </span>
            {rentalDays > 0 && (
              <span className="border border-hairline bg-inset px-2.5 py-1 font-mono text-[11px] tabular-nums text-ink">
                {rentalDays} {rentalDays === 1 ? "day" : "days"}
              </span>
            )}
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setViewMonth((m) => subMonths(m, 1))}
            aria-label="Previous month"
            className="flex h-9 w-9 items-center justify-center border border-hairline bg-inset text-silver transition-colors hover:border-border-strong hover:text-ink"
          >
            <ChevronLeft className="h-4 w-4" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={() => setViewMonth((m) => addMonths(m, 1))}
            aria-label="Next month"
            className="flex h-9 w-9 items-center justify-center border border-hairline bg-inset text-silver transition-colors hover:border-border-strong hover:text-ink"
          >
            <ChevronRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* Month Grids */}
      <div
        className={`mt-5 grid gap-6 ${
          months === 2 ? "grid-cols-1 lg:grid-cols-2" : "grid-cols-1"
        }`}
      >
        {visibleMonths.map((monthDate, monthIdx) => {
          const start = startOfMonth(monthDate);
          const end = endOfMonth(monthDate);
          const days = eachDayOfInterval({ start, end });
          // Shift Sunday=0 to Monday-first index (0..6)
          const leadingEmpty = (getDay(start) + 6) % 7;

          return (
            <div
              key={format(monthDate, "yyyy-MM")}
              className={monthIdx === 1 ? "hidden lg:block" : ""}
            >
              <div className="mb-3 flex items-center justify-between">
                <h3 className="font-mono text-xs uppercase tracking-[0.14em] text-ink">
                  {format(monthDate, "MMMM yyyy")}
                </h3>
              </div>

              <div
                className="grid grid-cols-7 border-l border-t border-hairline"
                role="group"
                aria-label={format(monthDate, "MMMM yyyy")}
              >
                {WEEKDAYS.map((wd) => (
                  <div
                    key={wd}
                    className="border-b border-r border-hairline bg-inset py-2 text-center font-mono text-[10px] tracking-[0.1em] text-muted"
                  >
                    {wd}
                  </div>
                ))}

                {Array.from({ length: leadingEmpty }).map((_, idx) => (
                  <div
                    key={`empty-${idx}`}
                    aria-hidden="true"
                    className="border-b border-r border-hairline bg-inset/40 py-2.5"
                  />
                ))}

                {days.map((day) => {
                  const isPast = isBefore(day, today);
                  const isBooked = isDateInIntervals(day, bookedIntervals);
                  const isMaint = isDateInIntervals(day, maintenanceIntervals);
                  const isDisabled = isPast || isBooked || isMaint;

                  const isStart = Boolean(
                    value.pickupDate && isSameDay(day, value.pickupDate)
                  );
                  const isEnd = Boolean(
                    value.returnDate && isSameDay(day, value.returnDate)
                  );
                  const isInRange = Boolean(
                    value.pickupDate &&
                      value.returnDate &&
                      isAfter(day, startOfDay(value.pickupDate)) &&
                      isBefore(day, startOfDay(value.returnDate))
                  );

                  let cellClasses =
                    "bg-surface text-ink hover:bg-surface-2 cursor-pointer";
                  if (isStart || isEnd) {
                    cellClasses = "bg-ember text-white font-medium";
                  } else if (isInRange) {
                    cellClasses = "bg-ember-subtle text-ink";
                  } else if (isMaint) {
                    cellClasses =
                      "bg-inset text-status-warning line-through cursor-not-allowed";
                  } else if (isBooked || isPast) {
                    cellClasses =
                      "bg-inset text-muted line-through cursor-not-allowed opacity-60";
                  }

                  return (
                    <button
                      key={day.toISOString()}
                      type="button"
                      disabled={isDisabled}
                      onClick={() => handleDaySelect(day)}
                      aria-label={format(day, "d MMMM yyyy, EEEE")}
                      aria-pressed={isStart || isEnd}
                      className={`border-b border-r border-hairline py-2.5 text-center font-mono text-xs tabular-nums transition-colors ${cellClasses}`}
                    >
                      {format(day, "d")}
                    </button>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>

      {/* Time Selectors */}
      {showTimeSelect && (
        <div className="mt-5 grid grid-cols-1 gap-4 border-t border-hairline pt-4 sm:grid-cols-2">
          <SelectField
            label="Pickup Time"
            value={value.pickupTime || "10:00"}
            options={TIME_OPTIONS}
            onChange={(e) =>
              onChange({ ...value, pickupTime: e.target.value })
            }
          />
          <SelectField
            label="Return Time"
            value={value.returnTime || "10:00"}
            options={TIME_OPTIONS}
            onChange={(e) =>
              onChange({ ...value, returnTime: e.target.value })
            }
          />
        </div>
      )}

      {/* Legend & Errors */}
      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-hairline pt-4">
        <div className="flex flex-wrap items-center gap-4 font-mono text-[10px] uppercase tracking-[0.1em] text-silver">
          <span className="inline-flex items-center gap-1.5">
            <span
              aria-hidden="true"
              className="h-2.5 w-2.5 border border-hairline bg-surface"
            />
            Available
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span aria-hidden="true" className="h-2.5 w-2.5 bg-ember" />
            Selected
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span
              aria-hidden="true"
              className="h-2.5 w-2.5 border border-hairline bg-inset opacity-60"
            />
            Booked
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span
              aria-hidden="true"
              className="h-2.5 w-2.5 bg-status-warning"
            />
            Maintenance
          </span>
        </div>

        <div className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.1em] text-muted">
          <Clock className="h-3 w-3" aria-hidden="true" />
          <span>24h Free Reschedule</span>
        </div>
      </div>

      {displayError && (
        <p role="alert" className="mt-3 text-xs text-status-danger">
          {displayError}
        </p>
      )}
    </div>
  );
}
