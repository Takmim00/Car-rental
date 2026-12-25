import { ObjectId } from "mongodb";
import { NextRequest, NextResponse } from "next/server";
import { requireAuth } from "@/lib/auth";
import { getBookingsCollection, getPaymentsCollection } from "@/lib/mongodb";
import { createUserNotification } from "@/lib/notifications";
import { getStripeClient } from "@/lib/stripe";
import type { BookingStatusHistoryEntry } from "@/types";

export async function GET(request: NextRequest) {
  const { session, errorResponse } = await requireAuth();
  if (errorResponse) return errorResponse;

  const bookingId = request.nextUrl.searchParams.get("bookingId") || "";
  const sessionId = request.nextUrl.searchParams.get("session_id") || "";
  const paymentIntentParam =
    request.nextUrl.searchParams.get("payment_intent") || "";

  if (!ObjectId.isValid(bookingId) || (!sessionId && !paymentIntentParam)) {
    return NextResponse.json(
      { message: "bookingId and session_id or payment_intent are required" },
      { status: 400 }
    );
  }

  const stripe = getStripeClient();
  if (!stripe) {
    return NextResponse.json(
      { message: "Stripe is not configured on the server" },
      { status: 503 }
    );
  }

  try {
    const [bookingsCol, paymentsCol] = await Promise.all([
      getBookingsCollection(),
      getPaymentsCollection(),
    ]);

    const booking = await bookingsCol.findOne({ _id: new ObjectId(bookingId) });
    if (!booking) {
      return NextResponse.json(
        { message: "Booking not found" },
        { status: 404 }
      );
    }

    const isOwner =
      String(booking.userEmail || "").toLowerCase() ===
      session.email.toLowerCase();
    const isAdmin = session.role === "admin";
    if (!isOwner && !isAdmin) {
      return NextResponse.json({ message: "Forbidden" }, { status: 403 });
    }

    let paid = false;
    let verifiedSessionId: string | null = booking.stripeSessionId || null;
    let verifiedIntentId: string | null = booking.stripePaymentIntentId || null;

    if (paymentIntentParam) {
      const pi = await stripe.paymentIntents.retrieve(paymentIntentParam);
      if (pi.metadata?.bookingId !== bookingId) {
        return NextResponse.json(
          { message: "Payment intent does not match booking" },
          { status: 400 }
        );
      }
      paid = pi.status === "succeeded";
      verifiedIntentId = pi.id;
    } else {
      const checkoutSession = await stripe.checkout.sessions.retrieve(sessionId);
      const metaBookingId =
        checkoutSession.metadata?.bookingId ||
        checkoutSession.client_reference_id;
      if (metaBookingId !== bookingId) {
        return NextResponse.json(
          { message: "Session does not match booking" },
          { status: 400 }
        );
      }
      paid = checkoutSession.payment_status === "paid";
      verifiedSessionId = checkoutSession.id;
      verifiedIntentId =
        typeof checkoutSession.payment_intent === "string"
          ? checkoutSession.payment_intent
          : verifiedIntentId;
    }

    const nowIso = new Date().toISOString();

    if (paid && booking.paymentStatus !== "paid") {
      const history: BookingStatusHistoryEntry[] = Array.isArray(
        booking.statusHistory
      )
        ? booking.statusHistory
        : [];
      const nextTimeline =
        booking.timelineStatus === "requested" || !booking.timelineStatus
          ? "confirmed"
          : booking.timelineStatus;

      await bookingsCol.updateOne(
        { _id: new ObjectId(bookingId) },
        {
          $set: {
            paymentMethod: "stripe",
            paymentStatus: "paid",
            status: "Confirmed",
            timelineStatus: nextTimeline,
            stripeSessionId: verifiedSessionId,
            stripePaymentIntentId: verifiedIntentId,
            updatedAt: nowIso,
            statusHistory: [
              ...history,
              {
                status: nextTimeline as "confirmed",
                at: nowIso,
                byEmail: "stripe-verify",
                note: "Stripe payment verified server-side.",
              },
            ],
          },
        }
      );

      await paymentsCol.updateOne(
        { bookingId },
        {
          $set: {
            status: "paid",
            stripeSessionId: verifiedSessionId,
            stripePaymentIntentId: verifiedIntentId,
            updatedAt: nowIso,
          },
        },
        { upsert: true }
      );

      await createUserNotification({
        userEmail: String(booking.userEmail),
        title: `Payment Verified · ${booking.bookingCode || ""}`,
        message: `${booking.carModel} confirmed and paid.`,
        type: "payment",
        href: `/booking/${bookingId}/confirmation`,
      });
    }

    return NextResponse.json({
      verified: paid,
      paymentStatus: paid ? "paid" : booking.paymentStatus || "pending",
    });
  } catch (error) {
    console.error("Stripe verify GET error:", error);
    return NextResponse.json(
      { message: "Failed to verify Stripe payment" },
      { status: 500 }
    );
  }
}
