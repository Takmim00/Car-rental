import { ObjectId } from "mongodb";
import { NextRequest, NextResponse } from "next/server";
import { verifyAuthToken } from "@/lib/auth";
import { getBookingsCollection } from "@/lib/mongodb";

interface RouteContext {
  params: Promise<{ id: string }>;
}

// GET /api/books/[email] - returns all bookings for the authenticated user's email
export async function GET(_request: NextRequest, context: RouteContext) {
  try {
    const { id } = await context.params;
    const email = decodeURIComponent(id);

    const decoded = await verifyAuthToken();
    if (!decoded || decoded.email !== email) {
      return NextResponse.json(
        { message: "unauthorized access" },
        { status: 401 }
      );
    }

    const bookingCollections = await getBookingsCollection();
    const result = await bookingCollections
      .find({ userEmail: email })
      .toArray();

    return NextResponse.json(result);
  } catch (error) {
    console.error("Error fetching bookings:", error);
    return NextResponse.json(
      { message: "Failed to fetch bookings" },
      { status: 500 }
    );
  }
}

// PATCH /api/books/[id] - cancels a booking by ID
export async function PATCH(_request: NextRequest, context: RouteContext) {
  try {
    const { id } = await context.params;
    if (!ObjectId.isValid(id)) {
      return NextResponse.json(
        { message: "Invalid booking ID" },
        { status: 400 }
      );
    }

    const bookingCollections = await getBookingsCollection();
    const result = await bookingCollections.updateOne(
      { _id: new ObjectId(id) },
      { $set: { status: "Canceled" } }
    );

    return NextResponse.json(result);
  } catch (error) {
    console.error("Error canceling booking:", error);
    return NextResponse.json(
      { message: "Failed to cancel booking" },
      { status: 500 }
    );
  }
}
