import { ObjectId } from "mongodb";
import { NextRequest, NextResponse } from "next/server";
import { getBookingsCollection } from "@/lib/mongodb";

interface RouteContext {
  params: Promise<{ id: string }>;
}

export async function PATCH(request: NextRequest, context: RouteContext) {
  try {
    const { id } = await context.params;
    if (!ObjectId.isValid(id)) {
      return NextResponse.json(
        { message: "Invalid booking ID" },
        { status: 400 }
      );
    }

    const { startDate, endDate, totalDays, totalPrice } =
      (await request.json()) as {
        startDate?: string;
        endDate?: string;
        totalDays?: number;
        totalPrice?: number;
      };

    const bookingCollections = await getBookingsCollection();
    const updateFields: Record<string, unknown> = {
      startDate,
      endDate,
      status: "Confirmed",
    };
    if (typeof totalDays === "number") updateFields.totalDays = totalDays;
    if (typeof totalPrice === "number") updateFields.totalPrice = totalPrice;

    const result = await bookingCollections.updateOne(
      { _id: new ObjectId(id) },
      { $set: updateFields }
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
