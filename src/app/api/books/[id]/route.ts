import { ObjectId } from "mongodb";
import { NextRequest, NextResponse } from "next/server";
import { requireAuth, verifyAuthToken } from "@/lib/auth";
import { getBookingsCollection } from "@/lib/mongodb";
import { canCustomerModifyBooking } from "@/lib/pricing";
import type { Booking, BookingStatusHistoryEntry } from "@/types";

interface RouteContext {
  params: Promise<{ id: string }>;
}

// GET /api/books/[email] - returns all bookings for the authenticated user's email
export async function GET(_request: NextRequest, context: RouteContext) {
  try {
    const { id } = await context.params;
    const email = decodeURIComponent(id);

    const decoded = await verifyAuthToken();
    if (
      !decoded ||
      (decoded.email.toLowerCase() !== email.toLowerCase() &&
        decoded.role !== "admin")
    ) {
      return NextResponse.json(
        { message: "unauthorized access" },
        { status: 401 }
      );
    }

    const bookingCollections = await getBookingsCollection();
    const escapedEmail = email.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const result = await bookingCollections
      .find({ userEmail: { $regex: new RegExp(`^${escapedEmail}$`, "i") } })
      .sort({ _id: -1 })
      .toArray();

    return NextResponse.json(result);
  } catch (error) {
    console.error("Error fetching bookings:", error);
    return NextResponse.json(
      { message: "Failed to fetch bookings" },
      { status: 500 }
    );
  }
}

// PATCH /api/books/[id] - cancels a booking by ID (authenticated owner or admin + 24h rule)
export async function PATCH(_request: NextRequest, context: RouteContext) {
  const { session, errorResponse } = await requireAuth();
  if (errorResponse) return errorResponse;

  try {
    const { id } = await context.params;
    if (!ObjectId.isValid(id)) {
      return NextResponse.json(
        { message: "Invalid booking ID" },
        { status: 400 }
      );
    }

    const bookingCollections = await getBookingsCollection();
    const booking = await bookingCollections.findOne({ _id: new ObjectId(id) });
    if (!booking) {
      return NextResponse.json(
        { message: "Booking not found" },
        { status: 404 }
      );
    }

    const isOwner =
      String(booking.userEmail || "").toLowerCase() === session.email.toLowerCase();
    const isAdmin = session.role === "admin";
    if (!isOwner && !isAdmin) {
      return NextResponse.json({ message: "Forbidden" }, { status: 403 });
    }

    if (!isAdmin) {
      const policy = canCustomerModifyBooking(booking as unknown as Booking);
      if (!policy.allowed) {
        return NextResponse.json(
          { message: policy.reason || "Cannot cancel within 24 hours of pickup." },
          { status: 400 }
        );
      }
    }

    const nowIso = new Date().toISOString();
    const existingHistory: BookingStatusHistoryEntry[] = Array.isArray(
      booking.statusHistory
    )
      ? booking.statusHistory
      : [];

    const result = await bookingCollections.updateOne(
      { _id: new ObjectId(id) },
      {
        $set: {
          status: "Canceled",
          timelineStatus: "cancelled",
          updatedAt: nowIso,
          statusHistory: [
            ...existingHistory,
            {
              status: "cancelled",
              at: nowIso,
              byEmail: session.email,
              note: "Cancelled via bookings manager.",
            },
          ],
        },
      }
    );

    return NextResponse.json(result);
  } catch (error) {
    console.error("Error canceling booking:", error);
    return NextResponse.json(
      { message: "Failed to cancel booking" },
      { status: 500 }
    );
  }
}
