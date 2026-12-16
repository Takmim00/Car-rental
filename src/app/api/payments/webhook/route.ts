import { ObjectId } from "mongodb";
import { NextRequest, NextResponse } from "next/server";
import type Stripe from "stripe";
import { sendTransactionalEmail } from "@/lib/email";
import { formatCurrency } from "@/lib/format";
import { getBookingsCollection, getPaymentsCollection } from "@/lib/mongodb";
import { createUserNotification } from "@/lib/notifications";
import { getStripeClient } from "@/lib/stripe";
import type { BookingStatusHistoryEntry } from "@/types";

export async function POST(request: NextRequest) {
  const stripe = getStripeClient();
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET?.trim();
  if (!stripe || !webhookSecret) {
    return NextResponse.json(
      { message: "STRIPE_SECRET_KEY and STRIPE_WEBHOOK_SECRET are required." },
      { status: 503 }
    );
  }

  const signature = request.headers.get("stripe-signature");
  if (!signature) {
    return NextResponse.json(
      { message: "Missing stripe-signature header" },
      { status: 400 }
    );
  }

  let event: Stripe.Event;
  try {
    const rawBody = await request.text();
    event = stripe.webhooks.constructEvent(rawBody, signature, webhookSecret);
  } catch (err) {
    console.error("Stripe webhook verification failed:", err);
    return NextResponse.json(
      { message: "Invalid webhook signature" },
      { status: 400 }
    );
  }

  try {
    const [paymentsCol, bookingsCol] = await Promise.all([
      getPaymentsCollection(),
      getBookingsCollection(),
    ]);

    // Idempotency guard across retries
    const duplicate = await paymentsCol.findOne({ webhookEventIds: event.id });
    if (duplicate) {
      return NextResponse.json({ received: true, duplicate: true });
    }

    const nowIso = new Date().toISOString();

    if (event.type === "checkout.session.completed") {
      const session = event.data.object as Stripe.Checkout.Session;
      const bookingId =
        session.metadata?.bookingId || session.client_reference_id || "";
      if (bookingId && ObjectId.isValid(bookingId) && session.payment_status === "paid") {
        const booking = await bookingsCol.findOne({ _id: new ObjectId(bookingId) });
        if (booking) {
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
                stripeSessionId: session.id,
                stripePaymentIntentId:
                  typeof session.payment_intent === "string"
                    ? session.payment_intent
                    : null,
                updatedAt: nowIso,
                statusHistory: [
                  ...history,
                  {
                    status: nextTimeline as "confirmed",
                    at: nowIso,
                    byEmail: "stripe-webhook",
                    note: "Stripe payment verified.",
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
                stripeSessionId: session.id,
                stripePaymentIntentId:
                  typeof session.payment_intent === "string"
                    ? session.payment_intent
                    : null,
                updatedAt: nowIso,
              },
              $addToSet: { webhookEventIds: event.id },
            },
            { upsert: true }
          );

          const code = String(
            booking.bookingCode || bookingId.slice(-6).toUpperCase()
          );
          await createUserNotification({
            userEmail: String(booking.userEmail),
            title: `Payment Received · ${code}`,
            message: `${booking.carModel} confirmed cleanly.`,
            type: "payment",
            href: `/booking/${bookingId}/confirmation`,
          });

          await sendTransactionalEmail({
            to: String(booking.userEmail),
            subject: `Carola Receipt — ${code}`,
            text: `Your payment of ${formatCurrency(
              (session.amount_total || 0) / 100,
              { decimals: 2 }
            )} for ${booking.carModel} is verified.`,
            html: `<p>Your payment for reservation <strong>${code}</strong> (${booking.carModel}) has been verified.</p>`,
          });
        }
      }
    } else if (
      event.type === "checkout.session.expired" ||
      event.type === "payment_intent.payment_failed"
    ) {
      const obj = event.data.object as {
        id?: string;
        metadata?: { bookingId?: string };
      };
      const bookingId = obj.metadata?.bookingId;
      if (bookingId && ObjectId.isValid(bookingId)) {
        await bookingsCol.updateOne(
          { _id: new ObjectId(bookingId), paymentStatus: { $ne: "paid" } },
          { $set: { paymentStatus: "failed", updatedAt: nowIso } }
        );
        await paymentsCol.updateOne(
          { bookingId },
          {
            $set: { status: "failed", updatedAt: nowIso },
            $addToSet: { webhookEventIds: event.id },
          }
        );
      }
    } else if (event.type === "charge.refunded") {
      const charge = event.data.object as Stripe.Charge;
      const paymentIntentId =
        typeof charge.payment_intent === "string" ? charge.payment_intent : "";
      if (paymentIntentId) {
        const payment = await paymentsCol.findOne({
          stripePaymentIntentId: paymentIntentId,
        });
        if (payment) {
          await paymentsCol.updateOne(
            { _id: payment._id },
            {
              $set: {
                status: "refunded",
                refundedAt: nowIso,
                updatedAt: nowIso,
              },
              $addToSet: { webhookEventIds: event.id },
            }
          );
          if (ObjectId.isValid(String(payment.bookingId))) {
            await bookingsCol.updateOne(
              { _id: new ObjectId(String(payment.bookingId)) },
              { $set: { paymentStatus: "refunded", updatedAt: nowIso } }
            );
          }
          await createUserNotification({
            userEmail: String(payment.userEmail),
            title: `Refund Issued · ${payment.bookingCode || ""}`,
            message: "Your Stripe refund has been processed.",
            type: "payment",
            href: `/account/bookings/${String(payment.bookingId)}`,
          });
        }
      }
    }

    return NextResponse.json({ received: true });
  } catch (error) {
    console.error("Stripe webhook processing error:", error);
    return NextResponse.json(
      { message: "Webhook handler error" },
      { status: 500 }
    );
  }
}
