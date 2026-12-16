import { NextRequest, NextResponse } from "next/server";
import { parsePrice } from "@/lib/format";
import { getCarsCollection } from "@/lib/mongodb";

function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

const ALLOWED_SORT_FIELDS = new Set(["dateAdded", "dailyRentalPrice"]);

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const search = (searchParams.get("search") || "").trim();
    const location = (searchParams.get("location") || "").trim();
    const category = (searchParams.get("category") || "").trim();
    const availability = (searchParams.get("availability") || "").trim();
    const sortBy = (searchParams.get("sortBy") || "").trim();
    const order = searchParams.get("order") === "desc" ? -1 : 1;

    const filter: Record<string, unknown> = {
      visibility: { $nin: ["hidden", "archived"] },
    };

    if (search) {
      const safe = escapeRegex(search);
      filter.$or = [
        { carModel: { $regex: safe, $options: "i" } },
        { brand: { $regex: safe, $options: "i" } },
        { location: { $regex: safe, $options: "i" } },
      ];
    }

    if (location) {
      filter.location = { $regex: escapeRegex(location), $options: "i" };
    }

    if (category) {
      const safeCat = escapeRegex(category);
      filter.$and = [
        ...(Array.isArray(filter.$and) ? filter.$and : []),
        {
          $or: [
            { category: { $regex: safeCat, $options: "i" } },
            { carType: { $regex: safeCat, $options: "i" } },
          ],
        },
      ];
    }

    if (availability === "Available" || availability === "Unavailable") {
      filter.availability = availability;
    }

    const carCollections = await getCarsCollection();
    const sortOptions: Record<string, 1 | -1> = {};
    if (ALLOWED_SORT_FIELDS.has(sortBy) && sortBy !== "dailyRentalPrice") {
      sortOptions[sortBy] = order;
    } else if (!sortBy) {
      sortOptions.dateAdded = -1;
    }

    const result = await carCollections.find(filter).sort(sortOptions).toArray();

    // Existing DB docs store dailyRentalPrice as strings; sort numerically when requested.
    if (sortBy === "dailyRentalPrice") {
      result.sort((a, b) => {
        const diff =
          parsePrice(a.dailyRentalPrice as number | string) -
          parsePrice(b.dailyRentalPrice as number | string);
        return order === -1 ? -diff : diff;
      });
    }

    return NextResponse.json(result);
  } catch (error) {
    console.error("Error fetching cars:", error);
    return NextResponse.json(
      { message: "Failed to fetch cars" },
      { status: 500 }
    );
  }
}
