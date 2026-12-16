import { ObjectId } from "mongodb";
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getCarsCollection } from "@/lib/mongodb";
import { calculateServerBookingPrice, hasCarDateConflict } from "@/lib/pricing";

const quoteSchema = z.object({
  carId: z.string().min(1),
  pickupAt: z.string().min(1),
  returnAt: z.string().min(1),
  withDriver: z.boolean().optional(),
  addons: z.array(z.string()).optional(),
  couponCode: z.string().optional().nullable(),
});

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const parsed = quoteSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { message: "Invalid quote payload", issues: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const { carId, pickupAt, returnAt, withDriver, addons, couponCode } =
      parsed.data;

    if (!ObjectId.isValid(carId)) {
      return NextResponse.json({ message: "Invalid vehicle id" }, { status: 400 });
    }

    const pickupMs = new Date(pickupAt).getTime();
    const returnMs = new Date(returnAt).getTime();
    if (!Number.isFinite(pickupMs) || !Number.isFinite(returnMs) || returnMs <= pickupMs) {
      return NextResponse.json(
        { message: "Return time must be after pickup time." },
        { status: 400 }
      );
    }

    const carsCol = await getCarsCollection();
    const car = await carsCol.findOne({ _id: new ObjectId(carId) });
    if (!car) {
      return NextResponse.json({ message: "Vehicle not found" }, { status: 404 });
    }

    const [conflictResult, quote] = await Promise.all([
      hasCarDateConflict({ carId, pickupMs, returnMs }),
      calculateServerBookingPrice({
        car: {
          dailyRentalPrice: car.dailyRentalPrice as number | string,
          deposit: typeof car.deposit === "number" ? car.deposit : undefined,
        },
        pickupAt,
        returnAt,
        withDriver,
        addonIds: addons,
        couponCode,
      }),
    ]);

    return NextResponse.json({
      available: !conflictResult.conflict,
      conflictReason: conflictResult.reason || null,
      pricing: quote.pricing,
      couponValid: quote.coupon.valid,
      couponMessage: quote.coupon.message,
    });
  } catch (error) {
    console.error("Quote POST error:", error);
    return NextResponse.json(
      { message: "Failed to calculate server quote" },
      { status: 500 }
    );
  }
}
