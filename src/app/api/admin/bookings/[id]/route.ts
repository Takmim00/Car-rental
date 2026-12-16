import { ObjectId } from "mongodb";
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { requireAuth } from "@/lib/auth";
import { sendTransactionalEmail } from "@/lib/email";
import { getBookingsCollection } from "@/lib/mongodb";
import { createUserNotification } from "@/lib/notifications";
import type { BookingStatusHistoryEntry } from "@/types";

const updateSchema = z.object({
  timelineStatus: z
    .enum([
      "requested",
      "confirmed",
      "picked_up",
      "on_trip",
      "returned",
      "completed",
      "cancelled",
    ])
    .optional(),
  paymentStatus: z
    .enum(["unpaid", "pending", "paid", "refunded", "failed"])
    .optional(),
  driverUid: z.string().nullable().optional(),
  note: z.string().max(300).optional(),
});

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { session, errorResponse } = await requireAuth(["admin"]);
  if (errorResponse) return errorResponse;

  try {
    const { id } = await context.params;
    if (!ObjectId.isValid(id)) {
      return NextResponse.json({ message: "Invalid booking id" }, { status: 400 });
    }

    const body = await request.json();
    const parsed = updateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { message: "Invalid status payload" },
        { status: 400 }
      );
    }

    const col = await getBookingsCollection();
    const booking = await col.findOne({ _id: new ObjectId(id) });
    if (!booking) {
      return NextResponse.json({ message: "Booking not found" }, { status: 404 });
    }

    const nowIso = new Date().toISOString();
    const updates: Record<string, unknown> = { updatedAt: nowIso };
    const existingHistory: BookingStatusHistoryEntry[] = Array.isArray(
      booking.statusHistory
    )
      ? booking.statusHistory
      : [];

    if (parsed.data.timelineStatus) {
      updates.timelineStatus = parsed.data.timelineStatus;
      updates.status =
        parsed.data.timelineStatus === "cancelled"
          ? "Canceled"
          : parsed.data.timelineStatus === "requested"
            ? "Pending"
            : "Confirmed";
      updates.statusHistory = [
        ...existingHistory,
        {
          status: parsed.data.timelineStatus,
          at: nowIso,
          byEmail: session.email,
          note:
            parsed.data.note ||
            `Admin updated status to ${parsed.data.timelineStatus}.`,
        },
      ];
    }

    if (parsed.data.paymentStatus) {
      updates.paymentStatus = parsed.data.paymentStatus;
    }

    if (parsed.data.driverUid !== undefined) {
      updates.driverUid = parsed.data.driverUid;
    }

    await col.updateOne({ _id: new ObjectId(id) }, { $set: updates });

    if (parsed.data.timelineStatus && booking.userEmail) {
      const code = booking.bookingCode || id.slice(-6).toUpperCase();
      await createUserNotification({
        userEmail: String(booking.userEmail),
        title: `Booking ${code} · ${parsed.data.timelineStatus.replace("_", " ")}`,
        message: `${booking.carModel} status updated by Atelier dispatch.`,
        type: "booking",
        href: `/account/bookings/${id}`,
      });

      await sendTransactionalEmail({
        to: String(booking.userEmail),
        subject: `Carola Dispatch Update (${code}): ${parsed.data.timelineStatus}`,
        text: `Your Carola booking ${code} (${booking.carModel}) is now ${parsed.data.timelineStatus}.`,
        html: `<p>Your Carola reservation <strong>${code}</strong> (${booking.carModel}) status is now <strong>${parsed.data.timelineStatus}</strong>.</p>`,
      });
    }

    const updated = await col.findOne({ _id: new ObjectId(id) });
    return NextResponse.json({
      booking: updated ? { ...updated, _id: String(updated._id) } : null,
    });
  } catch (error) {
    console.error("Admin booking PATCH error:", error);
    return NextResponse.json(
      { message: "Failed to update booking" },
      { status: 500 }
    );
  }
}
