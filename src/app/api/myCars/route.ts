import { NextRequest, NextResponse } from "next/server";
import { getCarsCollection } from "@/lib/mongodb";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const userEmail = searchParams.get("email");
    const sortBy = searchParams.get("sortBy") || "";
    const order = searchParams.get("order") === "desc" ? -1 : 1;

    if (!userEmail) {
      return NextResponse.json(
        { message: "Email query parameter is required" },
        { status: 400 }
      );
    }

    const query = { email: userEmail };
    const sortOptions: Record<string, 1 | -1> = {};
    if (sortBy) {
      sortOptions[sortBy] = order;
    }

    const carCollections = await getCarsCollection();
    const result = await carCollections.find(query).sort(sortOptions).toArray();

    return NextResponse.json(result);
  } catch (error) {
    console.error("Error fetching user cars:", error);
    return NextResponse.json(
      { message: "Failed to fetch user cars" },
      { status: 500 }
    );
  }
}
