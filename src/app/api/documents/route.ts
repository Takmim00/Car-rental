import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { requireAuth } from "@/lib/auth";
import { getDocumentsCollection } from "@/lib/mongodb";

const createDocSchema = z.object({
  docType: z.enum(["driving_licence", "passport", "other"]).default("driving_licence"),
  licenceNumber: z.string().min(4).max(60),
  expiryDate: z.string().min(4).max(40),
  publicId: z.string().min(3).max(260),
  format: z.string().max(20).optional(),
  resourceType: z.string().max(20).optional(),
});

export async function GET() {
  const { session, errorResponse } = await requireAuth();
  if (errorResponse) return errorResponse;

  try {
    const col = await getDocumentsCollection();
    const docs = await col
      .find({ userEmail: session.email })
      .sort({ _id: -1 })
      .toArray();

    return NextResponse.json({
      documents: docs.map((d) => ({ ...d, _id: String(d._id) })),
    });
  } catch (error) {
    console.error("Documents GET error:", error);
    return NextResponse.json(
      { message: "Failed to load documents" },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  const { session, errorResponse } = await requireAuth();
  if (errorResponse) return errorResponse;

  try {
    const body = await request.json();
    const parsed = createDocSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { message: "Invalid document metadata", issues: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const col = await getDocumentsCollection();
    const record = {
      userEmail: session.email,
      userUid: session.uid,
      docType: parsed.data.docType,
      licenceNumber: parsed.data.licenceNumber.trim(),
      expiryDate: parsed.data.expiryDate.trim(),
      publicId: parsed.data.publicId.trim(),
      format: parsed.data.format || "jpg",
      resourceType: parsed.data.resourceType || "image",
      verificationStatus: "pending" as const,
      createdAt: new Date().toISOString(),
    };

    const insertRes = await col.insertOne(record);
    return NextResponse.json(
      { document: { ...record, _id: String(insertRes.insertedId) } },
      { status: 201 }
    );
  } catch (error) {
    console.error("Documents POST error:", error);
    return NextResponse.json(
      { message: "Failed to save document record" },
      { status: 500 }
    );
  }
}
