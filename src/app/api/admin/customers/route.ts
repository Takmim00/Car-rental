import { ObjectId } from "mongodb";
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { requireAuth } from "@/lib/auth";
import {
  getBookingsCollection,
  getDocumentsCollection,
  getUsersCollection,
} from "@/lib/mongodb";

const patchCustomerSchema = z.discriminatedUnion("action", [
  z.object({
    action: z.literal("setRole"),
    email: z.string().email(),
    role: z.enum(["customer", "admin", "driver", "host"]),
  }),
  z.object({
    action: z.literal("verifyDocument"),
    documentId: z.string().min(1),
    verificationStatus: z.enum(["pending", "verified", "rejected"]),
  }),
]);

export async function GET() {
  const { errorResponse } = await requireAuth(["admin"]);
  if (errorResponse) return errorResponse;

  try {
    const [usersCol, bookingsCol, docsCol] = await Promise.all([
      getUsersCollection(),
      getBookingsCollection(),
      getDocumentsCollection(),
    ]);

    const [users, bookings, documents] = await Promise.all([
      usersCol.find({}).sort({ _id: -1 }).toArray(),
      bookingsCol.find({}).project({ userEmail: 1 }).toArray(),
      docsCol.find({}).sort({ _id: -1 }).toArray(),
    ]);

    const bookingCounts = new Map<string, number>();
    for (const b of bookings) {
      const email = String(b.userEmail || "").toLowerCase();
      bookingCounts.set(email, (bookingCounts.get(email) || 0) + 1);
    }

    return NextResponse.json({
      customers: users.map((u) => ({
        ...u,
        _id: String(u._id),
        bookingsCount:
          bookingCounts.get(String(u.email || "").toLowerCase()) || 0,
      })),
      documents: documents.map((d) => ({ ...d, _id: String(d._id) })),
    });
  } catch (error) {
    console.error("Admin customers GET error:", error);
    return NextResponse.json(
      { message: "Failed to load customers" },
      { status: 500 }
    );
  }
}

export async function PATCH(request: NextRequest) {
  const { errorResponse } = await requireAuth(["admin"]);
  if (errorResponse) return errorResponse;

  try {
    const body = await request.json();
    const parsed = patchCustomerSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { message: "Invalid customer update payload" },
        { status: 400 }
      );
    }

    if (parsed.data.action === "setRole") {
      const usersCol = await getUsersCollection();
      await usersCol.updateOne(
        { email: parsed.data.email.toLowerCase() },
        {
          $set: {
            role: parsed.data.role,
            updatedAt: new Date().toISOString(),
          },
        }
      );
      return NextResponse.json({ ok: true });
    }

    if (!ObjectId.isValid(parsed.data.documentId)) {
      return NextResponse.json(
        { message: "Invalid document id" },
        { status: 400 }
      );
    }
    const docsCol = await getDocumentsCollection();
    await docsCol.updateOne(
      { _id: new ObjectId(parsed.data.documentId) },
      { $set: { verificationStatus: parsed.data.verificationStatus } }
    );
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("Admin customers PATCH error:", error);
    return NextResponse.json(
      { message: "Failed to update customer" },
      { status: 500 }
    );
  }
}
