import { format } from "date-fns";
import { ObjectId } from "mongodb";
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { requireAuth } from "@/lib/auth";
import { sendTransactionalEmail } from "@/lib/email";
import { formatCurrency } from "@/lib/format";
import { getBookingsCollection, getCarsCollection, getCouponsCollection } from "@/lib/mongodb";
import { createUserNotification } from "@/lib/notifications";
import {
  calculateServerBookingPrice,
  generateBookingCode,
  hasCarDateConflict,
} from "@/lib/pricing";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";
import type { BookingTimelineStatus } from "@/types";

const createBookingSchema = z.object({
  carId: z.string().min(1),
  pickupAt: z.string().min(1),
  returnAt: z.string().min(1),
  pickupLocation: z.string().min(2).max(160),
  returnLocation: z.string().min(2).max(160),
  withDriver: z.boolean().default(false),
  addons: z.array(z.string()).default([]),
  couponCode: z.string().max(40).optional().nullable(),
  paymentMethod: z.enum(["stripe", "cash"]).default("cash"),
  driverDetails: z.object({
    fullName: z.string().min(2).max(100),
    phone: z.string().min(6).max(32),
    flightNumber: z.string().max(40).optional(),
    notes: z.string().max(600).optional(),
  }),
});

export async function GET() {
  const { session, errorResponse } = await requireAuth();
  if (errorResponse) return errorResponse;

  try {
    const bookingsCol = await getBookingsCollection();
    const list = await bookingsCol
      .find({ userEmail: session.email })
      .sort({ _id: -1 })
      .toArray();

    return NextResponse.json({
      bookings: list.map((b) => ({
        ...b,
        _id: String(b._id),
      })),
    });
  } catch (error) {
    console.error("Bookings GET error:", error);
    return NextResponse.json(
      { message: "Failed to load bookings" },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  const { session, errorResponse } = await requireAuth();
  if (errorResponse) return errorResponse;

  const ip = getClientIp(request.headers);
  const rl = await checkRateLimit(`booking:${session.email}:${ip}`, 10, 10 * 60 * 1000);
  if (!rl.allowed) {
    return NextResponse.json(
      { message: `Too many booking attempts. Retry in ${rl.retryAfterSec}s.` },
      { status: 429 }
    );
  }

  try {
    const body = await request.json();
    const parsed = createBookingSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { message: "Invalid booking details", issues: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const input = parsed.data;
    if (!ObjectId.isValid(input.carId)) {
      return NextResponse.json({ message: "Invalid vehicle id" }, { status: 400 });
    }

    const pickupMs = new Date(input.pickupAt).getTime();
    const returnMs = new Date(input.returnAt).getTime();
    if (!Number.isFinite(pickupMs) || !Number.isFinite(returnMs) || returnMs <= pickupMs) {
      return NextResponse.json(
        { message: "Return date/time must be after pickup date/time." },
        { status: 400 }
      );
    }

    if (pickupMs < Date.now() - 60 * 60 * 1000) {
      return NextResponse.json(
        { message: "Pickup cannot be scheduled in the past." },
        { status: 400 }
      );
    }

    const [carsCol, bookingsCol] = await Promise.all([
      getCarsCollection(),
      getBookingsCollection(),
    ]);

    const car = await carsCol.findOne({ _id: new ObjectId(input.carId) });
    if (!car) {
      return NextResponse.json({ message: "Vehicle not found" }, { status: 404 });
    }

    if (car.email && String(car.email).toLowerCase() === session.email.toLowerCase()) {
      return NextResponse.json(
        { message: "You cannot reserve your own listed vehicle." },
        { status: 400 }
      );
    }

    const conflictResult = await hasCarDateConflict({
      carId: input.carId,
      pickupMs,
      returnMs,
    });
    if (conflictResult.conflict) {
      return NextResponse.json(
        { message: conflictResult.reason || "Vehicle unavailable for selected dates." },
        { status: 409 }
      );
    }

    const { pricing } = await calculateServerBookingPrice({
      car: {
        dailyRentalPrice: car.dailyRentalPrice as number | string,
        deposit: typeof car.deposit === "number" ? car.deposit : undefined,
      },
      pickupAt: input.pickupAt,
      returnAt: input.returnAt,
      withDriver: input.withDriver,
      addonIds: input.addons,
      couponCode: input.couponCode,
    });

    const nowIso = new Date().toISOString();
    const bookingCode = generateBookingCode();
    const isCash = input.paymentMethod === "cash";
    const initialTimeline: BookingTimelineStatus = isCash
      ? "confirmed"
      : "requested";

    const newBookingDoc = {
      bookingCode,
      carId: input.carId,
      userEmail: session.email,
      userUid: session.uid,
      carModel: String(car.carModel || "Atelier Vehicle"),
      dailyRentalPrice: pricing.dailyRate,
      bookingDate: format(new Date(), "dd-MM-yyyy"),
      startDate: input.pickupAt,
      endDate: input.returnAt,
      pickupAt: input.pickupAt,
      returnAt: input.returnAt,
      pickupLocation: input.pickupLocation,
      returnLocation: input.returnLocation,
      withDriver: input.withDriver,
      addons: input.addons,
      couponCode: pricing.discountCode,
      pricing,
      paymentMethod: input.paymentMethod,
      paymentStatus: isCash ? ("unpaid" as const) : ("pending" as const),
      stripeSessionId: null,
      driverDetails: input.driverDetails,
      driverUid: null,
      timelineStatus: initialTimeline,
      statusHistory: [
        {
          status: initialTimeline,
          at: nowIso,
          byEmail: session.email,
          note: isCash
            ? "Reservation confirmed with Cash on Pickup."
            : "Reservation requested; awaiting card checkout.",
        },
      ],
      image: Array.isArray(car.images) ? car.images[0] : undefined,
      status: isCash ? "Confirmed" : "Pending",
      createdAt: nowIso,
      updatedAt: nowIso,
    };

    const insertResult = await bookingsCol.insertOne(newBookingDoc);
    const bookingId = String(insertResult.insertedId);

    await carsCol.updateOne(
      { _id: new ObjectId(input.carId) },
      { $inc: { bookingCount: 1 } }
    );

    if (pricing.discountCode) {
      const couponsCol = await getCouponsCollection();
      await couponsCol.updateOne(
        { code: pricing.discountCode },
        { $inc: { usedCount: 1 } }
      );
    }

    await createUserNotification({
      userEmail: session.email,
      userUid: session.uid,
      title: `Booking ${bookingCode} ${isCash ? "Confirmed" : "Created"}`,
      message: `${car.carModel} · ${pricing.days} ${
        pricing.days === 1 ? "day" : "days"
      } (${formatCurrency(pricing.totalAmount, { decimals: 2 })})`,
      type: "booking",
      href: `/account/bookings/${bookingId}`,
    });

    await sendTransactionalEmail({
      to: session.email,
      subject: `Carola Reservation ${bookingCode} — ${car.carModel}`,
      text: `Your Carola booking (${bookingCode}) for ${car.carModel} from ${input.pickupAt} to ${input.returnAt} is ${initialTimeline}. Total: ${formatCurrency(
        pricing.totalAmount,
        { decimals: 2 }
      )}.`,
      html: `<p>Your Carola reservation <strong>${bookingCode}</strong> for <strong>${car.carModel}</strong> is <strong>${initialTimeline}</strong>.</p><p>Pickup: ${input.pickupLocation}<br/>Total: ${formatCurrency(
        pricing.totalAmount,
        { decimals: 2 }
      )}</p>`,
    });

    return NextResponse.json(
      {
        booking: {
          ...newBookingDoc,
          _id: bookingId,
        },
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Bookings POST error:", error);
    return NextResponse.json(
      { message: "Failed to create booking" },
      { status: 500 }
    );
  }
}
