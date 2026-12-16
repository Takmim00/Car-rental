"use client";

import axios, { AxiosError } from "axios";
import { differenceInCalendarDays, format, parseISO, startOfDay } from "date-fns";
import { ArrowLeft, ArrowRight } from "lucide-react";
import Link from "next/link";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useMemo, useState } from "react";
import PrivateRoute from "@/components/PrivateRoute";
import {
  Button,
  CarCardSkeleton,
  ErrorState,
  carolaToast,
} from "@/components/ui";
import { formatCurrency, normalizeCarImage, parsePrice } from "@/lib/format";
import { useAuth } from "@/providers/AuthProvider";
import type { Car } from "@/types";

function BookCarContent() {
  const params = useParams<{ carId: string }>();
  const searchParams = useSearchParams();
  const router = useRouter();
  const { user } = useAuth();

  const carId = params?.carId;
  const [car, setCar] = useState<Car | null>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const pickupParam = searchParams.get("pickup");
  const returnParam = searchParams.get("return");

  const startDate = useMemo(() => {
    if (pickupParam) {
      const parsed = parseISO(pickupParam);
      if (!Number.isNaN(parsed.getTime())) return parsed;
    }
    return startOfDay(new Date());
  }, [pickupParam]);

  const endDate = useMemo(() => {
    if (returnParam) {
      const parsed = parseISO(returnParam);
      if (!Number.isNaN(parsed.getTime())) return parsed;
    }
    return new Date(startDate.getTime() + 3 * 24 * 60 * 60 * 1000);
  }, [returnParam, startDate]);

  const days = Math.max(
    1,
    differenceInCalendarDays(startOfDay(endDate), startOfDay(startDate))
  );

  useEffect(() => {
    if (!carId) return;
    const loadCar = async () => {
      try {
        const { data } = await axios.get<Car>(`/api/cars/${carId}`);
        setCar(data);
      } catch {
        setError("Could not load selected vehicle.");
      } finally {
        setLoading(false);
      }
    };
    void loadCar();
  }, [carId]);

  const handleConfirmBooking = async () => {
    if (!car || !user?.email) return;
    if (car.email && user.email === car.email) {
      carolaToast.error("You cannot book your own listed vehicle.");
      return;
    }
    setSubmitting(true);
    try {
      const dailyRate = parsePrice(car.dailyRentalPrice);
      await axios.post("/api/addBooking", {
        carId: car._id,
        userEmail: user.email,
        carModel: car.carModel,
        dailyRentalPrice: dailyRate,
        bookingDate: format(new Date(), "dd-MM-yyyy"),
        startDate: startDate.toISOString(),
        endDate: endDate.toISOString(),
        image: car.images?.[0],
        status: "Pending",
      });
      carolaToast.success("Reservation recorded", {
        description: `${car.carModel} reserved for ${days} days.`,
      });
      router.push("/myBooking");
    } catch (err) {
      const axiosErr = err as AxiosError<string | { message?: string }>;
      const data = axiosErr.response?.data;
      const msg =
        typeof data === "string"
          ? data
          : data?.message || "Failed to confirm booking";
      carolaToast.error(msg);
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-12">
        <CarCardSkeleton />
      </div>
    );
  }

  if (error || !car) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-12">
        <ErrorState
          description={error || "Vehicle not found."}
          onRetry={() => router.push("/fleet")}
          retryLabel="Back to Fleet"
        />
      </div>
    );
  }

  const dailyRate = parsePrice(car.dailyRentalPrice);
  const total = days * dailyRate;

  return (
    <div className="mx-auto max-w-[1440px] border-x border-hairline">
      <div className="border-b border-hairline bg-surface px-4 py-4 sm:px-8">
        <Link
          href={`/fleet/${car._id}`}
          className="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.12em] text-silver hover:text-ink"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Back to Vehicle</span>
        </Link>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12">
        <div className="border-b border-hairline p-6 sm:p-10 lg:col-span-7 lg:border-b-0 lg:border-r">
          <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-ember-text">
            Reservation Review
          </p>
          <h1 className="mt-2 font-display text-4xl text-ink sm:text-5xl">
            Confirm Your Dates
          </h1>
          <p className="mt-3 text-sm text-silver">
            Signed in as <strong className="text-ink">{user?.email}</strong>.
            Review your schedule and itemized total below before finalizing.
          </p>

          <div className="mt-8 grid grid-cols-1 gap-4 border border-hairline bg-surface p-5 sm:grid-cols-2">
            <div>
              <div className="font-mono text-[10px] uppercase tracking-[0.12em] text-muted">
                Pickup
              </div>
              <div className="mt-1 font-mono text-sm text-ink">
                {format(startDate, "MMM d, yyyy")}
              </div>
            </div>
            <div>
              <div className="font-mono text-[10px] uppercase tracking-[0.12em] text-muted">
                Return
              </div>
              <div className="mt-1 font-mono text-sm text-ink">
                {format(endDate, "MMM d, yyyy")}
              </div>
            </div>
          </div>
        </div>

        <aside className="bg-surface p-6 sm:p-10 lg:col-span-5">
          <div className="flex items-center gap-4 border-b border-hairline pb-5">
            <img
              src={normalizeCarImage(car.images?.[0])}
              alt={car.carModel}
              className="h-16 w-24 border border-hairline object-cover"
            />
            <div>
              <div className="font-display text-2xl text-ink">
                {car.carModel}
              </div>
              <div className="font-mono text-xs text-silver">
                {car.location}
              </div>
            </div>
          </div>

          <div className="divide-y divide-hairline">
            <div className="flex justify-between py-3 text-sm text-silver">
              <span>
                {days} {days === 1 ? "day" : "days"} ×{" "}
                {formatCurrency(dailyRate)}
              </span>
              <span className="font-mono tabular-nums text-ink">
                {formatCurrency(total, { decimals: 2 })}
              </span>
            </div>
            <div className="flex justify-between py-3 text-sm text-silver">
              <span>Taxes &amp; comprehensive cover</span>
              <span className="font-mono text-ink">Included</span>
            </div>
          </div>

          <div className="flex items-baseline justify-between py-5">
            <span className="font-mono text-xs uppercase tracking-[0.12em] text-silver">
              Total Due
            </span>
            <span className="font-mono text-3xl font-medium tabular-nums text-ink">
              {formatCurrency(total, { decimals: 2 })}
            </span>
          </div>

          <Button
            fullWidth
            size="lg"
            loading={submitting}
            onClick={handleConfirmBooking}
            rightIcon={<ArrowRight className="h-4 w-4" />}
          >
            Confirm Reservation
          </Button>
        </aside>
      </div>
    </div>
  );
}

export default function BookCarPage() {
  return (
    <PrivateRoute>
      <Suspense fallback={<div className="p-8" />}>
        <BookCarContent />
      </Suspense>
    </PrivateRoute>
  );
}
