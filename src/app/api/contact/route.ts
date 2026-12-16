import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getDatabase } from "@/lib/mongodb";

const ContactSchema = z.object({
  name: z.string().trim().min(2, "Name must be at least 2 characters").max(120),
  email: z.string().trim().email("Please enter a valid email address").max(160),
  phone: z.string().trim().max(40).optional().default(""),
  topic: z
    .enum(["booking", "chauffeur", "corporate", "billing", "general"])
    .default("general"),
  message: z
    .string()
    .trim()
    .min(10, "Message must be at least 10 characters")
    .max(2000),
});

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const parsed = ContactSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          message: parsed.error.issues[0]?.message || "Invalid inquiry details",
        },
        { status: 400 }
      );
    }

    const db = await getDatabase();
    const ip =
      request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
      "unknown";
    const windowStart = new Date(Date.now() - 15 * 60 * 1000);

    const rateCol = db.collection("rateLimits");
    const recentCount = await rateCol.countDocuments({
      key: `contact:${ip}`,
      createdAt: { $gte: windowStart },
    });

    if (recentCount >= 5) {
      return NextResponse.json(
        { message: "Too many messages sent. Please wait 15 minutes." },
        { status: 429 }
      );
    }

    await rateCol.insertOne({
      key: `contact:${ip}`,
      createdAt: new Date(),
    });

    const ticketsCol = db.collection("supportTickets");
    const result = await ticketsCol.insertOne({
      ...parsed.data,
      status: "open",
      source: "web_contact",
      createdAt: new Date().toISOString(),
    });

    return NextResponse.json(
      {
        success: true,
        ticketId: String(result.insertedId),
        message: "Inquiry received by Carola Concierge.",
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Contact submission error:", error);
    return NextResponse.json(
      { message: "Unable to send inquiry right now. Please try WhatsApp." },
      { status: 500 }
    );
  }
}
