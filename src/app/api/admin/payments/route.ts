import { NextResponse } from "next/server";
import { requireAuth } from "@/lib/auth";
import { getBookingsCollection, getPaymentsCollection } from "@/lib/mongodb";
import { parsePrice } from "@/lib/format";

export async function GET() {
  const { errorResponse } = await requireAuth(["admin"]);
  if (errorResponse) return errorResponse;

  try {
    const [paymentsCol, bookingsCol] = await Promise.all([
      getPaymentsCollection(),
      getBookingsCollection(),
    ]);

    const [payments, bookings] = await Promise.all([
      paymentsCol.find({}).sort({ _id: -1 }).limit(150).toArray(),
      bookingsCol.find({}).sort({ _id: -1 }).limit(150).toArray(),
    ]);

    const mappedPayments = payments.map((p) => ({
      ...p,
      _id: String(p._id),
    }));

    // Merge booking settlements that were Cash on Pickup without a separate Stripe session doc
    const paymentBookingIds = new Set(payments.map((p) => String(p.bookingId)));
    const fallbackLedgers = bookings
      .filter((b) => !paymentBookingIds.has(String(b._id)))
      .map((b) => ({
        _id: `bk-${String(b._id)}`,
        bookingId: String(b._id),
        bookingCode: b.bookingCode || `CRL-${String(b._id).slice(-6).toUpperCase()}`,
        userEmail: String(b.userEmail || ""),
        method: b.paymentMethod || "cash",
        amount:
          typeof b.pricing?.totalAmount === "number"
            ? b.pricing.totalAmount
            : parsePrice(b.dailyRentalPrice),
        currency: "USD",
        status: b.paymentStatus || "unpaid",
        createdAt: String(b.createdAt || b.startDate || new Date().toISOString()),
        updatedAt: String(b.updatedAt || b.createdAt || new Date().toISOString()),
      }));

    return NextResponse.json({
      payments: [...mappedPayments, ...fallbackLedgers],
    });
  } catch (error) {
    console.error("Admin payments GET error:", error);
    return NextResponse.json(
      { message: "Failed to load payments ledger" },
      { status: 500 }
    );
  }
}
