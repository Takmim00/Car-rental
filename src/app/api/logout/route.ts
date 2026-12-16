import { NextResponse } from "next/server";
import { getAuthCookieOptions, TOKEN_COOKIE_NAME } from "@/lib/auth";

export async function GET() {
  const response = NextResponse.json({ success: true });
  response.cookies.set(TOKEN_COOKIE_NAME, "", getAuthCookieOptions(true));
  return response;
}

export async function POST() {
  const response = NextResponse.json({ success: true });
  response.cookies.set(TOKEN_COOKIE_NAME, "", getAuthCookieOptions(true));
  return response;
}
