import { ObjectId } from "mongodb";
import { NextRequest, NextResponse } from "next/server";
import { requireAuth } from "@/lib/auth";
import { getBookingsCollection, getCarsCollection } from "@/lib/mongodb";
import {
  calculateServerBookingPrice,
  canCustomerModifyBooking,
  hasCarDateConflict,
} from "@/lib/pricing";
import type { Booking, BookingStatusHistoryEntry } from "@/types";

interface RouteContext {
  params: Promise<{ id: string }>;
}

export async function PATCH(request: NextRequest, context: RouteContext) {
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

    const { startDate, endDate } = (await request.json()) as {
      startDate?: string;
      endDate?: string;
    };

    if (!startDate || !endDate) {
      return NextResponse.json(
        { message: "startDate and endDate are required" },
        { status: 400 }
      );
    }

    const pickupMs = new Date(startDate).getTime();
    const returnMs = new Date(endDate).getTime();
    if (!Number.isFinite(pickupMs) || !Number.isFinite(returnMs) || returnMs <= pickupMs) {
      return NextResponse.json(
        { message: "Return date must be after pickup date" },
        { status: 400 }
      );
    }

    const [bookingCollections, carsCol] = await Promise.all([
      getBookingsCollection(),
      getCarsCollection(),
    ]);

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
          { message: policy.reason || "24h notice required to reschedule." },
          { status: 400 }
        );
      }
    }

    const conflictResult = await hasCarDateConflict({
      carId: String(booking.carId),
      pickupMs,
      returnMs,
      excludeBookingId: id,
    });
    if (conflictResult.conflict) {
      return NextResponse.json(
        { message: conflictResult.reason || "Dates overlap another reservation." },
        { status: 409 }
      );
    }

    const car = ObjectId.isValid(String(booking.carId))
      ? await carsCol.findOne({ _id: new ObjectId(String(booking.carId)) })
      : null;

    const { pricing } = await calculateServerBookingPrice({
      car: {
        dailyRentalPrice:
          (car?.dailyRentalPrice as number | string) ??
          (booking.dailyRentalPrice as number | string),
        deposit: typeof car?.deposit === "number" ? car.deposit : undefined,
      },
      pickupAt: startDate,
      returnAt: endDate,
      withDriver: Boolean(booking.withDriver),
      addonIds: Array.isArray(booking.addons) ? booking.addons : [],
      couponCode: booking.couponCode || undefined,
    });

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
          startDate,
          endDate,
          pickupAt: startDate,
          returnAt: endDate,
          pricing,
          status: "Confirmed",
          timelineStatus:
            booking.timelineStatus === "requested"
              ? "confirmed"
              : booking.timelineStatus || "confirmed",
          updatedAt: nowIso,
          statusHistory: [
            ...existingHistory,
            {
              status: "confirmed",
              at: nowIso,
              byEmail: session.email,
              note: "Rescheduled rental dates.",
            },
          ],
        },
      }
    );

    return NextResponse.json(result);
  } catch (error) {
    console.error("Error updating booking dates:", error);
    return NextResponse.json(
      { message: "Failed to update booking dates" },
      { status: 500 }
    );
  }
}
