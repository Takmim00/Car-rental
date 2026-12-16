import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { requireAuth } from "@/lib/auth";
import { getCarsCollection } from "@/lib/mongodb";

const AddCarSchema = z.object({
  carModel: z.string().trim().min(2).max(120),
  dailyRentalPrice: z.coerce.number().positive().max(100000),
  availability: z.enum(["Available", "Unavailable"]).default("Available"),
  vehicleRegNumber: z.string().trim().max(60).optional().default(""),
  features: z.string().trim().max(240).optional().default("GPS"),
  description: z.string().trim().min(3).max(4000),
  images: z.array(z.string().trim().url()).max(10).default([]),
  location: z.string().trim().min(2).max(140),
  brand: z.string().trim().max(80).optional(),
  category: z.string().trim().max(80).optional(),
  seats: z.coerce.number().int().min(1).max(16).optional(),
  fuel: z.string().trim().max(40).optional(),
  transmission: z.string().trim().max(40).optional(),
  powerHp: z.coerce.number().int().positive().max(2500).optional(),
  deposit: z.coerce.number().min(0).max(25000).optional(),
});

export async function POST(request: NextRequest) {
  const { session, errorResponse } = await requireAuth();
  if (errorResponse) return errorResponse;

  try {
    const raw = await request.json();
    const parsed = AddCarSchema.safeParse(raw);
    if (!parsed.success) {
      return NextResponse.json(
        { message: parsed.error.issues[0]?.message || "Invalid car details" },
        { status: 400 }
      );
    }

    const carCollections = await getCarsCollection();
    const result = await carCollections.insertOne({
      ...parsed.data,
      bookingCount: 0,
      email: session.email,
      ownerUid: session.uid,
      visibility: "active",
      status: "active",
      dateAdded: new Date().toISOString(),
      bookingStatus: "pending",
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
