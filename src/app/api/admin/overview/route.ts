import { format, subMonths } from "date-fns";
import { NextResponse } from "next/server";
import { requireAuth } from "@/lib/auth";
import { parsePrice } from "@/lib/format";
import {
  getBookingsCollection,
  getCarsCollection,
  getPaymentsCollection,
  getUsersCollection,
} from "@/lib/mongodb";

export async function GET() {
  const { errorResponse } = await requireAuth(["admin"]);
  if (errorResponse) return errorResponse;

  try {
    const [carsCol, bookingsCol, usersCol, paymentsCol] = await Promise.all([
      getCarsCollection(),
      getBookingsCollection(),
      getUsersCollection(),
      getPaymentsCollection(),
    ]);

    const [cars, bookings, userCount, payments] = await Promise.all([
      carsCol.find({}).toArray(),
      bookingsCol.find({}).toArray(),
      usersCol.countDocuments(),
      paymentsCol.find({}).toArray(),
    ]);

    let totalRevenue = 0;
    const statusBuckets: Record<string, number> = {
      requested: 0,
      confirmed: 0,
      picked_up: 0,
      on_trip: 0,
      returned: 0,
      completed: 0,
      cancelled: 0,
    };

    const now = new Date();
    const monthlyMap = new Map<
      string,
      { label: string; revenue: number; bookings: number }
    >();
    for (let i = 5; i >= 0; i -= 1) {
      const d = subMonths(now, i);
      const key = format(d, "yyyy-MM");
      monthlyMap.set(key, {
        label: format(d, "MMM yy"),
        revenue: 0,
        bookings: 0,
      });
    }

    let activeTrips = 0;
    const utilisedVehicleIds = new Set<string>();

    for (const b of bookings) {
      const tStatus = String(
        b.timelineStatus || b.status || "confirmed"
      ).toLowerCase();
      const normalizedStatus =
        tStatus === "canceled" ? "cancelled" : tStatus;
      statusBuckets[normalizedStatus] =
        (statusBuckets[normalizedStatus] || 0) + 1;

      if (normalizedStatus === "picked_up" || normalizedStatus === "on_trip") {
        activeTrips += 1;
      }
      if (normalizedStatus !== "cancelled") {
        utilisedVehicleIds.add(String(b.carId));
      }

      const amount =
        typeof b.pricing?.totalAmount === "number"
          ? b.pricing.totalAmount
          : parsePrice(b.dailyRentalPrice);

      if (normalizedStatus !== "cancelled" && b.paymentStatus !== "refunded") {
        totalRevenue += amount;
      }

      const dateStr = String(b.createdAt || b.startDate || "");
      const parsed = new Date(dateStr);
      if (!Number.isNaN(parsed.getTime())) {
        const key = format(parsed, "yyyy-MM");
        const bucket = monthlyMap.get(key);
        if (bucket && normalizedStatus !== "cancelled") {
          bucket.revenue = Math.round((bucket.revenue + amount) * 100) / 100;
          bucket.bookings += 1;
        }
      }
    }

    const totalCars = cars.length;
    const fleetUtilisationPct =
      totalCars > 0
        ? Math.round((utilisedVehicleIds.size / totalCars) * 100)
        : 0;

    return NextResponse.json({
      kpis: {
        totalRevenue: Math.round(totalRevenue * 100) / 100,
        totalBookings: bookings.length,
        totalCars,
        totalCustomers: userCount,
        activeTrips,
        fleetUtilisationPct,
        paidTransactions: payments.filter((p) => p.status === "paid").length,
      },
      monthlyRevenue: Array.from(monthlyMap.values()),
      statusBreakdown: statusBuckets,
    });
  } catch (error) {
    console.error("Admin overview error:", error);
    return NextResponse.json(
      { message: "Failed to build admin overview" },
      { status: 500 }
    );
  }
}
