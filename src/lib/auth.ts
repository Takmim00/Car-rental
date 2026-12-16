import jwt from "jsonwebtoken";
import { cookies } from "next/headers";
import type { JwtUserPayload } from "@/types";

export const TOKEN_COOKIE_NAME = "token";

function getSecretKey(): string {
  const secret = process.env.SECRET_KEY;
  if (!secret) {
    throw new Error("Missing SECRET_KEY in environment variables.");
  }
  return secret;
}

export function signAuthToken(payload: JwtUserPayload): string {
  return jwt.sign(payload, getSecretKey(), {
    expiresIn: "365d",
  });
}

export function getAuthCookieOptions(clear = false) {
  const isProd = process.env.NODE_ENV === "production";
  return {
    httpOnly: true,
    secure: isProd,
    sameSite: "lax" as const,
    path: "/",
    ...(clear ? { maxAge: 0 } : { maxAge: 60 * 60 * 24 * 365 }),
  };
}

export async function verifyAuthToken(): Promise<JwtUserPayload | null> {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get(TOKEN_COOKIE_NAME)?.value;
    if (!token) return null;

    const decoded = jwt.verify(token, getSecretKey()) as JwtUserPayload;
    if (!decoded || typeof decoded.email !== "string") {
      return null;
    }
    return decoded;
  } catch {
    return null;
  }
}
