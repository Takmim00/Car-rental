import { NextResponse } from "next/server";
import { requireAuth } from "@/lib/auth";
import { getBookingsCollection } from "@/lib/mongodb";

export async function GET() {
  const { errorResponse } = await requireAuth(["admin"]);
  if (errorResponse) return errorResponse;

  try {
    const col = await getBookingsCollection();
    const list = await col.find({}).sort({ _id: -1 }).limit(150).toArray();
    return NextResponse.json({
      bookings: list.map((b) => ({ ...b, _id: String(b._id) })),
    });
  } catch (error) {
    console.error("Admin bookings GET error:", error);
    return NextResponse.json(
      { message: "Failed to load admin bookings" },
      { status: 500 }
    );
  }
}
