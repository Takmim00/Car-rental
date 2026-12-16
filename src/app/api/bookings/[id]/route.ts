import { ObjectId } from "mongodb";
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { requireAuth } from "@/lib/auth";
import { sendTransactionalEmail } from "@/lib/email";
import { getBookingsCollection, getCarsCollection } from "@/lib/mongodb";
import { createUserNotification } from "@/lib/notifications";
import {
  calculateServerBookingPrice,
  canCustomerModifyBooking,
  hasCarDateConflict,
} from "@/lib/pricing";
import type { Booking, BookingStatusHistoryEntry } from "@/types";

const patchSchema = z.discriminatedUnion("action", [
  z.object({
    action: z.literal("cancel"),
    reason: z.string().max(300).optional(),
  }),
  z.object({
    action: z.literal("reschedule"),
    pickupAt: z.string().min(1),
    returnAt: z.string().min(1),
  }),
]);

export async function GET(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { session, errorResponse } = await requireAuth();
  if (errorResponse) return errorResponse;

  try {
    const { id } = await context.params;
    if (!ObjectId.isValid(id)) {
      return NextResponse.json({ message: "Invalid booking id" }, { status: 400 });
    }

    const bookingsCol = await getBookingsCollection();
    const booking = await bookingsCol.findOne({ _id: new ObjectId(id) });
    if (!booking) {
      return NextResponse.json({ message: "Booking not found" }, { status: 404 });
    }

    const isOwner =
      String(booking.userEmail || "").toLowerCase() === session.email.toLowerCase();
    const isAdmin = session.role === "admin";
    const isAssignedDriver =
      Boolean(booking.driverUid) && booking.driverUid === session.uid;

    if (!isOwner && !isAdmin && !isAssignedDriver) {
      return NextResponse.json({ message: "Forbidden" }, { status: 403 });
    }

    const modificationPolicy = canCustomerModifyBooking(
      booking as unknown as Booking
    );

    return NextResponse.json({
      booking: {
        ...booking,
        _id: String(booking._id),
      },
      modificationPolicy,
    });
  } catch (error) {
    console.error("Booking GET error:", error);
    return NextResponse.json(
      { message: "Failed to load booking" },
      { status: 500 }
    );
  }
}

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { session, errorResponse } = await requireAuth();
  if (errorResponse) return errorResponse;

  try {
    const { id } = await context.params;
    if (!ObjectId.isValid(id)) {
      return NextResponse.json({ message: "Invalid booking id" }, { status: 400 });
    }

    const body = await request.json();
    const parsed = patchSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { message: "Invalid modification payload" },
        { status: 400 }
      );
    }

    const [bookingsCol, carsCol] = await Promise.all([
      getBookingsCollection(),
      getCarsCollection(),
    ]);

    const booking = await bookingsCol.findOne({ _id: new ObjectId(id) });
    if (!booking) {
      return NextResponse.json({ message: "Booking not found" }, { status: 404 });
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
          { message: policy.reason || "24-hour rule prevents self-service edits." },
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

    if (parsed.data.action === "cancel") {
      const nextHistory: BookingStatusHistoryEntry[] = [
        ...existingHistory,
        {
          status: "cancelled",
          at: nowIso,
          byEmail: session.email,
          note: parsed.data.reason || "Cancelled by client.",
        },
      ];

      await bookingsCol.updateOne(
        { _id: new ObjectId(id) },
        {
          $set: {
            status: "Canceled",
            timelineStatus: "cancelled",
            statusHistory: nextHistory,
            updatedAt: nowIso,
          },
        }
      );

      await createUserNotification({
        userEmail: String(booking.userEmail),
        title: `Booking ${booking.bookingCode || id.slice(-6)} Cancelled`,
        message: `${booking.carModel} reservation was cancelled.`,
        type: "booking",
        href: `/account/bookings/${id}`,
      });

      await sendTransactionalEmail({
        to: String(booking.userEmail),
        subject: `Carola Booking Cancelled — ${booking.bookingCode || booking.carModel}`,
        text: `Your reservation for ${booking.carModel} has been cancelled.`,
        html: `<p>Your Carola reservation for <strong>${booking.carModel}</strong> has been cancelled.</p>`,
      });

      const updated = await bookingsCol.findOne({ _id: new ObjectId(id) });
      return NextResponse.json({
        booking: updated ? { ...updated, _id: String(updated._id) } : null,
      });
    }

    // Reschedule flow
    const pickupMs = new Date(parsed.data.pickupAt).getTime();
    const returnMs = new Date(parsed.data.returnAt).getTime();
    if (!Number.isFinite(pickupMs) || !Number.isFinite(returnMs) || returnMs <= pickupMs) {
      return NextResponse.json(
        { message: "Return time must be after pickup time." },
        { status: 400 }
      );
    }

    const conflictResult = await hasCarDateConflict({
      carId: String(booking.carId),
      pickupMs,
      returnMs,
      excludeBookingId: id,
    });
    if (conflictResult.conflict) {
      return NextResponse.json(
        { message: conflictResult.reason || "New dates overlap another booking." },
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
      pickupAt: parsed.data.pickupAt,
      returnAt: parsed.data.returnAt,
      withDriver: Boolean(booking.withDriver),
      addonIds: Array.isArray(booking.addons) ? booking.addons : [],
      couponCode: booking.couponCode || undefined,
    });

    const nextHistory: BookingStatusHistoryEntry[] = [
      ...existingHistory,
      {
        status: (booking.timelineStatus || "confirmed") as BookingTimelineStatusFallback,
        at: nowIso,
        byEmail: session.email,
        note: `Rescheduled to ${parsed.data.pickupAt.slice(0, 10)} – ${parsed.data.returnAt.slice(0, 10)}.`,
      },
    ];

    await bookingsCol.updateOne(
      { _id: new ObjectId(id) },
      {
        $set: {
          startDate: parsed.data.pickupAt,
          endDate: parsed.data.returnAt,
          pickupAt: parsed.data.pickupAt,
          returnAt: parsed.data.returnAt,
          pricing,
          statusHistory: nextHistory,
          updatedAt: nowIso,
        },
      }
    );

    await createUserNotification({
      userEmail: String(booking.userEmail),
      title: `Booking ${booking.bookingCode || id.slice(-6)} Rescheduled`,
      message: `Updated dates saved for ${booking.carModel}.`,
      type: "booking",
      href: `/account/bookings/${id}`,
    });

    const updated = await bookingsCol.findOne({ _id: new ObjectId(id) });
    return NextResponse.json({
      booking: updated ? { ...updated, _id: String(updated._id) } : null,
    });
  } catch (error) {
    console.error("Booking PATCH error:", error);
    return NextResponse.json(
      { message: "Failed to modify booking" },
      { status: 500 }
    );
  }
}

type BookingTimelineStatusFallback =
  | "requested"
  | "confirmed"
  | "picked_up"
  | "on_trip"
  | "returned"
  | "completed"
  | "cancelled";
