"use client";

import axios, { AxiosError } from "axios";
import { format } from "date-fns";
import {
  ArrowLeft,
  Calendar,
  CheckCircle2,
  Fuel,
  Hash,
  MapPin,
  Settings2,
  ShieldCheck,
  Sparkles,
  Users,
} from "lucide-react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";
import toast from "react-hot-toast";
import Spinner from "@/components/ui/Spinner";
import {
  cn,
  daysBetween,
  formatDate,
  formatPrice,
  isCarAvailable,
  normalizeImageUrl,
  parseFeatures,
} from "@/lib/utils";
import { useAuth } from "@/providers/AuthProvider";
import type { Car } from "@/types";

export default function CarDetailsPage() {
  const router = useRouter();
  const { user } = useAuth();
  const params = useParams<{ id: string }>();
  const id = params?.id;

  const [car, setCar] = useState<Car | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [activeImg, setActiveImg] = useState<number>(0);
  const [submitting, setSubmitting] = useState<boolean>(false);

  const [startDate, setStartDate] = useState<Date>(() => new Date());
  const [endDate, setEndDate] = useState<Date>(
    () => new Date(Date.now() + 2 * 24 * 60 * 60 * 1000)
  );

  useEffect(() => {
    if (!id) return;
    let active = true;
    axios
      .get<Car>(`/api/car/${id}`)
      .then(({ data }) => {
        if (active) setCar(data);
      })
      .catch((err) => console.error("Error fetching car details:", err))
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [id]);

  if (loading) {
    return <Spinner className="min-h-[70vh]" />;
  }

  if (!car) {
    return (
      <div className="container-lux flex min-h-[70vh] flex-col items-center justify-center pt-28 text-center">
        <span className="eyebrow">Unavailable</span>
        <h1 className="heading-md mt-4">Vehicle not found</h1>
        <p className="mt-3 text-sm text-mist">
          This listing may have been removed or is no longer in our garage.
        </p>
        <Link href="/availableCar" className="btn-gold mt-8">
          Back to fleet
        </Link>
      </div>
    );
  }

  const images =
    car.images && car.images.length > 0
      ? car.images.map((img) => normalizeImageUrl(img))
      : [normalizeImageUrl(null)];
  const available = isCarAvailable(car);
  const features = parseFeatures(car.features);
  const days = daysBetween(startDate, endDate);
  const dailyPrice = Number(car.dailyRentalPrice) || 0;
  const totalPrice = days * dailyPrice;
  const isOwner = Boolean(user?.email && car.email && user.email === car.email);

  const handleBooking = async () => {
    if (!user?.email) {
      toast.error("Please sign in to reserve this vehicle.");
      router.push(`/login?from=${encodeURIComponent(`/carDetails/${car._id}`)}`);
      return;
    }

    if (isOwner) {
      toast.error("You cannot reserve your own listed vehicle.");
      return;
    }

    if (!available) {
      toast.error("This vehicle is currently reserved.");
      return;
    }

    setSubmitting(true);
    try {
      const bookingDetails = {
        carId: car._id,
        userEmail: user.email,
        carModel: car.carModel,
        dailyRentalPrice: dailyPrice,
        bookingDate: format(new Date(), "dd-MM-yyyy"),
        startDate: startDate.toISOString(),
        endDate: endDate.toISOString(),
        totalDays: days,
        totalPrice,
        image: images[0],
        status: "Pending",
      };

      await axios.post("/api/addBooking", bookingDetails);
      toast.success("Reservation confirmed! Redirecting to My Bookings…");
      router.push("/myBooking");
    } catch (err) {
      const axiosErr = err as AxiosError<string | { message?: string }>;
      const data = axiosErr?.response?.data;
      const msg =
        typeof data === "string"
          ? data
          : data?.message || "Failed to reserve this vehicle";
      toast.error(msg);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="pb-24 pt-28">
      <div className="container-lux">
        <Link
          href="/availableCar"
          className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.25em] text-mist transition-colors hover:text-gold-300"
        >
          <ArrowLeft size={14} /> Back to fleet
        </Link>

        <div className="mt-8 grid gap-10 lg:grid-cols-12">
          {/* Left: Gallery & Specs */}
          <div className="lg:col-span-7">
            <div className="relative aspect-[16/10] overflow-hidden rounded-3xl border border-white/10 bg-ink-900">
              <img
                src={images[activeImg] || images[0]}
                alt={car.carModel}
                className="h-full w-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-ink-950/70 via-transparent to-transparent" />
              <div className="absolute left-5 top-5 flex flex-wrap gap-2">
                <span
                  className={cn(
                    "inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-[10px] font-semibold uppercase tracking-[0.2em] backdrop-blur-md",
                    available
                      ? "border border-emerald-400/30 bg-emerald-400/10 text-emerald-300"
                      : "border border-white/15 bg-black/50 text-mist"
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
                  <span className="rounded-full border border-white/15 bg-black/40 px-3.5 py-1.5 text-[10px] uppercase tracking-[0.2em] text-ivory backdrop-blur-md">
                    {car.carType}
                  </span>
                )}
              </div>
            </div>

            {images.length > 1 && (
              <div className="mt-4 flex gap-3 overflow-x-auto pb-2">
                {images.map((img, idx) => (
                  <button
                    key={`${img}-${idx}`}
                    type="button"
                    onClick={() => setActiveImg(idx)}
                    className={cn(
                      "relative h-20 w-28 shrink-0 overflow-hidden rounded-2xl border transition-all",
                      activeImg === idx
                        ? "border-gold-500 ring-2 ring-gold-500/30"
                        : "border-white/10 opacity-60 hover:opacity-100"
                    )}
                  >
                    <img
                      src={img}
                      alt={`${car.carModel} ${idx + 1}`}
                      className="h-full w-full object-cover"
                    />
                  </button>
                ))}
              </div>
            )}

            {/* Title & Description */}
            <div className="mt-10">
              <div className="flex flex-wrap items-center gap-3 text-xs uppercase tracking-[0.25em] text-gold-400">
                <span className="inline-flex items-center gap-1.5">
                  <MapPin size={13} /> {car.location}
                </span>
                <span className="h-1 w-1 rounded-full bg-gold-500/60" />
                <span>Added {formatDate(car.dateAdded)}</span>
              </div>

              <h1 className="heading-lg mt-4">{car.carModel}</h1>

              <p className="mt-6 text-base leading-relaxed text-mist">
                {car.description}
              </p>
            </div>

            {/* Key Specs */}
            <div className="mt-10 grid grid-cols-2 gap-4 sm:grid-cols-4">
              <div className="card-lux p-5">
                <Users size={18} className="text-gold-400" />
                <p className="mt-3 text-[11px] uppercase tracking-[0.2em] text-mist">
                  Seats
                </p>
                <p className="mt-1 font-display text-2xl">{car.seats || 4}</p>
              </div>
              <div className="card-lux p-5">
                <Settings2 size={18} className="text-gold-400" />
                <p className="mt-3 text-[11px] uppercase tracking-[0.2em] text-mist">
                  Gearbox
                </p>
                <p className="mt-1 font-display text-2xl">
                  {car.transmission || "Automatic"}
                </p>
              </div>
              <div className="card-lux p-5">
                <Fuel size={18} className="text-gold-400" />
                <p className="mt-3 text-[11px] uppercase tracking-[0.2em] text-mist">
                  Fuel
                </p>
                <p className="mt-1 font-display text-2xl">
                  {car.fuelType || "Premium"}
                </p>
              </div>
              <div className="card-lux p-5">
                <Hash size={18} className="text-gold-400" />
                <p className="mt-3 text-[11px] uppercase tracking-[0.2em] text-mist">
                  Reg No.
                </p>
                <p className="mt-1 truncate font-display text-xl">
                  {car.vehicleRegNumber || "Verified"}
                </p>
              </div>
            </div>

            {/* Features */}
            {features.length > 0 && (
              <div className="mt-10 border-t border-white/5 pt-10">
                <h2 className="font-display text-2xl">Included features</h2>
                <div className="mt-5 flex flex-wrap gap-2.5">
                  {features.map((feat) => (
                    <span
                      key={feat}
                      className="inline-flex items-center gap-2 rounded-full border border-gold-500/20 bg-gold-500/[0.06] px-4 py-2 text-xs text-ivory"
                    >
                      <Sparkles size={12} className="text-gold-400" />
                      {feat}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Concierge Guarantee */}
            <div className="card-lux mt-10 flex flex-col gap-4 p-6 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-start gap-4">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border border-gold-500/30 bg-gold-500/10 text-gold-300">
                  <ShieldCheck size={20} />
                </span>
                <div>
                  <h3 className="font-medium text-ivory">
                    Comprehensive coverage included
                  </h3>
                  <p className="mt-1 text-xs leading-relaxed text-mist">
                    Full insurance, 24/7 roadside concierge and complimentary
                    doorstep delivery on every Carola reservation.
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Right: Sticky Reservation Panel */}
          <div className="lg:col-span-5">
            <div className="glass sticky top-24 rounded-3xl p-7 sm:p-8">
              <div className="flex items-end justify-between border-b border-white/10 pb-6">
                <div>
                  <span className="text-[11px] uppercase tracking-[0.25em] text-mist">
                    Daily rate
                  </span>
                  <p className="mt-1 font-display text-5xl text-gold-gradient">
                    {formatPrice(dailyPrice)}
                    <span className="ml-1 font-sans text-sm text-mist">
                      / day
                    </span>
                  </p>
                </div>
                <span className="text-xs text-mist">
                  {car.bookingCount}{" "}
                  {car.bookingCount === 1 ? "booking" : "bookings"}
                </span>
              </div>

              {/* Date Pickers */}
              <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="label-lux flex items-center gap-1.5">
                    <Calendar size={12} className="text-gold-400" /> Pick-up
                  </label>
                  <DatePicker
                    selected={startDate}
                    minDate={new Date()}
                    onChange={(date: Date | null) => {
                      if (!date) return;
                      setStartDate(date);
                      if (date >= endDate) {
                        setEndDate(
                          new Date(date.getTime() + 24 * 60 * 60 * 1000)
                        );
                      }
                    }}
                    className="input-lux"
                    dateFormat="dd MMM yyyy"
                  />
                </div>
                <div>
                  <label className="label-lux flex items-center gap-1.5">
                    <Calendar size={12} className="text-gold-400" /> Return
                  </label>
                  <DatePicker
                    selected={endDate}
                    minDate={
                      new Date(startDate.getTime() + 24 * 60 * 60 * 1000)
                    }
                    onChange={(date: Date | null) => {
                      if (date) setEndDate(date);
                    }}
                    className="input-lux"
                    dateFormat="dd MMM yyyy"
                  />
                </div>
              </div>

              {/* Price breakdown */}
              <div className="mt-6 space-y-3 rounded-2xl border border-white/5 bg-white/[0.02] p-5 text-sm">
                <div className="flex justify-between text-mist">
                  <span>
                    {formatPrice(dailyPrice)} × {days}{" "}
                    {days === 1 ? "day" : "days"}
                  </span>
                  <span className="text-ivory">{formatPrice(totalPrice)}</span>
                </div>
                <div className="flex justify-between text-mist">
                  <span>Insurance &amp; concierge</span>
                  <span className="text-emerald-300">Included</span>
                </div>
                <div className="divider-gold my-2" />
                <div className="flex items-baseline justify-between">
                  <span className="font-medium text-ivory">Total</span>
                  <span className="font-display text-3xl text-gold-300">
                    {formatPrice(totalPrice)}
                  </span>
                </div>
              </div>

              {/* Reserve CTA */}
              <button
                type="button"
                onClick={handleBooking}
                disabled={submitting || !available || isOwner}
                className="btn-gold mt-6 w-full !py-4"
              >
                {submitting
                  ? "Confirming reservation…"
                  : isOwner
                    ? "This is your vehicle"
                    : !available
                      ? "Currently reserved"
                      : user
                        ? "Reserve this vehicle"
                        : "Sign in to reserve"}
              </button>

              <ul className="mt-5 space-y-2 text-xs text-mist">
                <li className="flex items-center gap-2">
                  <CheckCircle2 size={14} className="text-gold-400" />
                  Free cancellation before pick-up
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 size={14} className="text-gold-400" />
                  Flexible date modification anytime in My Bookings
                </li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
