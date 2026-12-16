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

  if (!ObjectId.isValid(bookingId) || !sessionId) {
    return NextResponse.json(
      { message: "bookingId and session_id are required" },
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
      return NextResponse.json({ message: "Booking not found" }, { status: 404 });
    }

    const isOwner =
      String(booking.userEmail || "").toLowerCase() === session.email.toLowerCase();
    const isAdmin = session.role === "admin";
    if (!isOwner && !isAdmin) {
      return NextResponse.json({ message: "Forbidden" }, { status: 403 });
    }

    const checkoutSession = await stripe.checkout.sessions.retrieve(sessionId);
    const metaBookingId =
      checkoutSession.metadata?.bookingId || checkoutSession.client_reference_id;
    if (metaBookingId !== bookingId) {
      return NextResponse.json(
        { message: "Session does not match booking" },
        { status: 400 }
      );
    }

    const paid = checkoutSession.payment_status === "paid";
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
            paymentStatus: "paid",
            status: "Confirmed",
            timelineStatus: nextTimeline,
            stripeSessionId: checkoutSession.id,
            stripePaymentIntentId:
              typeof checkoutSession.payment_intent === "string"
                ? checkoutSession.payment_intent
                : null,
            updatedAt: nowIso,
            statusHistory: [
              ...history,
              {
                status: nextTimeline as "confirmed",
                at: nowIso,
                byEmail: "stripe-verify",
                note: "Stripe checkout verified server-side.",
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
            stripeSessionId: checkoutSession.id,
            stripePaymentIntentId:
              typeof checkoutSession.payment_intent === "string"
                ? checkoutSession.payment_intent
                : null,
            updatedAt: nowIso,
          },
        },
        { upsert: true }
      );

      await createUserNotification({
        userEmail: String(booking.userEmail),
        title: `Payment Verified · ${booking.bookingCode || ""}`,
        message: `${booking.carModel} paid cleanly.`,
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
      { message: "Failed to verify checkout session" },
      { status: 500 }
    );
  }
}
