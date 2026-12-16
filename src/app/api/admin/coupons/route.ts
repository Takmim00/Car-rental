import { ObjectId } from "mongodb";
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { requireAuth } from "@/lib/auth";
import { getCouponsCollection } from "@/lib/mongodb";
import { BUILTIN_COUPONS } from "@/lib/pricing";

const createCouponSchema = z.object({
  code: z.string().min(3).max(32),
  discountType: z.enum(["percent", "fixed"]).default("percent"),
  value: z.number().positive(),
  minDays: z.number().int().min(1).optional(),
  chauffeurOnly: z.boolean().optional(),
  usageLimit: z.number().int().positive().nullable().optional(),
  expiresAt: z.string().nullable().optional(),
  description: z.string().max(180).optional(),
});

export async function GET() {
  const { errorResponse } = await requireAuth(["admin"]);
  if (errorResponse) return errorResponse;

  try {
    const col = await getCouponsCollection();
    const list = await col.find({}).sort({ _id: -1 }).toArray();
    return NextResponse.json({
      coupons: list.map((c) => ({ ...c, _id: String(c._id) })),
      builtins: BUILTIN_COUPONS,
    });
  } catch (error) {
    console.error("Admin coupons GET error:", error);
    return NextResponse.json(
      { message: "Failed to load coupons" },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  const { errorResponse } = await requireAuth(["admin"]);
  if (errorResponse) return errorResponse;

  try {
    const body = await request.json();
    const parsed = createCouponSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { message: "Invalid coupon details", issues: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const col = await getCouponsCollection();
    const code = parsed.data.code.trim().toUpperCase();
    const doc = {
      code,
      discountType: parsed.data.discountType,
      value: parsed.data.value,
      minDays: parsed.data.minDays || 1,
      chauffeurOnly: Boolean(parsed.data.chauffeurOnly),
      active: true,
      usageLimit: parsed.data.usageLimit ?? null,
      usedCount: 0,
      expiresAt: parsed.data.expiresAt || null,
      description: parsed.data.description?.trim() || `${code} Atelier promo`,
      createdAt: new Date().toISOString(),
    };

    const res = await col.insertOne(doc);
    return NextResponse.json(
      { coupon: { ...doc, _id: String(res.insertedId) } },
      { status: 201 }
    );
  } catch (error) {
    console.error("Admin coupons POST error:", error);
    return NextResponse.json(
      { message: "Failed to create coupon" },
      { status: 500 }
    );
  }
}

export async function DELETE(request: NextRequest) {
  const { errorResponse } = await requireAuth(["admin"]);
  if (errorResponse) return errorResponse;

  try {
    const id = request.nextUrl.searchParams.get("id") || "";
    if (!ObjectId.isValid(id)) {
      return NextResponse.json({ message: "Invalid coupon id" }, { status: 400 });
    }
    const col = await getCouponsCollection();
    await col.deleteOne({ _id: new ObjectId(id) });
    return NextResponse.json({ deleted: true });
  } catch (error) {
    console.error("Admin coupons DELETE error:", error);
    return NextResponse.json(
      { message: "Failed to remove coupon" },
      { status: 500 }
    );
  }
}
