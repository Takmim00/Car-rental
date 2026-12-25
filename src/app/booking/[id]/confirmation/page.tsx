"use client";

import axios from "axios";
import { format } from "date-fns";
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Download,
  RefreshCw,
} from "lucide-react";
import Link from "next/link";
import { useParams, useSearchParams } from "next/navigation";
import { Suspense, useCallback, useEffect, useState } from "react";
import PrivateRoute from "@/components/PrivateRoute";
import { Badge, Button, CarCardSkeleton, ErrorState } from "@/components/ui";
import { formatCurrency } from "@/lib/format";
import { downloadBookingInvoicePdf } from "@/lib/invoice-pdf";
import type { Booking } from "@/types";

function ConfirmationContent() {
  const params = useParams<{ id: string }>();
  const searchParams = useSearchParams();
  const bookingId = params?.id;
  const sessionId = searchParams.get("session_id");
  const paymentIntentParam = searchParams.get("payment_intent");
  const paymentParam = searchParams.get("payment");
  const stripeUnavailable = searchParams.get("stripeUnavailable") === "1";

  const [booking, setBooking] = useState<Booking | null>(null);
  const [loading, setLoading] = useState(true);
  const [verifying, setVerifying] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadAndVerify = useCallback(async () => {
    if (!bookingId) return;
    try {
      if (sessionId || paymentIntentParam) {
        setVerifying(true);
        await axios.get(`/api/payments/verify`, {
          params: paymentIntentParam
            ? { bookingId, payment_intent: paymentIntentParam }
            : { bookingId, session_id: sessionId },
        });
      }
      const { data } = await axios.get<{ booking: Booking }>(
        `/api/bookings/${bookingId}`
      );
      setBooking(data.booking);
      setError(null);
    } catch {
      setError("Could not load reservation receipt.");
    } finally {
      setLoading(false);
      setVerifying(false);
    }
  }, [bookingId, sessionId, paymentIntentParam]);

  useEffect(() => {
    void loadAndVerify();
  }, [loadAndVerify]);

  if (loading || verifying) {
    return (
      <div className="mx-auto max-w-[960px] px-4 py-16">
        <CarCardSkeleton />
      </div>
    );
  }

  if (error || !booking) {
    return (
      <div className="mx-auto max-w-[960px] px-4 py-16">
        <ErrorState
          title="Receipt unavailable"
          description={error || "Reservation could not be retrieved."}
          onRetry={() => void loadAndVerify()}
        />
      </div>
    );
  }

  const code =
    booking.bookingCode || `CRL-${booking._id.slice(-6).toUpperCase()}`;
  const isPaid = booking.paymentStatus === "paid";
  const isRefunded = booking.paymentStatus === "refunded";
  const isCancelledPayment = paymentParam === "cancelled";

  return (
    <div className="mx-auto max-w-[1040px] border-x border-hairline px-4 py-12 sm:px-10">
      <div className="border border-hairline bg-surface p-6 sm:p-10">
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-hairline pb-6">
          <div>
            <div className="flex flex-wrap items-center gap-2.5">
              <CheckCircle2
                className="h-5 w-5 text-status-success"
                aria-hidden="true"
              />
              <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-silver">
                Reservation Dossier · {code}
              </span>
            </div>
            <h1 className="mt-3 font-display text-4xl text-ink sm:text-5xl">
              {booking.carModel}
            </h1>
            <p className="mt-2 text-sm text-silver">
              Client: {booking.driverDetails?.fullName || booking.userEmail}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Badge
              variant={
                booking.timelineStatus === "cancelled"
                  ? "unavailable"
                  : "available"
              }
              dot
            >
              {String(booking.timelineStatus || booking.status).toUpperCase()}
            </Badge>
            <Badge
              variant={
                isPaid
                  ? "available"
                  : isRefunded
                    ? "maintenance"
                    : booking.paymentStatus === "failed"
                      ? "unavailable"
                      : "neutral"
              }
            >
              Payment: {String(booking.paymentStatus || "unpaid").toUpperCase()}
            </Badge>
          </div>
        </div>

        {(stripeUnavailable || isCancelledPayment) && (
          <div className="mt-6 flex items-start gap-3 border border-status-warning/40 bg-canvas p-4 text-xs text-silver">
            <AlertTriangle
              className="mt-0.5 h-4 w-4 shrink-0 text-status-warning"
              aria-hidden="true"
            />
            <div>
              {stripeUnavailable ? (
                <>
                  <strong className="text-ink">
                    Stripe Checkout is awaiting API keys in{" "}
                    <code>.env.local</code>
                  </strong>{" "}
                  (<code>STRIPE_SECRET_KEY</code>,{" "}
                  <code>NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY</code>). Your
                  reservation <strong>{code}</strong> is safely recorded and
                  can be settled at the pickup hub or via Stripe once configured.
                </>
              ) : (
                <>
                  <strong className="text-ink">
                    Stripe checkout was cancelled before payment completed.
                  </strong>{" "}
                  Your reservation remains held in pending state; you can retry
                  payment from your booking dashboard or pay at pickup.
                </>
              )}
            </div>
          </div>
        )}

        <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2">
          <div className="border border-hairline bg-canvas p-5">
            <div className="font-mono text-[10px] uppercase tracking-[0.12em] text-muted">
              Schedule &amp; Hubs
            </div>
            <dl className="mt-3 space-y-2.5 text-sm">
              <div className="flex justify-between gap-4">
                <dt className="text-silver">Pickup</dt>
                <dd className="text-right font-mono text-xs text-ink">
                  {booking.pickupAt || booking.startDate
                    ? format(
                        new Date(String(booking.pickupAt || booking.startDate)),
                        "MMM d, yyyy · HH:mm"
                      )
                    : "Scheduled"}
                </dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-silver">Return</dt>
                <dd className="text-right font-mono text-xs text-ink">
                  {booking.returnAt || booking.endDate
                    ? format(
                        new Date(String(booking.returnAt || booking.endDate)),
                        "MMM d, yyyy · HH:mm"
                      )
                    : "Scheduled"}
                </dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-silver">Pickup Hub</dt>
                <dd className="text-right text-xs text-ink">
                  {booking.pickupLocation || "Dhaka Flagship"}
                </dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-silver">Driving Mode</dt>
                <dd className="text-right text-xs text-ink">
                  {booking.withDriver ? "Private Chauffeur" : "Self-Drive"}
                </dd>
              </div>
            </dl>
          </div>

          <div className="border border-hairline bg-canvas p-5">
            <div className="font-mono text-[10px] uppercase tracking-[0.12em] text-muted">
              Server Receipt Summary
            </div>
            <div className="mt-3 space-y-2 text-sm">
              {booking.pricing ? (
                <>
                  <div className="flex justify-between text-silver">
                    <span>Base Rental ({booking.pricing.days}d)</span>
                    <span className="font-mono text-ink">
                      {formatCurrency(booking.pricing.baseAmount, {
                        decimals: 2,
                      })}
                    </span>
                  </div>
                  {booking.pricing.driverAmount > 0 && (
                    <div className="flex justify-between text-silver">
                      <span>Chauffeur</span>
                      <span className="font-mono text-ink">
                        {formatCurrency(booking.pricing.driverAmount, {
                          decimals: 2,
                        })}
                      </span>
                    </div>
                  )}
                  {booking.pricing.addonsAmount > 0 && (
                    <div className="flex justify-between text-silver">
                      <span>Add-ons</span>
                      <span className="font-mono text-ink">
                        {formatCurrency(booking.pricing.addonsAmount, {
                          decimals: 2,
                        })}
                      </span>
                    </div>
                  )}
                  {booking.pricing.discountAmount > 0 && (
                    <div className="flex justify-between text-status-success">
                      <span>Promo ({booking.pricing.discountCode})</span>
                      <span className="font-mono">
                        -
                        {formatCurrency(booking.pricing.discountAmount, {
                          decimals: 2,
                        })}
                      </span>
                    </div>
                  )}
                  <div className="flex justify-between text-silver">
                    <span>Tax (8%)</span>
                    <span className="font-mono text-ink">
                      {formatCurrency(booking.pricing.taxAmount, {
                        decimals: 2,
                      })}
                    </span>
                  </div>
                  <div className="flex justify-between border-t border-hairline pt-3 font-medium text-ink">
                    <span>Total</span>
                    <span className="font-mono text-lg">
                      {formatCurrency(booking.pricing.totalAmount, {
                        decimals: 2,
                      })}
                    </span>
                  </div>
                </>
              ) : (
                <div className="flex justify-between text-ink">
                  <span>Daily Rate</span>
                  <span className="font-mono">
                    {formatCurrency(Number(booking.dailyRentalPrice || 0))}
                  </span>
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-hairline pt-6">
          <div className="flex flex-wrap gap-3">
            <Button
              type="button"
              variant="secondary"
              onClick={() => downloadBookingInvoicePdf(booking)}
            >
              <Download className="h-4 w-4" aria-hidden="true" />
              <span>Download PDF Invoice</span>
            </Button>

            {booking.paymentMethod === "stripe" && !isPaid && !isRefunded && (
              <Button
                type="button"
                variant="secondary"
                onClick={() => void loadAndVerify()}
              >
                <RefreshCw className="h-4 w-4" aria-hidden="true" />
                <span>Verify Payment Status</span>
              </Button>
            )}
          </div>

          <Link
            href={`/account/bookings/${booking._id}`}
            className="inline-flex items-center gap-2 bg-ember px-5 py-3 font-mono text-xs font-medium uppercase tracking-[0.12em] text-white hover:bg-ember-hover"
          >
            <span>Open Booking &amp; Live Tracking</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </div>
  );
}

export default function BookingConfirmationPage() {
  return (
    <PrivateRoute>
      <Suspense
        fallback={
          <div className="mx-auto max-w-[960px] px-4 py-16">
            <CarCardSkeleton />
          </div>
        }
      >
        <ConfirmationContent />
      </Suspense>
    </PrivateRoute>
  );
}
