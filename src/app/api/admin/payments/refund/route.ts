import { ObjectId } from "mongodb";
import { NextRequest, NextResponse } from "next/server";
import { requireAuth } from "@/lib/auth";
import { getBookingsCollection, getPaymentsCollection } from "@/lib/mongodb";
import { createUserNotification } from "@/lib/notifications";
import { getStripeClient } from "@/lib/stripe";
import type { BookingStatusHistoryEntry } from "@/types";

export async function POST(request: NextRequest) {
  const { session, errorResponse } = await requireAuth(["admin"]);
  if (errorResponse) return errorResponse;

  try {
    const { bookingId, reason } = (await request.json()) as {
      bookingId?: string;
      reason?: string;
    };
    if (!bookingId || !ObjectId.isValid(bookingId)) {
      return NextResponse.json({ message: "Valid bookingId required" }, { status: 400 });
    }

    const [bookingsCol, paymentsCol] = await Promise.all([
      getBookingsCollection(),
      getPaymentsCollection(),
    ]);

    const [booking, payment] = await Promise.all([
      bookingsCol.findOne({ _id: new ObjectId(bookingId) }),
      paymentsCol.findOne({ bookingId }),
    ]);

    if (!booking) {
      return NextResponse.json({ message: "Booking not found" }, { status: 404 });
    }

    const stripe = getStripeClient();
    let paymentIntentId =
      payment?.stripePaymentIntentId || booking.stripePaymentIntentId || null;

    if (!paymentIntentId && stripe && (payment?.stripeSessionId || booking.stripeSessionId)) {
      const s = await stripe.checkout.sessions.retrieve(
        String(payment?.stripeSessionId || booking.stripeSessionId)
      );
      if (typeof s.payment_intent === "string") {
        paymentIntentId = s.payment_intent;
      }
    }

    if (booking.paymentMethod === "stripe" && paymentIntentId) {
      if (!stripe) {
        return NextResponse.json(
          { message: "STRIPE_SECRET_KEY required to issue live Stripe refund." },
          { status: 503 }
        );
      }
      await stripe.refunds.create({
        payment_intent: String(paymentIntentId),
      });
    }

    const nowIso = new Date().toISOString();
    const history: BookingStatusHistoryEntry[] = Array.isArray(
      booking.statusHistory
    )
      ? booking.statusHistory
      : [];

    await bookingsCol.updateOne(
      { _id: new ObjectId(bookingId) },
      {
        $set: {
          paymentStatus: "refunded",
          updatedAt: nowIso,
          statusHistory: [
            ...history,
            {
              status:
                (booking.timelineStatus as "cancelled") || "cancelled",
              at: nowIso,
              byEmail: session.email,
              note: reason || "Refund issued by admin.",
            },
          ],
        },
      }
    );

    if (payment) {
      await paymentsCol.updateOne(
        { _id: payment._id },
        {
          $set: {
            status: "refunded",
            refundedAt: nowIso,
            refundReason: reason || "Admin refund",
            updatedAt: nowIso,
          },
        }
      );
    }

    await createUserNotification({
      userEmail: String(booking.userEmail),
      title: `Refund Processed · ${booking.bookingCode || ""}`,
      message: `${booking.carModel} payment refunded.`,
      type: "payment",
      href: `/account/bookings/${bookingId}`,
    });

    return NextResponse.json({ refunded: true });
  } catch (error) {
    console.error("Admin refund POST error:", error);
    return NextResponse.json(
      { message: "Failed to process refund" },
      { status: 500 }
    );
  }
}
