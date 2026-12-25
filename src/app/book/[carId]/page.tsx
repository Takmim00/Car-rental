"use client";

import axios, { AxiosError } from "axios";
import { addDays, format, parseISO, startOfDay } from "date-fns";
import {
  ArrowLeft,
  ArrowRight,
  Banknote,
  Check,
  CreditCard,
  Lock,
  ShieldCheck,
  Tag,
  UserCheck,
} from "lucide-react";
import Link from "next/link";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import { Suspense, useCallback, useEffect, useMemo, useState } from "react";
import StripeConciergeCheckout from "@/components/booking/StripeConciergeCheckout";
import {
  Badge,
  Button,
  CarCardSkeleton,
  DateRangePicker,
  ErrorState,
  Input,
  SelectField,
  TextareaField,
  carolaToast,
  type DateInterval,
  type DateRangeValue,
} from "@/components/ui";
import { formatCurrency, normalizeCarImage } from "@/lib/format";
import {
  ADDONS_CATALOG,
  CHAUFFEUR_DAILY_RATE_USD,
  HUB_LOCATIONS,
} from "@/lib/pricing-constants";
import { useAuth } from "@/providers/AuthProvider";
import type { BookingPricing, Car } from "@/types";

interface QuoteResponse {
  available: boolean;
  conflictReason: string | null;
  pricing: BookingPricing;
  couponValid: boolean;
  couponMessage: string | null;
}

const STEPS = [
  { num: 1, label: "Dates & Hubs" },
  { num: 2, label: "Mode & Add-ons" },
  { num: 3, label: "Driver Dossier" },
  { num: 4, label: "Payment" },
] as const;

function combineIso(date: Date, timeStr?: string): string {
  const [hh, mm] = (timeStr || "10:00").split(":").map(Number);
  const d = new Date(date);
  d.setHours(Number.isFinite(hh) ? hh : 10, Number.isFinite(mm) ? mm : 0, 0, 0);
  return d.toISOString();
}

