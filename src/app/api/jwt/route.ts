import { NextRequest, NextResponse } from "next/server";
import {
  getAuthCookieOptions,
  isAdminEmail,
  signAuthToken,
  TOKEN_COOKIE_NAME,
} from "@/lib/auth";
import { verifyFirebaseIdToken } from "@/lib/firebase-verify";
import { getUsersCollection } from "@/lib/mongodb";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";
import type { UserRole } from "@/types";

export async function POST(request: NextRequest) {
  try {
    const ip = getClientIp(request.headers);
    const rate = await checkRateLimit(`jwt:${ip}`, 20, 15 * 60 * 1000);
    if (!rate.allowed) {
      return NextResponse.json(
        { message: "Too many sign-in attempts. Please wait." },
        { status: 429 }
      );
    }

    const body = (await request.json()) as { idToken?: string };
    if (!body?.idToken || typeof body.idToken !== "string") {
      return NextResponse.json(
        { message: "Valid Firebase idToken is required" },
        { status: 401 }
      );
    }

    const verified = await verifyFirebaseIdToken(body.idToken);
    if (!verified) {
      return NextResponse.json(
        { message: "Invalid or expired Firebase authentication token" },
        { status: 401 }
      );
    }

    const usersCol = await getUsersCollection();
    const existing = await usersCol.findOne({ email: verified.email });

    let role: UserRole = (existing?.role as UserRole) || "customer";
    if (isAdminEmail(verified.email)) {
      role = "admin";
    }

    const now = new Date().toISOString();
    await usersCol.updateOne(
      { email: verified.email },
      {
        $set: {
          uid: verified.uid,
          email: verified.email,
          role,
          updatedAt: now,
          ...(verified.name && !existing?.name ? { name: verified.name } : {}),
          ...(verified.picture && !existing?.photoURL
            ? { photoURL: verified.picture }
            : {}),
        },
        $setOnInsert: {
          savedCarIds: [],
          phone: "",
          createdAt: now,
        },
      },
      { upsert: true }
    );

    const freshUser = await usersCol.findOne({ email: verified.email });

    const token = signAuthToken({
      uid: verified.uid,
      email: verified.email,
      role,
    });

    const response = NextResponse.json({
      success: true,
      user: {
        uid: verified.uid,
        email: verified.email,
        displayName: (freshUser?.name as string) || verified.name || null,
        photoURL:
          (freshUser?.photoURL as string) || verified.picture || null,
        role,
        phone: (freshUser?.phone as string) || "",
        savedCarIds: Array.isArray(freshUser?.savedCarIds)
          ? (freshUser.savedCarIds as string[])
          : [],
      },
    });
    response.cookies.set(TOKEN_COOKIE_NAME, token, getAuthCookieOptions(false));
    return response;
  } catch (error) {
    console.error("JWT auth error:", error);
    return NextResponse.json(
      { message: "Authentication verification failed" },
      { status: 500 }
    );
  }
}
