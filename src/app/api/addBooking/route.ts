import { ObjectId } from "mongodb";
import { NextRequest, NextResponse } from "next/server";
import { getBookingsCollection, getCarsCollection } from "@/lib/mongodb";
import { daysBetween } from "@/lib/utils";
import type { NewBookingPayload } from "@/types";

export async function POST(request: NextRequest) {
  try {
    const bookData = (await request.json()) as NewBookingPayload;

    if (!bookData.carId || !ObjectId.isValid(bookData.carId)) {
      return NextResponse.json(
        { message: "Valid carId is required" },
        { status: 400 }
      );
    }

    const bookingCollections = await getBookingsCollection();
    const carCollections = await getCarsCollection();

    const alreadyExist = await bookingCollections.findOne({
      userEmail: bookData.userEmail,
      carId: bookData.carId,
    });

    if (alreadyExist) {
      return new NextResponse("You have already booked this car", {
        status: 400,
      });
    }

    const now = new Date();
    const tomorrow = new Date(now.getTime() + 24 * 60 * 60 * 1000);
    const startDateIso = bookData.startDate || now.toISOString();
    const endDateIso = bookData.endDate || tomorrow.toISOString();
    const computedDays = daysBetween(
      new Date(startDateIso),
      new Date(endDateIso)
    );
    const totalDays =
      typeof bookData.totalDays === "number"
        ? bookData.totalDays
        : computedDays;
    const totalPrice =
      typeof bookData.totalPrice === "number"
        ? bookData.totalPrice
        : totalDays * (Number(bookData.dailyRentalPrice) || 0);

    const result = await bookingCollections.insertOne({
      ...bookData,
      startDate: startDateIso,
      endDate: endDateIso,
      totalDays,
      totalPrice,
    });

    await carCollections.updateOne(
      { _id: new ObjectId(bookData.carId) },
      {
        $inc: {
          bookingCount: 1,
        },
      }
    );

    return NextResponse.json(result, { status: 201 });
  } catch (error) {
    console.error("Error adding booking:", error);
    return NextResponse.json(
      { message: "Failed to add booking" },
      { status: 500 }
    );
  }
}
