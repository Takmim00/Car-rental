import { format } from "date-fns";
import { ObjectId } from "mongodb";
import { NextRequest, NextResponse } from "next/server";
import { requireAuth } from "@/lib/auth";
import { getBookingsCollection, getCarsCollection } from "@/lib/mongodb";
import { createUserNotification } from "@/lib/notifications";
import {
  calculateServerBookingPrice,
  generateBookingCode,
  hasCarDateConflict,
} from "@/lib/pricing";
import type { NewBookingPayload } from "@/types";

export async function POST(request: NextRequest) {
  const { session, errorResponse } = await requireAuth();
  if (errorResponse) return errorResponse;

  try {
    const bookData = (await request.json()) as Partial<NewBookingPayload>;

    if (!bookData.carId || !ObjectId.isValid(bookData.carId)) {
      return NextResponse.json(
        { message: "Valid carId is required" },
        { status: 400 }
      );
    }

    const carsCol = await getCarsCollection();
    const bookingCollections = await getBookingsCollection();

    const car = await carsCol.findOne({ _id: new ObjectId(bookData.carId) });
    if (!car) {
      return NextResponse.json(
        { message: "Vehicle not found" },
        { status: 404 }
      );
    }

    if (car.email && String(car.email).toLowerCase() === session.email.toLowerCase()) {
      return new NextResponse("You cannot reserve your own listed vehicle.", {
        status: 400,
      });
    }

    const now = new Date();
    const tomorrow = new Date(now.getTime() + 24 * 60 * 60 * 1000);
    const pickupAt = bookData.pickupAt || bookData.startDate || now.toISOString();
    const returnAt = bookData.returnAt || bookData.endDate || tomorrow.toISOString();

    const pickupMs = new Date(pickupAt).getTime();
    const returnMs = new Date(returnAt).getTime();
    if (!Number.isFinite(pickupMs) || !Number.isFinite(returnMs) || returnMs <= pickupMs) {
      return new NextResponse("Return date must be after pickup date.", {
        status: 400,
      });
    }

    const conflictResult = await hasCarDateConflict({
      carId: bookData.carId,
      pickupMs,
      returnMs,
    });
    if (conflictResult.conflict) {
      return new NextResponse(
        conflictResult.reason || "Vehicle is already reserved on these dates.",
        { status: 409 }
      );
    }

    const { pricing } = await calculateServerBookingPrice({
      car: {
        dailyRentalPrice: car.dailyRentalPrice as number | string,
        deposit: typeof car.deposit === "number" ? car.deposit : undefined,
      },
      pickupAt,
      returnAt,
      withDriver: Boolean(bookData.withDriver),
      addonIds: Array.isArray(bookData.addons) ? bookData.addons : [],
      couponCode: bookData.couponCode,
    });

    const nowIso = new Date().toISOString();
    const bookingCode = generateBookingCode();
    const result = await bookingCollections.insertOne({
      bookingCode,
      carId: bookData.carId,
      userEmail: session.email,
      userUid: session.uid,
      carModel: String(car.carModel || bookData.carModel || "Atelier Vehicle"),
      dailyRentalPrice: pricing.dailyRate,
      bookingDate: bookData.bookingDate || format(now, "dd-MM-yyyy"),
      startDate: pickupAt,
      endDate: returnAt,
      pickupAt,
      returnAt,
      pickupLocation: bookData.pickupLocation || String(car.location || "Dhaka Hub"),
      returnLocation: bookData.returnLocation || String(car.location || "Dhaka Hub"),
      withDriver: Boolean(bookData.withDriver),
      addons: Array.isArray(bookData.addons) ? bookData.addons : [],
      pricing,
      paymentMethod: "cash",
      paymentStatus: "unpaid",
      timelineStatus: "confirmed",
      statusHistory: [
        {
          status: "confirmed",
          at: nowIso,
          byEmail: session.email,
          note: "Booked via Carola reservation endpoint.",
        },
      ],
      image: Array.isArray(car.images) ? car.images[0] : bookData.image,
      status: "Confirmed",
      createdAt: nowIso,
      updatedAt: nowIso,
    });

    await carsCol.updateOne(
      { _id: new ObjectId(bookData.carId) },
      { $inc: { bookingCount: 1 } }
    );

    await createUserNotification({
      userEmail: session.email,
      userUid: session.uid,
      title: `Booking ${bookingCode} Confirmed`,
      message: `${car.carModel} reserved.`,
      type: "booking",
      href: `/account/bookings/${String(result.insertedId)}`,
    });

    return NextResponse.json(result, { status: 201 });
  } catch (error) {
    console.error("Error adding booking:", error);
    return NextResponse.json(
      { message: "Failed to add booking" },
      { status: 500 }
    );
  }
}