function BookCarContent() {
  const params = useParams<{ carId: string }>();
  const searchParams = useSearchParams();
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();

  const carId = params?.carId;
  const [car, setCar] = useState<Car | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [step, setStep] = useState<1 | 2 | 3 | 4>(1);
  const [bookedIntervals, setBookedIntervals] = useState<DateInterval[]>([]);
  const [maintenanceIntervals, setMaintenanceIntervals] = useState<DateInterval[]>([]);

  const today = useMemo(() => startOfDay(new Date()), []);
  const initialPickup = useMemo(() => {
    const p = searchParams.get("pickup");
    if (p) {
      const parsed = parseISO(p);
      if (!Number.isNaN(parsed.getTime())) return startOfDay(parsed);
    }
    return addDays(today, 1);
  }, [searchParams, today]);

  const initialReturn = useMemo(() => {
    const r = searchParams.get("return");
    if (r) {
      const parsed = parseISO(r);
      if (!Number.isNaN(parsed.getTime())) return startOfDay(parsed);
    }
    return addDays(initialPickup, 3);
  }, [searchParams, initialPickup]);

  const [dateRange, setDateRange] = useState<DateRangeValue>({
    pickupDate: initialPickup,
    returnDate: initialReturn,
    pickupTime: searchParams.get("pickupTime") || "10:00",
    returnTime: searchParams.get("returnTime") || "10:00",
  });

  const [pickupLocation, setPickupLocation] = useState(HUB_LOCATIONS[0]);
  const [returnLocation, setReturnLocation] = useState(HUB_LOCATIONS[0]);
  const [withDriver, setWithDriver] = useState(
    searchParams.get("withDriver") === "1"
  );
  const [selectedAddons, setSelectedAddons] = useState<string[]>([]);
  const [couponInput, setCouponInput] = useState("");
  const [appliedCoupon, setAppliedCoupon] = useState<string | null>(null);

  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [flightNumber, setFlightNumber] = useState("");
  const [notes, setNotes] = useState("");

  const [paymentMethod, setPaymentMethod] = useState<"cash" | "stripe">("stripe");
  const [termsAccepted, setTermsAccepted] = useState(true);
  const [createdBooking, setCreatedBooking] = useState<{
    _id: string;
    bookingCode: string;
  } | null>(null);
  const [intentState, setIntentState] = useState<{
    clientSecret: string;
    paymentIntentId: string;
    amount: number;
  } | null>(null);

  const [quote, setQuote] = useState<QuoteResponse | null>(null);
  const [quoting, setQuoting] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (user?.displayName && !fullName) {
      setFullName(user.displayName);
    }
    if (user?.phone && !phone) {
      setPhone(user.phone);
    }
  }, [user, fullName, phone]);

  useEffect(() => {
    if (!carId) return;
    let active = true;
    const loadData = async () => {
      try {
        const [carRes, availRes] = await Promise.all([
          axios.get<Car>(`/api/cars/${carId}`),
          axios.get<{
            bookedIntervals: { start: string; end: string }[];
            maintenanceIntervals: { start: string; end: string }[];
          }>(`/api/cars/${carId}/availability`),
        ]);
        if (!active) return;
        setCar(carRes.data);
        if (carRes.data?.location) {
          const matched = HUB_LOCATIONS.find((loc) =>
            loc.toLowerCase().includes(String(carRes.data.location).toLowerCase())
          );
          if (matched) {
            setPickupLocation(matched);
            setReturnLocation(matched);
          }
        }
        setBookedIntervals(
          (availRes.data.bookedIntervals || []).map((i) => ({
            start: startOfDay(new Date(i.start)),
            end: startOfDay(new Date(i.end)),
          }))
        );
        setMaintenanceIntervals(
          (availRes.data.maintenanceIntervals || []).map((i) => ({
            start: startOfDay(new Date(i.start)),
            end: startOfDay(new Date(i.end)),
          }))
        );
      } catch {
        if (active) setError("Could not load selected vehicle.");
      } finally {
        if (active) setLoading(false);
      }
    };
    void loadData();
    return () => {
      active = false;
    };
  }, [carId]);

  const pickupAtIso = useMemo(
    () =>
      dateRange.pickupDate
        ? combineIso(dateRange.pickupDate, dateRange.pickupTime)
        : "",
    [dateRange.pickupDate, dateRange.pickupTime]
  );

  const returnAtIso = useMemo(
    () =>
      dateRange.returnDate
        ? combineIso(dateRange.returnDate, dateRange.returnTime)
        : "",
    [dateRange.returnDate, dateRange.returnTime]
  );

  const fetchServerQuote = useCallback(async () => {
    if (!carId || !pickupAtIso || !returnAtIso) return;
    setQuoting(true);
    try {
      const { data } = await axios.post<QuoteResponse>("/api/bookings/quote", {
        carId,
        pickupAt: pickupAtIso,
        returnAt: returnAtIso,
        withDriver,
        addons: selectedAddons,
        couponCode: appliedCoupon,
      });
      setQuote(data);
    } catch {
      // ignore transient error
    } finally {
      setQuoting(false);
    }
  }, [carId, pickupAtIso, returnAtIso, withDriver, selectedAddons, appliedCoupon]);

  useEffect(() => {
    void fetchServerQuote();
  }, [fetchServerQuote]);

  const toggleAddon = (id: string) => {
    setSelectedAddons((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleApplyCoupon = () => {
    const clean = couponInput.trim().toUpperCase();
    setAppliedCoupon(clean || null);
  };

  const returnLoginHref = useMemo(() => {
    const qs = new URLSearchParams();
    if (dateRange.pickupDate) {
      qs.set("pickup", format(dateRange.pickupDate, "yyyy-MM-dd"));
    }
    if (dateRange.returnDate) {
      qs.set("return", format(dateRange.returnDate, "yyyy-MM-dd"));
    }
    if (dateRange.pickupTime) qs.set("pickupTime", dateRange.pickupTime);
    if (dateRange.returnTime) qs.set("returnTime", dateRange.returnTime);
    if (withDriver) qs.set("withDriver", "1");
    return `/login?redirect=${encodeURIComponent(`/book/${carId}?${qs.toString()}`)}`;
  }, [carId, dateRange, withDriver]);

  const handleNextStep = () => {
    if (step === 1) {
      if (!dateRange.pickupDate || !dateRange.returnDate) {
        carolaToast.error("Select both pickup and return dates.");
        return;
      }
      if (quote && !quote.available) {
        carolaToast.error(quote.conflictReason || "Selected dates are unavailable.");
        return;
      }
      setStep(2);
      return;
    }
    if (step === 2) {
      setStep(3);
      return;
    }
    if (step === 3) {
      if (!user) {
        router.push(returnLoginHref);
        return;
      }
      if (fullName.trim().length < 2 || phone.trim().length < 6) {
        carolaToast.error("Please enter driver full name and contact phone.");
        return;
      }
      setStep(4);
    }
  };

  const handleFinalizeBooking = async () => {
    if (!car || !user?.email) {
      router.push(returnLoginHref);
      return;
    }
    if (!termsAccepted) {
      carolaToast.error("Please accept the rental terms before confirming.");
      return;
    }
    if (car.email && user.email.toLowerCase() === car.email.toLowerCase()) {
      carolaToast.error("You cannot reserve your own listed vehicle.");
      return;
    }

    setSubmitting(true);
    try {
      let activeBooking = createdBooking;
      if (!activeBooking) {
        const { data } = await axios.post<{
          booking: { _id: string; bookingCode: string };
        }>("/api/bookings", {
          carId: car._id,
          pickupAt: pickupAtIso,
          returnAt: returnAtIso,
          pickupLocation,
          returnLocation,
          withDriver,
          addons: selectedAddons,
          couponCode: appliedCoupon,
          paymentMethod,
          driverDetails: {
            fullName: fullName.trim(),
            phone: phone.trim(),
            flightNumber: flightNumber.trim() || undefined,
            notes: notes.trim() || undefined,
          },
        });
        activeBooking = data.booking;
        setCreatedBooking(activeBooking);
      }

      const bookingId = activeBooking._id;

      if (paymentMethod === "stripe") {
        try {
          const intentRes = await axios.post<{
            clientSecret: string;
            paymentIntentId: string;
            amount: number;
          }>("/api/payments/create-intent", { bookingId });

          if (intentRes.data?.clientSecret) {
            setIntentState({
              clientSecret: intentRes.data.clientSecret,
              paymentIntentId: intentRes.data.paymentIntentId,
              amount: intentRes.data.amount,
            });
            carolaToast.success(
              `Reservation ${activeBooking.bookingCode} locked — complete payment below`
            );
            return;
          }
        } catch (stripeErr) {
          const errAxios = stripeErr as AxiosError<{ code?: string }>;
          if (errAxios.response?.status === 503) {
            carolaToast.info("Stripe keys not configured — reservation saved", {
              description:
                "Complete settlement with Cash on Pickup or add Stripe keys.",
            });
            router.push(`/booking/${bookingId}/confirmation?stripeUnavailable=1`);
            return;
          }
          throw stripeErr;
        }
      }

      carolaToast.success(
        `Reservation ${activeBooking.bookingCode} confirmed`
      );
      router.push(`/booking/${bookingId}/confirmation`);
    } catch (err) {
      const axiosErr = err as AxiosError<{ message?: string }>;
      carolaToast.error(
        axiosErr.response?.data?.message || "Could not finalize reservation"
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (loading || authLoading) {
    return (
      <div className="mx-auto max-w-[1440px] border-x border-hairline px-4 py-12 sm:px-8">
        <div className="grid gap-8 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <CarCardSkeleton />
          </div>
          <div className="lg:col-span-5">
            <CarCardSkeleton />
          </div>
        </div>
      </div>
    );
  }

  if (error || !car) {
    return (
      <div className="mx-auto max-w-[1440px] border-x border-hairline px-4 py-16 sm:px-8">
        <ErrorState
          title="Vehicle unavailable"
          description={error || "The selected vehicle could not be found."}
          onRetry={() => router.push("/fleet")}
        />
      </div>
    );
  }

  const pricing = quote?.pricing;

  return (
    <div className="mx-auto max-w-[1440px] border-x border-hairline">
      {/* Top Breadcrumb + 4-Step Progress Bar */}
      <div className="border-b border-hairline bg-surface px-4 py-4 sm:px-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <Link
            href={`/fleet/${car._id}`}
            className="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.12em] text-silver hover:text-ink"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Back to {car.carModel}</span>
          </Link>

          <ol className="flex flex-wrap items-center gap-2">
            {STEPS.map((item) => {
              const active = step === item.num;
              const completed = step > item.num;
              return (
                <li key={item.num}>
                  <button
                    type="button"
                    disabled={item.num > step}
                    onClick={() => item.num < step && setStep(item.num)}
                    className={`inline-flex items-center gap-1.5 border px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.12em] transition-colors ${
                      active
                        ? "border-ember bg-ember text-white"
                        : completed
                          ? "border-hairline bg-canvas text-ink hover:border-border-strong"
                          : "border-hairline bg-inset text-muted"
                    }`}
                  >
                    {completed ? (
                      <Check className="h-3 w-3" aria-hidden="true" />
                    ) : (
                      <span>0{item.num}</span>
                    )}
                    <span>{item.label}</span>
                  </button>
                </li>
              );
            })}
          </ol>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12">
        {/* Left Main Wizard Column */}
        <div className="border-b border-hairline p-6 sm:p-10 lg:col-span-7 lg:border-b-0 lg:border-r">
          {step === 1 && (
            <div className="space-y-6">
              <div>
                <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-ember-text">
                  Step 01 · Itinerary &amp; Hubs
                </p>
                <h1 className="mt-2 font-display text-4xl text-ink sm:text-5xl">
                  Select Dates &amp; Locations
                </h1>
              </div>

              <DateRangePicker
                value={dateRange}
                onChange={setDateRange}
                bookedIntervals={bookedIntervals}
                maintenanceIntervals={maintenanceIntervals}
                months={1}
                error={
                  quote && !quote.available
                    ? quote.conflictReason || "Selected dates overlap existing schedule."
                    : undefined
                }
              />

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <SelectField
                  label="Pickup Hub"
                  value={pickupLocation}
                  onChange={(e) => setPickupLocation(e.target.value)}
                  options={HUB_LOCATIONS.map((h) => ({ label: h, value: h }))}
                />
                <SelectField
                  label="Return Hub"
                  value={returnLocation}
                  onChange={(e) => setReturnLocation(e.target.value)}
                  options={HUB_LOCATIONS.map((h) => ({ label: h, value: h }))}
                />
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-8">
              <div>
                <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-ember-text">
                  Step 02 · Concierge Configuration
                </p>
                <h1 className="mt-2 font-display text-4xl text-ink sm:text-5xl">
                  Mode, Add-ons &amp; Promo
                </h1>
              </div>

              {/* Driver Mode */}
              <div>
                <div className="font-mono text-[11px] uppercase tracking-[0.12em] text-silver">
                  Chauffeur Preference
                </div>
                <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <button
                    type="button"
                    onClick={() => setWithDriver(false)}
                    className={`border p-4 text-left transition-colors ${
                      !withDriver
                        ? "border-ember bg-surface"
                        : "border-hairline bg-canvas hover:border-border-strong"
                    }`}
                  >
                    <div className="font-mono text-xs uppercase tracking-[0.1em] text-ink">
                      Self-Drive
                    </div>
                    <p className="mt-1 text-xs text-silver">
                      Take the wheel yourself with full comprehensive coverage.
                    </p>
                  </button>
                  <button
                    type="button"
                    onClick={() => setWithDriver(true)}
                    className={`border p-4 text-left transition-colors ${
                      withDriver
                        ? "border-ember bg-surface"
                        : "border-hairline bg-canvas hover:border-border-strong"
                    }`}
                  >
                    <div className="flex items-center justify-between font-mono text-xs uppercase tracking-[0.1em] text-ink">
                      <span className="inline-flex items-center gap-1.5">
                        <UserCheck className="h-3.5 w-3.5 text-ember-text" aria-hidden="true" />
                        <span>Private Chauffeur</span>
                      </span>
                      <span>+${CHAUFFEUR_DAILY_RATE_USD}/day</span>
                    </div>
                    <p className="mt-1 text-xs text-silver">
                      Uniformed bilingual driver dedicated to your entire schedule.
                    </p>
                  </button>
                </div>
              </div>

              {/* Add-ons Catalog */}
              <div>
                <div className="font-mono text-[11px] uppercase tracking-[0.12em] text-silver">
                  Optional Atelier Add-ons
                </div>
                <div className="mt-3 divide-y divide-hairline border border-hairline bg-surface">
                  {ADDONS_CATALOG.map((addon) => {
                    const checked = selectedAddons.includes(addon.id);
                    return (
                      <label
                        key={addon.id}
                        className="flex cursor-pointer items-start justify-between gap-4 p-4 hover:bg-canvas/60"
                      >
                        <div className="flex items-start gap-3">
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={() => toggleAddon(addon.id)}
                            className="mt-1 h-4 w-4 accent-[#C8452D]"
                          />
                          <div>
                            <div className="text-sm font-medium text-ink">
                              {addon.name}
                            </div>
                            <p className="mt-0.5 text-xs text-silver">
                              {addon.description}
                            </p>
                          </div>
                        </div>
                        <span className="shrink-0 font-mono text-xs text-ink">
                          +{formatCurrency(addon.unitPrice)}
                          {addon.perDay ? "/day" : " flat"}
                        </span>
                      </label>
                    );
                  })}
                </div>
              </div>

              {/* Coupon */}
              <div>
                <div className="font-mono text-[11px] uppercase tracking-[0.12em] text-silver">
                  Promo / Privilege Code
                </div>
                <div className="mt-2 flex gap-2">
                  <Input
                    value={couponInput}
                    onChange={(e) => setCouponInput(e.target.value.toUpperCase())}
                    placeholder="Try ATELIER10, WEEKEND15, or CHAUFFEUR50"
                    aria-label="Promo code"
                  />
                  <Button
                    type="button"
                    variant="secondary"
                    onClick={handleApplyCoupon}
                  >
                    <Tag className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Apply</span>
                  </Button>
                </div>
                <div className="mt-2.5 flex flex-wrap items-center gap-2">
                  <span className="font-mono text-[10px] uppercase tracking-[0.1em] text-muted">
                    Quick apply:
                  </span>
                  {["NOCTURNE10", "WEEKEND15", "ATELIER10", "CHAUFFEUR20"].map(
                    (code) => (
                      <button
                        key={code}
                        type="button"
                        onClick={() => {
                          setCouponInput(code);
                          setAppliedCoupon(code);
                        }}
                        className={`border px-2 py-0.5 font-mono text-[10px] tracking-[0.08em] transition-colors ${
                          appliedCoupon === code
                            ? "border-ember bg-ember-subtle text-ember-text"
                            : "border-hairline bg-surface text-silver hover:border-border-strong hover:text-ink"
                        }`}
                      >
                        {code}
                      </button>
                    )
                  )}
                </div>
                {quote?.couponMessage && (
                  <p
                    className={`mt-2 font-mono text-xs ${
                      quote.couponValid ? "text-status-success" : "text-ember-text"
                    }`}
                  >
                    {quote.couponMessage}
                  </p>
                )}
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-6">
              <div>
                <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-ember-text">
                  Step 03 · Primary Driver Dossier
                </p>
                <h1 className="mt-2 font-display text-4xl text-ink sm:text-5xl">
                  Client &amp; Arrival Details
                </h1>
              </div>

              {!user ? (
                <div className="border border-ember/40 bg-surface p-6">
                  <div className="flex items-start gap-3">
                    <Lock className="mt-0.5 h-5 w-5 text-ember-text" aria-hidden="true" />
                    <div>
                      <h2 className="font-sans text-base font-medium text-ink">
                        Sign in to lock your reservation
                      </h2>
                      <p className="mt-1 text-xs leading-relaxed text-silver">
                        Your selected vehicle, dates, and pricing quote are preserved. Sign in or create a client account to issue your reservation code.
                      </p>
                      <div className="mt-4">
                        <Link
                          href={returnLoginHref}
                          className="inline-flex items-center gap-2 bg-ember px-5 py-2.5 font-mono text-xs font-medium uppercase tracking-[0.12em] text-white hover:bg-ember-hover"
                        >
                          <span>Sign In to Continue</span>
                          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                        </Link>
                      </div>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="space-y-4">
                  <div className="border border-hairline bg-surface px-4 py-3 font-mono text-xs text-silver">
                    Booking as <span className="text-ink">{user.email}</span>
                  </div>
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <Input
                      label="Full Legal Name"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="As shown on driving licence"
                      required
                    />
                    <Input
                      label="Mobile / WhatsApp Number"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="+880 1XXX-XXXXXX"
                      required
                    />
                  </div>
                  <Input
                    label="Flight Number (Optional for airport arrival)"
                    value={flightNumber}
                    onChange={(e) => setFlightNumber(e.target.value)}
                    placeholder="e.g. EK 582"
                  />
                  <TextareaField
                    label="Concierge Instructions (Optional)"
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    rows={3}
                    placeholder="Cabin temperature, luggage assistance, gate arrival preference..."
                  />
                </div>
              )}
            </div>
          )}

          {step === 4 && (
            <div className="space-y-6">
              <div>
                <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-ember-text">
                  Step 04 · Settlement Method
                </p>
                <h1 className="mt-2 font-display text-4xl text-ink sm:text-5xl">
                  Choose Payment Option
                </h1>
              </div>

              {intentState && createdBooking ? (
                <StripeConciergeCheckout
                  bookingId={createdBooking._id}
                  bookingCode={createdBooking.bookingCode}
                  carModel={car.carModel}
                  driverName={fullName.trim() || user?.displayName || user?.email || "Member"}
                  dateLabel={`${dateRange.pickupDate ? format(dateRange.pickupDate, "MMM d") : ""} → ${dateRange.returnDate ? format(dateRange.returnDate, "MMM d, yyyy") : ""} · ${pickupLocation}`}
                  amountUsd={intentState.amount}
                  clientSecret={intentState.clientSecret}
                  paymentIntentId={intentState.paymentIntentId}
                  onSuccess={(piId) => {
                    router.push(
                      `/booking/${createdBooking._id}/confirmation?payment_intent=${encodeURIComponent(piId)}`
                    );
                  }}
                />
              ) : (
                <>
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <button
                      type="button"
                      onClick={() => setPaymentMethod("cash")}
                      className={`border p-5 text-left transition-colors ${
                        paymentMethod === "cash"
                          ? "border-ember bg-surface"
                          : "border-hairline bg-canvas hover:border-border-strong"
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <Banknote className="h-5 w-5 text-ember-text" aria-hidden="true" />
                        <Badge variant="available">Instant Confirm</Badge>
                      </div>
                      <div className="mt-4 font-mono text-xs uppercase tracking-[0.12em] text-ink">
                        Cash / Card at Pickup Hub
                      </div>
                      <p className="mt-1.5 text-xs leading-relaxed text-silver">
                        Confirm dates immediately with zero online prepayment. Settle full balance upon vehicle inspection.
                      </p>
                    </button>

                    <button
                      type="button"
                      onClick={() => setPaymentMethod("stripe")}
                      className={`border p-5 text-left transition-colors ${
                        paymentMethod === "stripe"
                          ? "border-ember bg-surface"
                          : "border-hairline bg-canvas hover:border-border-strong"
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <CreditCard className="h-5 w-5 text-ember-text" aria-hidden="true" />
                        <Badge variant="ember">Custom Concierge</Badge>
                      </div>
                      <div className="mt-4 font-mono text-xs uppercase tracking-[0.12em] text-ink">
                        Pay Online via Stripe
                      </div>
                      <p className="mt-1.5 text-xs leading-relaxed text-silver">
                        Seamless in-app encrypted card checkout with your Carola Digital Concierge Pass.
                      </p>
                    </button>
                  </div>

                  <label className="flex cursor-pointer items-start gap-3 border border-hairline bg-surface p-4 text-xs leading-relaxed text-silver">
                    <input
                      type="checkbox"
                      checked={termsAccepted}
                      onChange={(e) => setTermsAccepted(e.target.checked)}
                      className="mt-0.5 h-4 w-4 accent-[var(--accent)]"
                    />
                    <span>
                      I agree to Carola&apos;s{" "}
                      <Link href="/terms" className="text-ink underline">
                        Rental Terms
                      </Link>{" "}
                      including free cancellation/reschedule up to 24 hours before pickup and server-verified pricing.
                    </span>
                  </label>
                </>
              )}
            </div>
          )}

          {/* Bottom Step Navigation */}
          <div className="mt-10 flex flex-wrap items-center justify-between gap-4 border-t border-hairline pt-6">
            {step > 1 ? (
              <Button
                type="button"
                variant="secondary"
                onClick={() => setStep((s) => (s > 1 ? ((s - 1) as 1 | 2 | 3) : 1))}
              >
                <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                <span>Previous Step</span>
              </Button>
            ) : (
              <span className="font-mono text-[11px] uppercase tracking-[0.12em] text-muted">
                Step {step} of 4
              </span>
            )}

            {step < 4 ? (
              <Button
                type="button"
                variant="primary"
                onClick={handleNextStep}
                disabled={step === 1 && quote?.available === false}
              >
                <span>
                  {step === 3 && !user ? "Sign In & Continue" : "Continue"}
                </span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Button>
            ) : !intentState ? (
              <Button
                type="button"
                variant="primary"
                onClick={handleFinalizeBooking}
                loading={submitting}
                disabled={!termsAccepted || submitting}
              >
                <span>
                  {paymentMethod === "stripe"
                    ? "Unlock Secure Card Payment"
                    : "Confirm Reservation"}
                </span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Button>
            ) : null}
          </div>
        </div>

        {/* Right Sticky Authoritative Server Ledger */}
        <aside className="bg-surface p-6 sm:p-10 lg:col-span-5">
          <div className="sticky top-24 border border-hairline bg-canvas p-6">
            <div className="flex items-center gap-4 border-b border-hairline pb-5">
              <div className="h-20 w-28 shrink-0 overflow-hidden bg-inset">
                <img
                  src={normalizeCarImage(car.images?.[0])}
                  alt={car.carModel}
                  className="h-full w-full object-cover"
                />
              </div>
              <div>
                <div className="font-mono text-[10px] uppercase tracking-[0.12em] text-silver">
                  {pickupLocation.split("—")[0].trim()}
                </div>
                <div className="mt-1 font-display text-2xl text-ink">
                  {car.carModel}
                </div>
                <div className="mt-1 font-mono text-xs text-muted">
                  {dateRange.pickupDate
                    ? format(dateRange.pickupDate, "MMM d")
                    : "—"}{" "}
                  →{" "}
                  {dateRange.returnDate
                    ? format(dateRange.returnDate, "MMM d, yyyy")
                    : "—"}
                </div>
              </div>
            </div>

            <div className="mt-4 flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.12em] text-muted">
              <span>Server-Verified Ledger</span>
              <span>{quoting ? "Recalculating..." : "Live Quote"}</span>
            </div>

            <div className="mt-3 divide-y divide-hairline text-sm">
              <div className="flex justify-between py-2.5 text-silver">
                <span>
                  Vehicle ({pricing?.days ?? 1}{" "}
                  {(pricing?.days ?? 1) === 1 ? "day" : "days"} ×{" "}
                  {formatCurrency(pricing?.dailyRate ?? 0)})
                </span>
                <span className="font-mono tabular-nums text-ink">
                  {formatCurrency(pricing?.baseAmount ?? 0, { decimals: 2 })}
                </span>
              </div>

              {(pricing?.driverAmount ?? 0) > 0 && (
                <div className="flex justify-between py-2.5 text-silver">
                  <span>Private Chauffeur</span>
                  <span className="font-mono tabular-nums text-ink">
                    {formatCurrency(pricing!.driverAmount, { decimals: 2 })}
                  </span>
                </div>
              )}

              {(pricing?.addons || []).map((addon) => (
                <div
                  key={addon.id}
                  className="flex justify-between py-2.5 text-silver"
                >
                  <span>{addon.name}</span>
                  <span className="font-mono tabular-nums text-ink">
                    {formatCurrency(addon.amount, { decimals: 2 })}
                  </span>
                </div>
              ))}

              {(pricing?.discountAmount ?? 0) > 0 && (
                <div className="flex justify-between py-2.5 text-emerald-400">
                  <span>Promo ({pricing?.discountCode})</span>
                  <span className="font-mono tabular-nums">
                    -{formatCurrency(pricing!.discountAmount, { decimals: 2 })}
                  </span>
                </div>
              )}

              <div className="flex justify-between py-2.5 text-silver">
                <span>Fleet Taxes &amp; Levies (8%)</span>
                <span className="font-mono tabular-nums text-ink">
                  {formatCurrency(pricing?.taxAmount ?? 0, { decimals: 2 })}
                </span>
              </div>
            </div>

            <div className="flex items-baseline justify-between border-t border-hairline py-4">
              <span className="font-mono text-xs uppercase tracking-[0.12em] text-silver">
                Total Price
              </span>
              <span className="font-mono text-3xl font-medium tabular-nums text-ink">
                {formatCurrency(pricing?.totalAmount ?? 0, { decimals: 2 })}
              </span>
            </div>

            <div className="flex items-start gap-2.5 border-l-2 border-ember pl-3 text-xs leading-relaxed text-silver">
              <ShieldCheck
                className="mt-0.5 h-4 w-4 shrink-0 text-ember-text"
                aria-hidden="true"
              />
              <span>
                Refundable handover deposit hold:{" "}
                <strong className="text-ink">
                  {formatCurrency(pricing?.depositAmount ?? 300)}
                </strong>
                . All final totals are calculated and verified on the server.
              </span>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}

export default function BookCarPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-[1440px] border-x border-hairline px-4 py-12 sm:px-8">
          <CarCardSkeleton />
        </div>
      }
    >
      <BookCarContent />
    </Suspense>
  );
}
