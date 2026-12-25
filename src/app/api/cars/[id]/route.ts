import { ObjectId } from "mongodb";
import { NextRequest, NextResponse } from "next/server";
import { requireAuth } from "@/lib/auth";
import { getCarsCollection } from "@/lib/mongodb";

interface RouteContext {
  params: Promise<{ id: string }>;
}

export async function GET(_request: NextRequest, context: RouteContext) {
  try {
    const { id } = await context.params;
    if (!ObjectId.isValid(id)) {
      return NextResponse.json({ message: "Invalid car ID" }, { status: 400 });
    }

    const carCollections = await getCarsCollection();
    const result = await carCollections.findOne({ _id: new ObjectId(id) });

    if (!result) {
      return NextResponse.json({ message: "Car not found" }, { status: 404 });
    }

    return NextResponse.json(result);
  } catch (error) {
    console.error("Error fetching car:", error);
    return NextResponse.json(
      { message: "Failed to fetch car" },
      { status: 500 }
    );
  }
}

export async function DELETE(_request: NextRequest, context: RouteContext) {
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
      String(existing.email || "").toLowerCase() === session.email.toLowerCase() ||
      (existing.ownerUid && existing.ownerUid === session.uid);

    if (session.role !== "admin" && !isOwner) {
      return NextResponse.json(
        { message: "Forbidden: you do not own this listing" },
        { status: 403 }
      );
    }

    const result = await carCollections.deleteOne({ _id: new ObjectId(id) });
    return NextResponse.json(result);
  } catch (error) {
    console.error("Error deleting car:", error);
    return NextResponse.json(
      { message: "Failed to delete car" },
      { status: 500 }
    );
  }
}
