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
  const rl = await checkRateLimit(`stripe-session:${session.email}:${ip}`, 12, 10 * 60 * 1000);
  if (!rl.allowed) {
    return NextResponse.json(
      { message: `Too many checkout requests. Retry in ${rl.retryAfterSec}s.` },
      { status: 429 }
    );
  }

  const stripe = getStripeClient();
  if (!stripe) {
    return NextResponse.json(
      {
        code: "STRIPE_NOT_CONFIGURED",
        message:
          "Add STRIPE_SECRET_KEY and NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY to .env.local to enable online Stripe Checkout.",
      },
      { status: 503 }
    );
  }

  try {
    const { bookingId } = (await request.json()) as { bookingId?: string };
    if (!bookingId || !ObjectId.isValid(bookingId)) {
      return NextResponse.json({ message: "Valid bookingId required" }, { status: 400 });
    }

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

    if (
      String(booking.timelineStatus || booking.status).toLowerCase() === "cancelled" ||
      String(booking.status).toLowerCase() === "canceled"
    ) {
      return NextResponse.json(
        { message: "Cannot start checkout for a cancelled booking." },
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
    const origin = request.nextUrl.origin;
    const bookingCode =
      String(booking.bookingCode || `CRL-${bookingId.slice(-6).toUpperCase()}`);

    const checkoutSession = await stripe.checkout.sessions.create({
      mode: "payment",
      customer_email: String(booking.userEmail),
      client_reference_id: bookingId,
      metadata: {
        bookingId,
        bookingCode,
      },
      line_items: [
        {
          price_data: {
            currency: "usd",
            unit_amount: amountCents,
            product_data: {
              name: `${String(booking.carModel)} · Reservation ${bookingCode}`,
              description: `${booking.pricing?.days || 1} day rental (${booking.pickupLocation || "Carola Hub"})`,
            },
          },
          quantity: 1,
        },
      ],
      success_url: `${origin}/booking/${bookingId}/confirmation?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${origin}/booking/${bookingId}/confirmation?payment=cancelled`,
    });

    const nowIso = new Date().toISOString();
    await bookingsCol.updateOne(
      { _id: new ObjectId(bookingId) },
      {
        $set: {
          paymentMethod: "stripe",
          paymentStatus: "pending",
          stripeSessionId: checkoutSession.id,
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
          stripeSessionId: checkoutSession.id,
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
      url: checkoutSession.url,
      sessionId: checkoutSession.id,
    });
  } catch (error) {
    console.error("Stripe create-session error:", error);
    return NextResponse.json(
      { message: "Failed to initialize Stripe checkout session" },
      { status: 500 }
    );
  }
}
