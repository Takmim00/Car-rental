import jwt from "jsonwebtoken";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import type { JwtUserPayload, UserRole } from "@/types";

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
    expiresIn: "7d",
  });
}

export function getAuthCookieOptions(clear = false) {
  const isProd = process.env.NODE_ENV === "production";
  return {
    httpOnly: true,
    secure: isProd,
    sameSite: "lax" as const,
    path: "/",
    ...(clear ? { maxAge: 0 } : { maxAge: 60 * 60 * 24 * 7 }),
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
    return {
      uid: decoded.uid,
      email: decoded.email.toLowerCase(),
      role: decoded.role ?? "customer",
    };
  } catch {
    return null;
  }
}

export async function requireAuth(allowedRoles?: UserRole[]): Promise<
  | { session: Required<JwtUserPayload>; errorResponse: null }
  | { session: null; errorResponse: NextResponse }
> {
  const session = await verifyAuthToken();
  if (!session) {
    return {
      session: null,
      errorResponse: NextResponse.json(
        { message: "Unauthorized access" },
        { status: 401 }
      ),
    };
  }

  const role: UserRole = session.role ?? "customer";
  if (allowedRoles && !allowedRoles.includes(role)) {
    return {
      session: null,
      errorResponse: NextResponse.json(
        { message: "Forbidden: insufficient role permissions" },
        { status: 403 }
      ),
    };
  }

  return {
    session: {
      uid: session.uid ?? "",
      email: session.email,
      role,
    },
    errorResponse: null,
  };
}

export function isAdminEmail(email: string): boolean {
  const raw = process.env.ADMIN_EMAILS || "";
  if (!raw.trim()) return false;
  const list = raw
    .split(",")
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean);
  return list.includes(email.toLowerCase());
}
