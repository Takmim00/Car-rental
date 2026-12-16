import crypto from "crypto";
import { ObjectId } from "mongodb";
import { NextResponse } from "next/server";
import { requireAuth } from "@/lib/auth";
import { getDocumentsCollection } from "@/lib/mongodb";

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { session, errorResponse } = await requireAuth();
  if (errorResponse) return errorResponse;

  try {
    const { id } = await context.params;
    if (!ObjectId.isValid(id)) {
      return NextResponse.json({ message: "Invalid document id" }, { status: 400 });
    }

    const col = await getDocumentsCollection();
    const doc = await col.findOne({ _id: new ObjectId(id) });
    if (!doc) {
      return NextResponse.json({ message: "Document not found" }, { status: 404 });
    }

    const isOwner =
      String(doc.userEmail || "").toLowerCase() === session.email.toLowerCase();
    const isAdmin = session.role === "admin";
    if (!isOwner && !isAdmin) {
      return NextResponse.json({ message: "Forbidden" }, { status: 403 });
    }

    const cloudName = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME?.trim();
    const apiSecret = process.env.CLOUDINARY_API_SECRET?.trim();
    if (!cloudName || !apiSecret) {
      return NextResponse.json(
        {
          message:
            "CLOUDINARY_API_SECRET is required to sign private document access URLs.",
        },
        { status: 503 }
      );
    }

    const publicId = String(doc.publicId);
    const resourceType = String(doc.resourceType || "image");
    const ext = doc.format ? `.${String(doc.format)}` : "";
    const pathToSign = `${publicId}${ext}`;

    const sha1Base64 = crypto
      .createHash("sha1")
      .update(`${pathToSign}${apiSecret}`)
      .digest("base64")
      .replace(/\+/g, "-")
      .replace(/\//g, "_")
      .slice(0, 8);

    const signedUrl = `https://res.cloudinary.com/${cloudName}/${resourceType}/authenticated/s--${sha1Base64}--/${pathToSign}`;
    return NextResponse.json({ url: signedUrl });
  } catch (error) {
    console.error("Document view GET error:", error);
    return NextResponse.json(
      { message: "Failed to authorize document view" },
      { status: 500 }
    );
  }
}
