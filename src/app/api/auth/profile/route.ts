import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { requireAuth } from "@/lib/auth";
import { getUsersCollection } from "@/lib/mongodb";

const ProfilePatchSchema = z.object({
  name: z.string().trim().min(2).max(120).optional(),
  phone: z.string().trim().max(40).optional(),
  photoURL: z.string().trim().url().or(z.literal("")).optional(),
});

export async function GET() {
  const { session, errorResponse } = await requireAuth();
  if (errorResponse) return errorResponse;

  try {
    const usersCol = await getUsersCollection();
    const userDoc = await usersCol.findOne({ email: session.email });
    return NextResponse.json({
      uid: session.uid,
      email: session.email,
      displayName: (userDoc?.name as string) || null,
      photoURL: (userDoc?.photoURL as string) || null,
      phone: (userDoc?.phone as string) || "",
      role: (userDoc?.role as string) || session.role,
      savedCarIds: Array.isArray(userDoc?.savedCarIds)
        ? userDoc.savedCarIds
        : [],
    });
  } catch (error) {
    console.error("Profile fetch error:", error);
    return NextResponse.json(
      { message: "Failed to load profile" },
      { status: 500 }
    );
  }
}

export async function PATCH(request: NextRequest) {
  const { session, errorResponse } = await requireAuth();
  if (errorResponse) return errorResponse;

  try {
    const body = await request.json();
    const parsed = ProfilePatchSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { message: parsed.error.issues[0]?.message || "Invalid profile input" },
        { status: 400 }
      );
    }

    const updateFields: Record<string, string> = {
      updatedAt: new Date().toISOString(),
    };
    if (parsed.data.name !== undefined) updateFields.name = parsed.data.name;
    if (parsed.data.phone !== undefined) updateFields.phone = parsed.data.phone;
    if (parsed.data.photoURL !== undefined)
      updateFields.photoURL = parsed.data.photoURL;

    const usersCol = await getUsersCollection();
    await usersCol.updateOne(
      { email: session.email },
      { $set: updateFields },
      { upsert: true }
    );

    const updated = await usersCol.findOne({ email: session.email });
    return NextResponse.json({
      uid: session.uid,
      email: session.email,
      displayName: (updated?.name as string) || null,
      photoURL: (updated?.photoURL as string) || null,
      phone: (updated?.phone as string) || "",
      role: (updated?.role as string) || session.role,
      savedCarIds: Array.isArray(updated?.savedCarIds)
        ? updated.savedCarIds
        : [],
    });
  } catch (error) {
    console.error("Profile update error:", error);
    return NextResponse.json(
      { message: "Failed to update profile" },
      { status: 500 }
    );
  }
}
