import { NextRequest, NextResponse } from "next/server";
import { requireAuth } from "@/lib/auth";
import { parsePrice } from "@/lib/format";
import { getCarsCollection } from "@/lib/mongodb";

function escapeRegex(input: string): string {
  return input.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

export async function GET(request: NextRequest) {
  const { session, errorResponse } = await requireAuth();
  if (errorResponse) return errorResponse;

  try {
    const { searchParams } = new URL(request.url);
    const requestedEmail = (searchParams.get("email") || "").trim().toLowerCase();
    const sortBy = searchParams.get("sortBy") || "";
    const order = searchParams.get("order") === "desc" ? -1 : 1;

    const targetEmail =
      session.role === "admin" && requestedEmail
        ? requestedEmail
        : session.email.toLowerCase();

    const emailRegex = new RegExp(`^${escapeRegex(targetEmail)}$`, "i");
    const query =
      session.role === "admin" && requestedEmail
        ? { email: { $regex: emailRegex } }
        : {
            $or: [{ email: { $regex: emailRegex } }, { ownerUid: session.uid }],
          };

    const sortOptions: Record<string, 1 | -1> = {};
    if (sortBy === "dateAdded") {
      sortOptions.dateAdded = order;
    }

    const carCollections = await getCarsCollection();
    const result = await carCollections.find(query).sort(sortOptions).toArray();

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
    console.error("Error fetching user cars:", error);
    return NextResponse.json(
      { message: "Failed to fetch user cars" },
      { status: 500 }
    );
  }
}
