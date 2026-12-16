import { NextRequest, NextResponse } from "next/server";
import { requireAuth } from "@/lib/auth";
import { parsePrice } from "@/lib/format";
import {
  getBookingsCollection,
  getCarsCollection,
  getPaymentsCollection,
  getUsersCollection,
} from "@/lib/mongodb";

function escapeCsvCell(val: unknown): string {
  const str = String(val ?? "");
  if (str.includes(",") || str.includes('"') || str.includes("\n")) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

function toCsv(headers: string[], rows: unknown[][]): string {
  return [
    headers.map(escapeCsvCell).join(","),
    ...rows.map((row) => row.map(escapeCsvCell).join(",")),
  ].join("\n");
}

export async function GET(request: NextRequest) {
  const { errorResponse } = await requireAuth(["admin"]);
  if (errorResponse) return errorResponse;

  const type = request.nextUrl.searchParams.get("type") || "bookings";

  try {
    let csv = "";
    const filename = `carola-${type}.csv`;

    if (type === "cars") {
      const col = await getCarsCollection();
      const cars = await col.find({}).toArray();
      csv = toCsv(
        ["ID", "Model", "Category", "DailyPriceUSD", "Location", "Availability", "Visibility", "Bookings"],
        cars.map((c) => [
          String(c._id),
          c.carModel,
          c.category || c.carType || "",
          parsePrice(c.dailyRentalPrice),
          c.location,
          c.availability,
          c.visibility || "active",
          c.bookingCount || 0,
        ])
      );
    } else if (type === "payments") {
      const col = await getPaymentsCollection();
      const payments = await col.find({}).toArray();
      csv = toCsv(
        ["ID", "BookingID", "BookingCode", "CustomerEmail", "Method", "AmountUSD", "Status", "CreatedAt"],
        payments.map((p) => [
          String(p._id),
          p.bookingId,
          p.bookingCode || "",
          p.userEmail,
          p.method,
          p.amount,
          p.status,
          p.createdAt,
        ])
      );
    } else if (type === "customers") {
      const col = await getUsersCollection();
      const users = await col.find({}).toArray();
      csv = toCsv(
        ["ID", "Email", "Name", "Role", "Phone", "CreatedAt"],
        users.map((u) => [
          String(u._id),
          u.email,
          u.displayName || "",
          u.role || "customer",
          u.phone || "",
          u.createdAt || "",
        ])
      );
    } else {
      const col = await getBookingsCollection();
      const bookings = await col.find({}).toArray();
      csv = toCsv(
        [
          "ID",
          "Code",
          "CustomerEmail",
          "Vehicle",
          "Pickup",
          "Return",
          "TimelineStatus",
          "PaymentMethod",
          "PaymentStatus",
          "TotalUSD",
        ],
        bookings.map((b) => [
          String(b._id),
          b.bookingCode || "",
          b.userEmail,
          b.carModel,
          b.pickupAt || b.startDate || "",
          b.returnAt || b.endDate || "",
          b.timelineStatus || b.status,
          b.paymentMethod || "cash",
          b.paymentStatus || "unpaid",
          typeof b.pricing?.totalAmount === "number"
            ? b.pricing.totalAmount
            : parsePrice(b.dailyRentalPrice),
        ])
      );
    }

    return new NextResponse(csv, {
      status: 200,
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": `attachment; filename="${filename}"`,
      },
    });
  } catch (error) {
    console.error("Admin export CSV error:", error);
    return NextResponse.json(
      { message: "Failed to generate CSV export" },
      { status: 500 }
    );
  }
}
