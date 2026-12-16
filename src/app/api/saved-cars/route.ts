import { ObjectId } from "mongodb";
import { NextRequest, NextResponse } from "next/server";
import { requireAuth } from "@/lib/auth";
import { getCarsCollection, getUsersCollection } from "@/lib/mongodb";
import { normalizeCarRecord } from "@/lib/car-utils";

async function loadHydratedSavedCars(savedIds: string[]) {
  const validObjectIds = savedIds
    .filter((id) => ObjectId.isValid(id))
    .map((id) => new ObjectId(id));
  if (validObjectIds.length === 0) return [];
  const carsCol = await getCarsCollection();
  const docs = await carsCol.find({ _id: { $in: validObjectIds } }).toArray();
  return docs.map((d) =>
    normalizeCarRecord(d as unknown as Record<string, unknown>)
  );
}

export async function GET() {
  const { session, errorResponse } = await requireAuth();
  if (errorResponse) return errorResponse;

  try {
    const usersCol = await getUsersCollection();
    const userDoc = await usersCol.findOne({ email: session.email });
    const savedCarIds: string[] = Array.isArray(userDoc?.savedCarIds)
      ? userDoc.savedCarIds.map(String)
      : [];
    const cars = await loadHydratedSavedCars(savedCarIds);
    return NextResponse.json({ savedCarIds, cars });
  } catch (error) {
    console.error("Saved cars GET error:", error);
    return NextResponse.json(
      { message: "Failed to load saved vehicles" },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  const { session, errorResponse } = await requireAuth();
  if (errorResponse) return errorResponse;

  try {
    const { carId } = (await request.json()) as { carId?: string };
    if (!carId || !ObjectId.isValid(carId)) {
      return NextResponse.json({ message: "Invalid carId" }, { status: 400 });
    }

    const usersCol = await getUsersCollection();
    const userDoc = await usersCol.findOne({ email: session.email });
    const existing: string[] = Array.isArray(userDoc?.savedCarIds)
      ? userDoc.savedCarIds.map(String)
      : [];

    const nextIds = existing.includes(carId)
      ? existing.filter((id) => id !== carId)
      : [...existing, carId];

    await usersCol.updateOne(
      { email: session.email },
      { $set: { savedCarIds: nextIds, updatedAt: new Date().toISOString() } },
      { upsert: true }
    );

    const cars = await loadHydratedSavedCars(nextIds);
    return NextResponse.json({
      savedCarIds: nextIds,
      saved: nextIds.includes(carId),
      cars,
    });
  } catch (error) {
    console.error("Saved cars POST error:", error);
    return NextResponse.json(
      { message: "Failed to toggle saved vehicle" },
      { status: 500 }
    );
  }
}
