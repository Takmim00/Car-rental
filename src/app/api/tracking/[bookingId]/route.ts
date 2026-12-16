import { ObjectId } from "mongodb";
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { requireAuth } from "@/lib/auth";
import {
  getBookingsCollection,
  getDriverLocationsCollection,
} from "@/lib/mongodb";

const postLocationSchema = z.object({
  lat: z.number().min(-90).max(90),
  lng: z.number().min(-180).max(180),
  heading: z.number().min(0).max(360).optional(),
  speedKmh: z.number().min(0).max(300).optional(),
  label: z.string().max(120).optional(),
  isDemo: z.boolean().optional(),
});

function isTripWindowActive(status?: string): boolean {
  return status === "picked_up" || status === "on_trip";
}

export async function GET(
  _request: NextRequest,
  context: { params: Promise<{ bookingId: string }> }
) {
  const { session, errorResponse } = await requireAuth();
  if (errorResponse) return errorResponse;

  try {
    const { bookingId } = await context.params;
    if (!ObjectId.isValid(bookingId)) {
      return NextResponse.json({ message: "Invalid booking id" }, { status: 400 });
    }

    const [bookingsCol, locationsCol] = await Promise.all([
      getBookingsCollection(),
      getDriverLocationsCollection(),
    ]);

    const booking = await bookingsCol.findOne({ _id: new ObjectId(bookingId) });
    if (!booking) {
      return NextResponse.json({ message: "Booking not found" }, { status: 404 });
    }

    const isOwner =
      String(booking.userEmail || "").toLowerCase() === session.email.toLowerCase();
    const isAdmin = session.role === "admin";
    const isAssignedDriver =
      Boolean(booking.driverUid) && booking.driverUid === session.uid;

    if (!isOwner && !isAdmin && !isAssignedDriver) {
      return NextResponse.json({ message: "Forbidden" }, { status: 403 });
    }

    const timelineStatus = String(booking.timelineStatus || "confirmed");
    if (!isTripWindowActive(timelineStatus)) {
      return NextResponse.json({
        trackingActive: false,
        timelineStatus,
        message:
          "Privacy protection: live location is shared only while the trip is Picked Up or On Trip.",
        latest: null,
        points: [],
      });
    }

    const points = await locationsCol
      .find({ bookingId })
      .sort({ recordedAt: 1 })
      .limit(60)
      .toArray();

    const formatted = points.map((p) => ({
      ...p,
      _id: String(p._id),
    }));

    return NextResponse.json({
      trackingActive: true,
      timelineStatus,
      latest: formatted[formatted.length - 1] || null,
      points: formatted,
    });
  } catch (error) {
    console.error("Tracking GET error:", error);
    return NextResponse.json(
      { message: "Failed to load tracking telemetry" },
      { status: 500 }
    );
  }
}

export async function POST(
  request: NextRequest,
  context: { params: Promise<{ bookingId: string }> }
) {
  const { session, errorResponse } = await requireAuth();
  if (errorResponse) return errorResponse;

  try {
    const { bookingId } = await context.params;
    if (!ObjectId.isValid(bookingId)) {
      return NextResponse.json({ message: "Invalid booking id" }, { status: 400 });
    }

    const body = await request.json();
    const parsed = postLocationSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { message: "Invalid coordinate payload" },
        { status: 400 }
      );
    }

    const [bookingsCol, locationsCol] = await Promise.all([
      getBookingsCollection(),
      getDriverLocationsCollection(),
    ]);

    const booking = await bookingsCol.findOne({ _id: new ObjectId(bookingId) });
    if (!booking) {
      return NextResponse.json({ message: "Booking not found" }, { status: 404 });
    }

    const isOwner =
      String(booking.userEmail || "").toLowerCase() === session.email.toLowerCase();
    const isAdmin = session.role === "admin";
    const isAssignedDriver =
      Boolean(booking.driverUid) && booking.driverUid === session.uid;

    const canTransmitReal = isAdmin || isAssignedDriver;
    const canTransmitDemo = Boolean(parsed.data.isDemo) && (isOwner || canTransmitReal);

    if (!canTransmitReal && !canTransmitDemo) {
      return NextResponse.json({ message: "Forbidden" }, { status: 403 });
    }

    const timelineStatus = String(booking.timelineStatus || "confirmed");
    if (!isTripWindowActive(timelineStatus)) {
      return NextResponse.json(
        {
          message:
            "Telemetry can only be broadcast once dispatch sets status to Picked Up or On Trip.",
        },
        { status: 400 }
      );
    }

    const point = {
      bookingId,
      lat: parsed.data.lat,
      lng: parsed.data.lng,
      heading: parsed.data.heading ?? 0,
      speedKmh: parsed.data.speedKmh ?? 0,
      label: parsed.data.label || (parsed.data.isDemo ? "Demo Telemetry" : "Driver GPS"),
      isDemo: Boolean(parsed.data.isDemo),
      recordedByEmail: session.email,
      recordedAt: new Date().toISOString(),
    };

    const insertRes = await locationsCol.insertOne(point);
    return NextResponse.json(
      { point: { ...point, _id: String(insertRes.insertedId) } },
      { status: 201 }
    );
  } catch (error) {
    console.error("Tracking POST error:", error);
    return NextResponse.json(
      { message: "Failed to record GPS point" },
      { status: 500 }
    );
  }
}
