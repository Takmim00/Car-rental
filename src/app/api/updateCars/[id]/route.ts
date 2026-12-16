import { ObjectId } from "mongodb";
import { NextRequest, NextResponse } from "next/server";
import { getCarsCollection } from "@/lib/mongodb";
import type { NewCarPayload } from "@/types";

interface RouteContext {
  params: Promise<{ id: string }>;
}

export async function PUT(request: NextRequest, context: RouteContext) {
  try {
    const { id } = await context.params;
    if (!ObjectId.isValid(id)) {
      return NextResponse.json({ message: "Invalid car ID" }, { status: 400 });
    }

    const carData = (await request.json()) as Partial<NewCarPayload>;
    const carCollections = await getCarsCollection();
    const updated = {
      $set: {
        ...carData,
        ...(carData.dailyRentalPrice !== undefined
          ? { dailyRentalPrice: Number(carData.dailyRentalPrice) }
          : {}),
      },
    };
    const result = await carCollections.updateOne(
      { _id: new ObjectId(id) },
      updated,
      { upsert: true }
    );

    return NextResponse.json(result);
  } catch (error) {
    console.error("Error updating car:", error);
    return NextResponse.json(
      { message: "Failed to update car" },
      { status: 500 }
    );
  }
}
