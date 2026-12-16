import { ObjectId } from "mongodb";
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { requireAuth } from "@/lib/auth";
import {
  getBookingsCollection,
  getCarsCollection,
  getReviewsCollection,
  getUsersCollection,
} from "@/lib/mongodb";

const createReviewSchema = z.object({
  bookingId: z.string().min(1),
  carId: z.string().min(1),
  rating: z.number().int().min(1).max(5),
  title: z.string().min(3).max(120),
  comment: z.string().min(5).max(1200),
});

export async function GET(request: NextRequest) {
  try {
    const carId = request.nextUrl.searchParams.get("carId");
    const reviewsCol = await getReviewsCollection();
    const query = carId ? { carId } : {};
    const list = await reviewsCol
      .find(query)
      .sort({ createdAt: -1 })
      .limit(30)
      .toArray();

    return NextResponse.json({
      reviews: list.map((r) => ({ ...r, _id: String(r._id) })),
    });
  } catch (error) {
    console.error("Reviews GET error:", error);
    return NextResponse.json(
      { message: "Failed to load reviews" },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  const { session, errorResponse } = await requireAuth();
  if (errorResponse) return errorResponse;

  try {
    const body = await request.json();
    const parsed = createReviewSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { message: "Invalid review fields", issues: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const { bookingId, carId, rating, title, comment } = parsed.data;
    if (!ObjectId.isValid(bookingId) || !ObjectId.isValid(carId)) {
      return NextResponse.json(
        { message: "Invalid booking or car reference" },
        { status: 400 }
      );
    }

    const [bookingsCol, reviewsCol, carsCol, usersCol] = await Promise.all([
      getBookingsCollection(),
      getReviewsCollection(),
      getCarsCollection(),
      getUsersCollection(),
    ]);

    const booking = await bookingsCol.findOne({ _id: new ObjectId(bookingId) });
    if (!booking) {
      return NextResponse.json({ message: "Booking not found" }, { status: 404 });
    }

    if (
      String(booking.userEmail || "").toLowerCase() !==
      session.email.toLowerCase()
    ) {
      return NextResponse.json({ message: "Forbidden" }, { status: 403 });
    }

    if (String(booking.carId) !== carId) {
      return NextResponse.json(
        { message: "Booking does not match selected vehicle" },
        { status: 400 }
      );
    }

    const tStatus = String(
      booking.timelineStatus || booking.status || ""
    ).toLowerCase();
    const isCompleted =
      tStatus === "returned" ||
      tStatus === "completed" ||
      (tStatus !== "cancelled" &&
        tStatus !== "canceled" &&
        booking.endDate &&
        new Date(String(booking.endDate)).getTime() < Date.now());

    if (!isCompleted) {
      return NextResponse.json(
        {
          message:
            "Reviews are unlocked only after the rental trip is returned or completed.",
        },
        { status: 403 }
      );
    }

    const existing = await reviewsCol.findOne({ bookingId });
    if (existing) {
      return NextResponse.json(
        { message: "You have already reviewed this booking." },
        { status: 409 }
      );
    }

    const userDoc = await usersCol.findOne({ email: session.email });
    const reviewerName =
      String(
        userDoc?.displayName ||
          booking.driverDetails?.fullName ||
          session.email.split("@")[0]
      ).trim() || "Verified Client";

    const reviewDoc = {
      carId,
      bookingId,
      userEmail: session.email,
      reviewerName,
      rating,
      title: title.trim(),
      comment: comment.trim(),
      verifiedBooking: true,
      createdAt: new Date().toISOString(),
    };

    const insertRes = await reviewsCol.insertOne(reviewDoc);

    // Recalculate ratingAvg and ratingCount on car
    const allCarReviews = await reviewsCol.find({ carId }).toArray();
    const ratingCount = allCarReviews.length;
    const ratingAvg =
      ratingCount > 0
        ? Number(
            (
              allCarReviews.reduce((s, r) => s + Number(r.rating || 0), 0) /
              ratingCount
            ).toFixed(1)
          )
        : 0;

    await carsCol.updateOne(
      { _id: new ObjectId(carId) },
      { $set: { ratingAvg, ratingCount } }
    );

    return NextResponse.json(
      { review: { ...reviewDoc, _id: String(insertRes.insertedId) } },
      { status: 201 }
    );
  } catch (error) {
    console.error("Reviews POST error:", error);
    return NextResponse.json(
      { message: "Failed to publish review" },
      { status: 500 }
    );
  }
}
