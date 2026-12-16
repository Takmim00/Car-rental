import { NextRequest, NextResponse } from "next/server";
import { getCarsCollection } from "@/lib/mongodb";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const search = (searchParams.get("search") || "").trim();
    const carType = (searchParams.get("carType") || "").trim();
    const availableOnly = searchParams.get("availableOnly") === "true";
    const sortBy = searchParams.get("sortBy") || "";
    const order = searchParams.get("order") === "desc" ? -1 : 1;

    const conditions: Record<string, unknown>[] = [];

    if (search) {
      const regex = { $regex: search, $options: "i" };
      conditions.push({
        $or: [
          { carModel: regex },
          { carType: regex },
          { location: regex },
          { features: regex },
        ],
      });
    }

    if (carType && carType !== "All") {
      conditions.push({
        $or: [
          { carType: { $regex: `^${carType}$`, $options: "i" } },
          { carModel: { $regex: carType, $options: "i" } },
        ],
      });
    }

    if (availableOnly) {
      conditions.push({
        bookingCount: 0,
        availability: { $ne: "Unavailable" },
      });
    }

    const query = conditions.length > 0 ? { $and: conditions } : {};

    const sortOptions: Record<string, 1 | -1> = {};
    if (sortBy) {
      sortOptions[sortBy] = order;
    }

    const carCollections = await getCarsCollection();
    const result = await carCollections.find(query).sort(sortOptions).toArray();

    return NextResponse.json(result);
  } catch (error) {
    console.error("Error fetching cars:", error);
    return NextResponse.json(
      { message: "Failed to fetch cars" },
      { status: 500 }
    );
  }
}
