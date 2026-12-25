import { ObjectId } from "mongodb";
import { NextRequest, NextResponse } from "next/server";
import { requireAuth } from "@/lib/auth";
import { parsePrice } from "@/lib/format";
import { getBookingsCollection, getPaymentsCollection } from "@/lib/mongodb";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";
import { getStripeClient } from "@/lib/stripe";

export async function POST(request: NextRequest) {
  const { session, errorResponse } = await requireAuth();
  if (errorResponse) return errorResponse;

  const ip = getClientIp(request.headers);
  const rl = await checkRateLimit(
    `stripe-intent:${session.email}:${ip}`,
    16,
    10 * 60 * 1000
  );
  if (!rl.allowed) {
    return NextResponse.json(
      { message: `Too many payment requests. Retry in ${rl.retryAfterSec}s.` },
      { status: 429 }
    );
  }

  const stripe = getStripeClient();
  if (!stripe) {
    return NextResponse.json(
      {
        code: "STRIPE_NOT_CONFIGURED",
        message:
          "Add STRIPE_SECRET_KEY and NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY to .env.local to enable online payments.",
      },
      { status: 503 }
    );
  }

  try {
    const { bookingId } = (await request.json()) as { bookingId?: string };
    if (!bookingId || !ObjectId.isValid(bookingId)) {
      return NextResponse.json(
        { message: "Valid bookingId required" },
        { status: 400 }
      );
    }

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

    const tStatus = String(
      booking.timelineStatus || booking.status || ""
    ).toLowerCase();
    if (tStatus === "cancelled" || tStatus === "canceled") {
      return NextResponse.json(
        { message: "Cannot process payment for a cancelled booking." },
        { status: 400 }
      );
    }

    if (booking.paymentStatus === "paid") {
      return NextResponse.json(
        { message: "This reservation has already been paid." },
        { status: 400 }
      );
    }

    const serverAmountUsd =
      typeof booking.pricing?.totalAmount === "number"
        ? booking.pricing.totalAmount
        : parsePrice(booking.dailyRentalPrice);

    const amountCents = Math.max(100, Math.round(serverAmountUsd * 100));
    const bookingCode = String(
      booking.bookingCode || `CRL-${bookingId.slice(-6).toUpperCase()}`
    );

    const paymentIntent = await stripe.paymentIntents.create({
      amount: amountCents,
      currency: "usd",
      automatic_payment_methods: { enabled: true },
      receipt_email: String(booking.userEmail),
      description: `${String(booking.carModel)} · Reservation ${bookingCode}`,
      metadata: {
        bookingId,
        bookingCode,
      },
    });

    const nowIso = new Date().toISOString();
    await bookingsCol.updateOne(
      { _id: new ObjectId(bookingId) },
      {
        $set: {
          paymentMethod: "stripe",
          paymentStatus: "pending",
          stripePaymentIntentId: paymentIntent.id,
          updatedAt: nowIso,
        },
      }
    );

    await paymentsCol.updateOne(
      { bookingId },
      {
        $set: {
          bookingId,
          bookingCode,
          userEmail: String(booking.userEmail),
          method: "stripe",
          amount: serverAmountUsd,
          currency: "USD",
          status: "pending",
          stripePaymentIntentId: paymentIntent.id,
          updatedAt: nowIso,
        },
        $setOnInsert: {
          createdAt: nowIso,
          webhookEventIds: [],
        },
      },
      { upsert: true }
    );

    return NextResponse.json({
      clientSecret: paymentIntent.client_secret,
      paymentIntentId: paymentIntent.id,
      amount: serverAmountUsd,
      currency: "USD",
    });
  } catch (error) {
    console.error("Stripe create-intent error:", error);
    return NextResponse.json(
      { message: "Failed to initialize secure Stripe payment intent" },
      { status: 500 }
    );
  }
}
