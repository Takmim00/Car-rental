import { NextRequest, NextResponse } from "next/server";
import {
  getAuthCookieOptions,
  signAuthToken,
  TOKEN_COOKIE_NAME,
} from "@/lib/auth";

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as { email?: string };
    if (!body?.email) {
      return NextResponse.json(
        { message: "Email is required" },
        { status: 400 }
      );
    }

    const token = signAuthToken({ email: body.email });
    const response = NextResponse.json({ success: true });
    response.cookies.set(TOKEN_COOKIE_NAME, token, getAuthCookieOptions(false));
    return response;
  } catch (error) {
    console.error("JWT error:", error);
    return NextResponse.json(
      { message: "Failed to generate token" },
      { status: 500 }
    );
  }
}
