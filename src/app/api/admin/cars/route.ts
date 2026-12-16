import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { requireAuth } from "@/lib/auth";
import { normalizeCarRecord } from "@/lib/car-utils";
import { getCarsCollection } from "@/lib/mongodb";

const createCarSchema = z.object({
  carModel: z.string().min(2).max(120),
  brand: z.string().max(60).optional(),
  category: z.string().max(60).optional(),
  carType: z.string().max(60).optional(),
  seats: z.number().int().min(1).max(12).optional(),
  fuel: z.string().max(40).optional(),
  transmission: z.string().max(40).optional(),
  dailyRentalPrice: z.number().positive(),
  deposit: z.number().min(0).optional(),
  availability: z.enum(["Available", "Unavailable"]).default("Available"),
  visibility: z.enum(["active", "hidden", "archived"]).default("active"),
  location: z.string().min(2).max(120),
  vehicleRegNumber: z.string().max(40).optional(),
  features: z.string().max(300).optional(),
  description: z.string().max(2000).optional(),
  images: z.array(z.string()).optional(),
});

export async function GET() {
  const { errorResponse } = await requireAuth(["admin"]);
  if (errorResponse) return errorResponse;

  try {
    const col = await getCarsCollection();
    const docs = await col.find({}).sort({ _id: -1 }).toArray();
    const cars = docs.map((d) =>
      normalizeCarRecord(d as unknown as Record<string, unknown>)
    );
    return NextResponse.json({ cars });
  } catch (error) {
    console.error("Admin cars GET error:", error);
    return NextResponse.json(
      { message: "Failed to load admin fleet" },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  const { session, errorResponse } = await requireAuth(["admin"]);
  if (errorResponse) return errorResponse;

  try {
    const body = await request.json();
    const parsed = createCarSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { message: "Invalid vehicle payload", issues: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const input = parsed.data;
    const col = await getCarsCollection();
    const doc = {
      carModel: input.carModel.trim(),
      brand: input.brand?.trim() || undefined,
      category: input.category?.trim() || input.carType?.trim() || "Grand Tourer",
      carType: input.carType?.trim() || input.category?.trim() || "Grand Tourer",
      seats: input.seats || 4,
      fuel: input.fuel || "Petrol",
      transmission: input.transmission || "Automatic",
      dailyRentalPrice: input.dailyRentalPrice,
      deposit: input.deposit ?? 300,
      availability: input.availability,
      visibility: input.visibility,
      maintenanceWindows: [],
      location: input.location.trim(),
      vehicleRegNumber: input.vehicleRegNumber?.trim() || "ATELIER-NEW",
      features: input.features?.trim() || "GPS · Leather Cabin · Climate Control",
      description:
        input.description?.trim() ||
        "Company-managed Carola Atelier vehicle maintained to flagship inspection standards.",
      images:
        input.images && input.images.length > 0
          ? input.images
          : ["/images/studio/gt-coupe-hero.jpg"],
      bookingCount: 0,
      email: session.email,
      ownerUid: session.uid,
      dateAdded: new Date().toISOString(),
    };

    const res = await col.insertOne(doc);
    return NextResponse.json(
      {
        car: normalizeCarRecord({
          ...doc,
          _id: String(res.insertedId),
        } as unknown as Record<string, unknown>),
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Admin cars POST error:", error);
    return NextResponse.json(
      { message: "Failed to add vehicle" },
      { status: 500 }
    );
  }
}
