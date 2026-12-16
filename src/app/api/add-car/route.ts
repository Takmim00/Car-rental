import { NextRequest, NextResponse } from "next/server";
import { getCarsCollection } from "@/lib/mongodb";
import type { NewCarPayload } from "@/types";

export async function POST(request: NextRequest) {
  try {
    const carData = (await request.json()) as NewCarPayload;
    const carCollections = await getCarsCollection();
    const result = await carCollections.insertOne({
      ...carData,
      dailyRentalPrice: Number(carData.dailyRentalPrice),
      bookingCount: carData.bookingCount ?? 0,
      dateAdded: carData.dateAdded || new Date().toISOString(),
    });
    return NextResponse.json(result, { status: 201 });
  } catch (error) {
    console.error("Error adding car:", error);
    return NextResponse.json(
      { message: "Failed to add car" },
      { status: 500 }
    );
  }
}
