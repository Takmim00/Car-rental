import { NextRequest, NextResponse } from "next/server";
import { intervalsOverlap, normalizeCarRecord } from "@/lib/car-utils";
import { parsePrice } from "@/lib/format";
import { getBookingsCollection, getCarsCollection } from "@/lib/mongodb";

function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function parseBoundDate(value: string, endOfDay = false): Date | null {
  if (!value) return null;
  const isoCandidate =
    /^\d{4}-\d{2}-\d{2}$/.test(value) && endOfDay
      ? `${value}T23:59:59.999Z`
      : /^\d{4}-\d{2}-\d{2}$/.test(value)
        ? `${value}T00:00:00.000Z`
        : value;
  const parsed = new Date(isoCandidate);
  return Number.isNaN(parsed.getTime()) ? null : parsed;
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const search = (searchParams.get("search") || "").trim().toLowerCase();
    const brand = (searchParams.get("brand") || "").trim().toLowerCase();
    const category = (searchParams.get("category") || "").trim().toLowerCase();
    const fuel = (searchParams.get("fuel") || "").trim().toLowerCase();
    const transmission = (searchParams.get("transmission") || "")
      .trim()
      .toLowerCase();
    const location = (searchParams.get("location") || "").trim().toLowerCase();
    const availability = (searchParams.get("availability") || "").trim();
    const minSeats = Number(searchParams.get("minSeats") || 0);
    const minPrice = Number(searchParams.get("minPrice") || 0);
    const maxPrice = Number(searchParams.get("maxPrice") || 0);
    const pickupParam = (searchParams.get("pickup") || "").trim();
    const returnParam = (searchParams.get("return") || "").trim();
    const sortBy = (searchParams.get("sortBy") || "").trim();
    const order = searchParams.get("order") === "asc" ? 1 : -1;
    const paginate = searchParams.get("paginate") === "1";
    const page = Math.max(1, Number(searchParams.get("page") || 1));
    const limit = Math.min(50, Math.max(1, Number(searchParams.get("limit") || 9)));

    const mongoFilter: Record<string, unknown> = {
      visibility: { $nin: ["hidden", "archived"] },
    };

    if (search) {
      const safe = escapeRegex(search);
      mongoFilter.$or = [
        { carModel: { $regex: safe, $options: "i" } },
        { brand: { $regex: safe, $options: "i" } },
        { location: { $regex: safe, $options: "i" } },
      ];
    }

    if (availability === "Available" || availability === "Unavailable") {
      mongoFilter.availability = availability;
    }

    const carCollections = await getCarsCollection();
    const rawDocs = await carCollections.find(mongoFilter).toArray();

    // Check active booking overlaps if pickup & return dates are requested
    const pickupDate = parseBoundDate(pickupParam, false);
    const returnDate = parseBoundDate(returnParam, true);
    const bookedCarIds = new Set<string>();

    if (pickupDate && returnDate && pickupDate < returnDate) {
      const bookingCol = await getBookingsCollection();
      const activeBookings = await bookingCol
        .find({
          status: { $nin: ["Canceled", "cancelled"] },
          timelineStatus: { $ne: "cancelled" },
        })
        .project({ carId: 1, startDate: 1, endDate: 1, pickupAt: 1, returnAt: 1 })
        .toArray();

      const reqStartMs = pickupDate.getTime();
      const reqEndMs = returnDate.getTime();

      for (const b of activeBookings) {
        const bStart = new Date(String(b.pickupAt || b.startDate || ""));
        const bEnd = new Date(String(b.returnAt || b.endDate || ""));
        if (
          !Number.isNaN(bStart.getTime()) &&
          !Number.isNaN(bEnd.getTime()) &&
          intervalsOverlap(reqStartMs, reqEndMs, bStart.getTime(), bEnd.getTime())
        ) {
          bookedCarIds.add(String(b.carId));
        }
      }
    }

    let cars = rawDocs.map((doc) =>
      normalizeCarRecord(doc as Record<string, unknown>)
    );

    cars = cars.filter((car) => {
      if (brand && (car.brand || "").toLowerCase() !== brand) return false;
      if (category && !(car.category || "").toLowerCase().includes(category)) {
        return false;
      }
      if (fuel && (car.fuel || "").toLowerCase() !== fuel) return false;
      if (
        transmission &&
        !(car.transmission || "").toLowerCase().includes(transmission)
      ) {
        return false;
      }
      if (location && !car.location.toLowerCase().includes(location)) {
        return false;
      }
      if (minSeats > 0 && (car.seats || 4) < minSeats) return false;
      const rate = parsePrice(car.dailyRentalPrice);
      if (minPrice > 0 && rate < minPrice) return false;
      if (maxPrice > 0 && rate > maxPrice) return false;

      if (pickupDate && returnDate && pickupDate < returnDate) {
        if (String(car.availability).toLowerCase() === "unavailable") {
          return false;
        }
        if (car.status === "maintenance" || car.status === "retired") {
          return false;
        }
        if (bookedCarIds.has(car._id)) return false;

        const reqStartMs = pickupDate.getTime();
        const reqEndMs = returnDate.getTime();
        const hasMaint = (car.maintenanceWindows || []).some((mw) => {
          const mStart = new Date(mw.startDate).getTime();
          const mEnd = new Date(mw.endDate).getTime();
          return (
            !Number.isNaN(mStart) &&
            !Number.isNaN(mEnd) &&
            intervalsOverlap(reqStartMs, reqEndMs, mStart, mEnd)
          );
        });
        if (hasMaint) return false;
      }

      return true;
    });

    cars.sort((a, b) => {
      if (sortBy === "dailyRentalPrice") {
        const diff =
          parsePrice(a.dailyRentalPrice) - parsePrice(b.dailyRentalPrice);
        return order === 1 ? diff : -diff;
      }
      if (sortBy === "ratingAvg") {
        const diff = (a.ratingAvg || 0) - (b.ratingAvg || 0);
        return order === 1 ? diff : -diff;
      }
      const aTime = new Date(a.dateAdded).getTime() || 0;
      const bTime = new Date(b.dateAdded).getTime() || 0;
      return order === 1 ? aTime - bTime : bTime - aTime;
    });

    if (paginate) {
      const total = cars.length;
      const totalPages = Math.max(1, Math.ceil(total / limit));
      const safePage = Math.min(page, totalPages);
      const offset = (safePage - 1) * limit;
      return NextResponse.json({
        items: cars.slice(offset, offset + limit),
        total,
        page: safePage,
        limit,
        totalPages,
      });
    }

    return NextResponse.json(cars);
  } catch (error) {
    console.error("Error fetching cars:", error);
    return NextResponse.json(
      { message: "Failed to fetch cars" },
      { status: 500 }
    );
  }
}
