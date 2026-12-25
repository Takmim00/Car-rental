"use client";

import axios, { AxiosError } from "axios";
import { addDays, format, startOfDay } from "date-fns";
import {
  ArrowLeft,
  Calendar,
  Download,
  Star,
  Trash2,
} from "lucide-react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import PrivateRoute from "@/components/PrivateRoute";
import StripeConciergeCheckout from "@/components/booking/StripeConciergeCheckout";
import BookingTimeline from "@/components/tracking/BookingTimeline";
import LiveTripMap from "@/components/tracking/LiveTripMap";
import {
  Badge,
  Button,
  CarCardSkeleton,
  DateRangePicker,
  ErrorState,
  Input,
  Modal,
  TextareaField,
  carolaToast,
  type DateRangeValue,
} from "@/components/ui";
import { formatCurrency, normalizeCarImage, parsePrice } from "@/lib/format";
import { downloadBookingInvoicePdf } from "@/lib/invoice-pdf";
import type { Booking } from "@/types";

function BookingDetailContent() {
  const params = useParams<{ id: string }>();
  const bookingId = params?.id;

  const [booking, setBooking] = useState<Booking | null>(null);
  const [policy, setPolicy] = useState<{
    allowed: boolean;
    hoursUntilPickup: number;
    reason?: string;
  } | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [stripeModalOpen, setStripeModalOpen] = useState(false);
  const [stripeLoading, setStripeLoading] = useState(false);
  const [stripeIntent, setStripeIntent] = useState<{
    clientSecret: string;
    paymentIntentId: string;
    amount: number;
  } | null>(null);

  const [rescheduleOpen, setRescheduleOpen] = useState(false);
  const [newRange, setNewRange] = useState<DateRangeValue>({
    pickupDate: addDays(startOfDay(new Date()), 2),
    returnDate: addDays(startOfDay(new Date()), 5),
    pickupTime: "10:00",
    returnTime: "10:00",
  });
  const [mutating, setMutating] = useState(false);

  const [rating, setRating] = useState(5);
  const [reviewTitle, setReviewTitle] = useState("");
  const [reviewComment, setReviewComment] = useState("");
  const [submittingReview, setSubmittingReview] = useState(false);
  const [reviewSubmitted, setReviewSubmitted] = useState(false);

  const loadBooking = useCallback(async () => {
    if (!bookingId) return;
    setLoading(true);
    try {
      const { data } = await axios.get<{
        booking: Booking;
        modificationPolicy: {
          allowed: boolean;
          hoursUntilPickup: number;
          reason?: string;
        };
      }>(`/api/bookings/${bookingId}`);
      setBooking(data.booking);
      setPolicy(data.modificationPolicy);
      const startStr = data.booking.pickupAt || data.booking.startDate;
      const endStr = data.booking.returnAt || data.booking.endDate;
      if (startStr && endStr) {
        setNewRange({
          pickupDate: startOfDay(new Date(startStr)),
          returnDate: startOfDay(new Date(endStr)),
          pickupTime: "10:00",
          returnTime: "10:00",
        });
      }
      setError(null);
    } catch {
      setError("Could not retrieve booking dossier.");
    } finally {
      setLoading(false);
    }
  }, [bookingId]);

  useEffect(() => {
    void loadBooking();
  }, [loadBooking]);

  const handleCancel = async () => {
    if (!booking) return;
    setMutating(true);
    try {
      const { data } = await axios.patch<{ booking: Booking }>(
        `/api/bookings/${booking._id}`,
        { action: "cancel" }
      );
      setBooking(data.booking);
      carolaToast.success("Booking cancelled");
      await loadBooking();
    } catch (err) {
      const axiosErr = err as AxiosError<{ message?: string }>;
      carolaToast.error(
        axiosErr.response?.data?.message || "Cancellation failed"
      );
    } finally {
      setMutating(false);
    }
  };

  const handleReschedule = async () => {
    if (!booking || !newRange.pickupDate || !newRange.returnDate) return;
    setMutating(true);
    try {
      const pickupAt = new Date(newRange.pickupDate);
      pickupAt.setHours(10, 0, 0, 0);
      const returnAt = new Date(newRange.returnDate);
      returnAt.setHours(10, 0, 0, 0);

      const { data } = await axios.patch<{ booking: Booking }>(
        `/api/bookings/${booking._id}`,
        {
          action: "reschedule",
          pickupAt: pickupAt.toISOString(),
          returnAt: returnAt.toISOString(),
        }
      );
      setBooking(data.booking);
      setRescheduleOpen(false);
      carolaToast.success("Dates updated cleanly");
      await loadBooking();
    } catch (err) {
      const axiosErr = err as AxiosError<{ message?: string }>;
      carolaToast.error(
        axiosErr.response?.data?.message || "Could not reschedule"
      );
    } finally {
      setMutating(false);
    }
  };

  const handleRetryStripe = async () => {
    if (!booking) return;
    setStripeLoading(true);
    try {
      const { data } = await axios.post<{
        clientSecret: string;
        paymentIntentId: string;
        amount: number;
      }>("/api/payments/create-intent", { bookingId: booking._id });
      if (data.clientSecret) {
        setStripeIntent(data);
        setStripeModalOpen(true);
      }
    } catch (err) {
      const axiosErr = err as AxiosError<{ message?: string }>;
      carolaToast.error(
        axiosErr.response?.data?.message || "Stripe checkout unavailable"
      );
    } finally {
      setStripeLoading(false);
    }
  };

  const handleSubmitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!booking) return;
    setSubmittingReview(true);
    try {
      await axios.post("/api/reviews", {
        bookingId: booking._id,
        carId: booking.carId,
        rating,
        title: reviewTitle.trim(),
        comment: reviewComment.trim(),
      });
      setReviewSubmitted(true);
      carolaToast.success("Verified review published");
    } catch (err) {
      const axiosErr = err as AxiosError<{ message?: string }>;
      carolaToast.error(
        axiosErr.response?.data?.message || "Review submission failed"
      );
    } finally {
      setSubmittingReview(false);
    }
  };

  if (loading) {
    return (
      <div className="mx-auto max-w-[1200px] border-x border-hairline p-8">
        <CarCardSkeleton />
      </div>
    );
  }

  if (error || !booking) {
    return (
      <div className="mx-auto max-w-[1200px] border-x border-hairline p-8">
        <ErrorState
          title="Reservation unavailable"
          description={error || "Not found."}
          onRetry={() => void loadBooking()}
        />
      </div>
    );
  }

  const code =
    booking.bookingCode || `CRL-${booking._id.slice(-6).toUpperCase()}`;
  const timeline = String(booking.timelineStatus || "confirmed").toLowerCase();
  const canReview =
    (timeline === "returned" || timeline === "completed") && !reviewSubmitted;

  return (
    <div className="mx-auto max-w-[1200px] border-x border-hairline">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-hairline bg-surface px-4 py-4 sm:px-8">
        <Link
          href="/account"
          className="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.12em] text-silver hover:text-ink"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Back to Dashboard</span>
        </Link>

        <div className="flex flex-wrap gap-2">
          <Button
            type="button"
            variant="secondary"
            onClick={() => downloadBookingInvoicePdf(booking)}
          >
            <Download className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Download Invoice PDF</span>
          </Button>
          {booking.paymentMethod === "stripe" &&
            booking.paymentStatus !== "paid" &&
            booking.paymentStatus !== "refunded" &&
            timeline !== "cancelled" && (
              <Button
                type="button"
                variant="primary"
                loading={stripeLoading}
                onClick={() => void handleRetryStripe()}
              >
                Complete Stripe Payment
              </Button>
            )}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-8 p-4 sm:p-8 lg:grid-cols-12">
        <div className="space-y-6 lg:col-span-7">
          <div className="border border-hairline bg-surface p-6">
            <div className="flex items-center gap-4">
              <div className="h-20 w-32 shrink-0 overflow-hidden bg-inset">
                <img
                  src={normalizeCarImage(booking.image)}
                  alt={booking.carModel}
                  className="h-full w-full object-cover"
                />
              </div>
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-mono text-xs text-ember-text">
                    {code}
                  </span>
                  <Badge variant="available">{timeline.toUpperCase()}</Badge>
                  <Badge variant="neutral">
                    {String(booking.paymentStatus || "unpaid").toUpperCase()}
                  </Badge>
                </div>
                <h1 className="mt-2 font-display text-3xl text-ink sm:text-4xl">
                  {booking.carModel}
                </h1>
                <p className="mt-1 font-mono text-xs text-muted">
                  {booking.pickupAt || booking.startDate
                    ? format(
                        new Date(String(booking.pickupAt || booking.startDate)),
                        "MMM d, yyyy · HH:mm"
                      )
                    : "—"}{" "}
                  →{" "}
                  {booking.returnAt || booking.endDate
                    ? format(
                        new Date(String(booking.returnAt || booking.endDate)),
                        "MMM d, yyyy · HH:mm"
                      )
                    : "—"}
                </p>
              </div>
            </div>

            {/* Cancel / Reschedule Actions */}
            <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-hairline pt-5">
              <div className="text-xs text-silver">
                {policy?.allowed
                  ? "Eligible for self-service reschedule or free cancellation."
                  : policy?.reason || "Locked for edits."}
              </div>
              <div className="flex gap-2">
                <Button
                  type="button"
                  variant="secondary"
                  disabled={!policy?.allowed || mutating}
                  onClick={() => setRescheduleOpen(true)}
                >
                  <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Reschedule</span>
                </Button>
                <Button
                  type="button"
                  variant="danger"
                  disabled={!policy?.allowed || mutating}
                  onClick={() => void handleCancel()}
                >
                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Cancel</span>
                </Button>
              </div>
            </div>
          </div>

          <BookingTimeline
            timelineStatus={booking.timelineStatus}
            statusHistory={booking.statusHistory}
          />

          <LiveTripMap
            bookingId={booking._id}
            timelineStatus={booking.timelineStatus}
          />

          {/* Post-rental Review Section */}
          <div className="border border-hairline bg-surface p-6">
            <h2 className="font-display text-2xl text-ink">
              Post-Rental Field Review
            </h2>
            {canReview ? (
              <form onSubmit={handleSubmitReview} className="mt-4 space-y-4">
                <div>
                  <span className="block font-mono text-[11px] uppercase tracking-[0.12em] text-silver">
                    Rating
                  </span>
                  <div className="mt-2 flex gap-2">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        key={star}
                        type="button"
                        onClick={() => setRating(star)}
                        className={`border p-2 ${
                          star <= rating
                            ? "border-ember text-ember-text"
                            : "border-hairline text-muted"
                        }`}
                      >
                        <Star
                          className={`h-4 w-4 ${
                            star <= rating ? "fill-current" : ""
                          }`}
                        />
                      </button>
                    ))}
                  </div>
                </div>
                <Input
                  label="Review Headline"
                  value={reviewTitle}
                  onChange={(e) => setReviewTitle(e.target.value)}
                  placeholder="Immaculate cabin and punctual handover"
                  required
                />
                <TextareaField
                  label="Experience Details"
                  value={reviewComment}
                  onChange={(e) => setReviewComment(e.target.value)}
                  rows={3}
                  required
                />
                <Button
                  type="submit"
                  variant="primary"
                  loading={submittingReview}
                >
                  Publish Verified Review
                </Button>
              </form>
            ) : reviewSubmitted ? (
              <p className="mt-2 text-xs text-emerald-400">
                Thank you — your verified review is live on the vehicle dossier.
              </p>
            ) : (
              <p className="mt-2 text-xs text-muted">
                Verified reviews unlock automatically once the trip reaches{" "}
                <strong>returned</strong> or <strong>completed</strong> status.
              </p>
            )}
          </div>
        </div>

        {/* Right Price Summary */}
        <aside className="lg:col-span-5">
          <div className="border border-hairline bg-surface p-6">
            <div className="font-mono text-[11px] uppercase tracking-[0.14em] text-silver">
              Ledger Summary
            </div>
            <div className="mt-4 divide-y divide-hairline text-sm">
              <div className="flex justify-between py-2.5 text-silver">
                <span>Daily Rate</span>
                <span className="font-mono text-ink">
                  {formatCurrency(
                    booking.pricing?.dailyRate ??
                      parsePrice(booking.dailyRentalPrice)
                  )}
                </span>
              </div>
              {booking.pricing && (
                <>
                  <div className="flex justify-between py-2.5 text-silver">
                    <span>Duration</span>
                    <span className="font-mono text-ink">
                      {booking.pricing.days} days
                    </span>
                  </div>
                  <div className="flex justify-between py-2.5 text-silver">
                    <span>Tax (8%)</span>
                    <span className="font-mono text-ink">
                      {formatCurrency(booking.pricing.taxAmount, {
                        decimals: 2,
                      })}
                    </span>
                  </div>
                  <div className="flex justify-between py-3 font-medium text-ink">
                    <span>Total</span>
                    <span className="font-mono text-xl">
                      {formatCurrency(booking.pricing.totalAmount, {
                        decimals: 2,
                      })}
                    </span>
                  </div>
                </>
              )}
            </div>
          </div>
        </aside>
      </div>

      <Modal
        open={rescheduleOpen}
        onClose={() => setRescheduleOpen(false)}
        title="Reschedule Reservation Dates"
      >
        <div className="space-y-4">
          <DateRangePicker
            value={newRange}
            onChange={setNewRange}
            months={1}
            showTimeSelect={false}
          />
          <div className="flex justify-end gap-2 pt-2">
            <Button
              type="button"
              variant="secondary"
              onClick={() => setRescheduleOpen(false)}
            >
              Cancel
            </Button>
            <Button
              type="button"
              variant="primary"
              loading={mutating}
              onClick={() => void handleReschedule()}
            >
              Confirm New Dates
            </Button>
          </div>
        </div>
      </Modal>

      <Modal
        open={stripeModalOpen}
        onClose={() => setStripeModalOpen(false)}
        title="Carola Secure Payment Concierge"
      >
        {stripeIntent && (
          <StripeConciergeCheckout
            bookingId={booking._id}
            bookingCode={code}
            carModel={booking.carModel}
            driverName={booking.driverDetails?.fullName || booking.userEmail}
            dateLabel={`${booking.pickupLocation || "Dhaka Hub"} · ${timeline.toUpperCase()}`}
            amountUsd={stripeIntent.amount}
            clientSecret={stripeIntent.clientSecret}
            paymentIntentId={stripeIntent.paymentIntentId}
            onSuccess={() => {
              setStripeModalOpen(false);
              void loadBooking();
            }}
          />
        )}
      </Modal>
    </div>
  );
}

export default function AccountBookingDetailPage() {
  return (
    <PrivateRoute>
      <BookingDetailContent />
    </PrivateRoute>
  );
}
