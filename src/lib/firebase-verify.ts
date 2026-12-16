import jwt from "jsonwebtoken";

const GOOGLE_CERTS_URL =
  "https://www.googleapis.com/robot/v1/metadata/x509/securetoken@system.gserviceaccount.com";

interface CertCache {
  certs: Record<string, string>;
  expiresAt: number;
}

const globalForCerts = globalThis as unknown as {
  _firebaseCertCache?: CertCache;
};

export interface VerifiedFirebaseUser {
  uid: string;
  email: string;
  name?: string;
  picture?: string;
}

async function getGooglePublicCerts(): Promise<Record<string, string>> {
  const now = Date.now();
  const cached = globalForCerts._firebaseCertCache;
  if (cached && cached.expiresAt > now) {
    return cached.certs;
  }

  const res = await fetch(GOOGLE_CERTS_URL, { cache: "no-store" });
  if (!res.ok) {
    throw new Error(`Failed to fetch Firebase public keys (${res.status})`);
  }

  const certs = (await res.json()) as Record<string, string>;
  const cacheControl = res.headers.get("cache-control") || "";
  const maxAgeMatch = cacheControl.match(/max-age=(\d+)/i);
  const maxAgeMs = maxAgeMatch ? Number(maxAgeMatch[1]) * 1000 : 3600 * 1000;

  globalForCerts._firebaseCertCache = {
    certs,
    expiresAt: now + maxAgeMs,
  };

  return certs;
}

/**
 * Cryptographically verifies a Firebase Auth ID token using Google's RS256 X.509 certificates.
 */
export async function verifyFirebaseIdToken(
  idToken: string
): Promise<VerifiedFirebaseUser | null> {
  try {
    if (!idToken || typeof idToken !== "string") return null;

    const projectId = process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID;
    if (!projectId) {
      throw new Error("Missing NEXT_PUBLIC_FIREBASE_PROJECT_ID");
    }

    const decodedHeader = jwt.decode(idToken, { complete: true });
    if (
      !decodedHeader ||
      typeof decodedHeader === "string" ||
      !decodedHeader.header?.kid
    ) {
      return null;
    }

    const certs = await getGooglePublicCerts();
    const cert = certs[decodedHeader.header.kid];
    if (!cert) {
      return null;
    }

    const payload = jwt.verify(idToken, cert, {
      algorithms: ["RS256"],
      audience: projectId,
      issuer: `https://securetoken.google.com/${projectId}`,
    }) as jwt.JwtPayload;

    if (!payload.sub || typeof payload.email !== "string" || !payload.email) {
      return null;
    }

    return {
      uid: payload.sub,
      email: payload.email.toLowerCase(),
      name: typeof payload.name === "string" ? payload.name : undefined,
      picture: typeof payload.picture === "string" ? payload.picture : undefined,
    };
  } catch {
    return null;
  }
}
