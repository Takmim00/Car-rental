import { ObjectId } from "mongodb";
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { requireAuth } from "@/lib/auth";
import { getCarsCollection } from "@/lib/mongodb";

interface RouteContext {
  params: Promise<{ id: string }>;
}

const UpdateCarSchema = z.object({
  carModel: z.string().trim().min(2).max(120).optional(),
  dailyRentalPrice: z.coerce.number().positive().max(100000).optional(),
  availability: z.enum(["Available", "Unavailable"]).optional(),
  vehicleRegNumber: z.string().trim().max(60).optional(),
  features: z.string().trim().max(240).optional(),
  description: z.string().trim().max(4000).optional(),
  images: z.array(z.string().trim().url()).max(10).optional(),
  location: z.string().trim().max(140).optional(),
  brand: z.string().trim().max(80).optional(),
  category: z.string().trim().max(80).optional(),
  seats: z.coerce.number().int().min(1).max(16).optional(),
  fuel: z.string().trim().max(40).optional(),
  transmission: z.string().trim().max(40).optional(),
  powerHp: z.coerce.number().int().positive().max(2500).optional(),
  deposit: z.coerce.number().min(0).max(25000).optional(),
});

export async function PUT(request: NextRequest, context: RouteContext) {
  const { session, errorResponse } = await requireAuth();
  if (errorResponse) return errorResponse;

  try {
    const { id } = await context.params;
    if (!ObjectId.isValid(id)) {
      return NextResponse.json({ message: "Invalid car ID" }, { status: 400 });
    }

    const carCollections = await getCarsCollection();
    const existing = await carCollections.findOne({ _id: new ObjectId(id) });
    if (!existing) {
      return NextResponse.json({ message: "Car not found" }, { status: 404 });
    }

    const isOwner =
      String(existing.email || "").toLowerCase() === session.email ||
      (existing.ownerUid && existing.ownerUid === session.uid);

    if (session.role !== "admin" && !isOwner) {
      return NextResponse.json(
        { message: "Forbidden: you do not own this listing" },
        { status: 403 }
      );
    }

    const raw = await request.json();
    const parsed = UpdateCarSchema.safeParse(raw);
    if (!parsed.success) {
      return NextResponse.json(
        { message: parsed.error.issues[0]?.message || "Invalid update payload" },
        { status: 400 }
      );
    }

    const result = await carCollections.updateOne(
      { _id: new ObjectId(id) },
      { $set: { ...parsed.data, updatedAt: new Date().toISOString() } }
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
