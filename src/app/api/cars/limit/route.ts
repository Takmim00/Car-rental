import { NextResponse } from "next/server";
import { getCarsCollection } from "@/lib/mongodb";

export async function GET() {
  try {
    const carCollections = await getCarsCollection();
    const result = await carCollections.find().limit(6).toArray();
    return NextResponse.json(result);
  } catch (error) {
    console.error("Error fetching limited cars:", error);
    return NextResponse.json(
      { message: "Failed to fetch cars" },
      { status: 500 }
    );
  }
}
