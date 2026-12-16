import { ObjectId } from "mongodb";
import { NextResponse } from "next/server";
import {
  getBookingsCollection,
  getCarsCollection,
  getReviewsCollection,
} from "@/lib/mongodb";
import type { CarReview, MaintenanceWindow } from "@/types";

function toIsoDateOnly(input?: string): string | null {
  if (!input) return null;
  const parsed = new Date(input);
  if (Number.isNaN(parsed.getTime())) return null;
  return parsed.toISOString();
}

export async function GET(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    if (!ObjectId.isValid(id)) {
      return NextResponse.json({ error: "Invalid vehicle id" }, { status: 400 });
    }

    const [carsCol, bookingsCol, reviewsCol] = await Promise.all([
      getCarsCollection(),
      getBookingsCollection(),
      getReviewsCollection(),
    ]);

    const car = await carsCol.findOne({ _id: new ObjectId(id) });
    if (!car) {
      return NextResponse.json({ error: "Vehicle not found" }, { status: 404 });
    }

    const activeBookings = await bookingsCol
      .find(
        {
          carId: id,
          status: { $nin: ["Canceled", "Cancelled", "canceled", "cancelled"] },
          timelineStatus: { $nin: ["cancelled", "returned", "completed"] },
        },
        {
          projection: {
            startDate: 1,
            endDate: 1,
            pickupAt: 1,
            returnAt: 1,
          },
        }
      )
      .toArray();

    const bookedIntervals = activeBookings
      .map((booking) => {
        const start = toIsoDateOnly(booking.pickupAt || booking.startDate);
        const end = toIsoDateOnly(booking.returnAt || booking.endDate);
        if (!start || !end) return null;
        return { start, end };
      })
      .filter((item): item is { start: string; end: string } => Boolean(item));

    const maintenanceWindows: MaintenanceWindow[] = Array.isArray(
      car.maintenanceWindows
    )
      ? car.maintenanceWindows
      : [];

    const maintenanceIntervals = maintenanceWindows
      .map((win) => {
        const start = toIsoDateOnly(win.startDate);
        const end = toIsoDateOnly(win.endDate);
        if (!start || !end) return null;
        return { start, end, reason: win.reason || "Scheduled Maintenance" };
      })
      .filter(
        (item): item is { start: string; end: string; reason: string } =>
          Boolean(item)
      );

    const rawReviews = await reviewsCol
      .find({ carId: id })
      .sort({ createdAt: -1 })
      .limit(20)
      .toArray();

    const reviews: CarReview[] = rawReviews.map((rev) => ({
      _id: String(rev._id),
      carId: String(rev.carId),
      bookingId: String(rev.bookingId || ""),
      reviewerName: String(rev.reviewerName || "Verified Client"),
      rating: Number(rev.rating || 5),
      title: String(rev.title || "Verified Experience"),
      comment: String(rev.comment || ""),
      verifiedBooking: Boolean(rev.verifiedBooking ?? true),
      createdAt: String(rev.createdAt || new Date().toISOString()),
    }));

    const ratingCount =
      typeof car.ratingCount === "number" ? car.ratingCount : reviews.length;
    const ratingAvg =
      typeof car.ratingAvg === "number"
        ? car.ratingAvg
        : reviews.length > 0
          ? Number(
              (
                reviews.reduce((sum, item) => sum + item.rating, 0) /
                reviews.length
              ).toFixed(1)
            )
          : 0;

    return NextResponse.json({
      bookedIntervals,
      maintenanceIntervals,
      reviews,
      ratingAvg,
      ratingCount,
    });
  } catch (err) {
    console.error("Availability GET error:", err);
    return NextResponse.json(
      { error: "Failed to load vehicle availability" },
      { status: 500 }
    );
  }
}
