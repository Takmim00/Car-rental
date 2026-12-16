import type { Car } from "@/types";

export const EASE_LUX = [0.22, 1, 0.36, 1] as const;

export const FALLBACK_CAR_IMAGE = "/images/hero-porsche.jpg";

export const CAR_TYPES = [
  "Luxury",
  "Sports",
  "SUV",
  "Sedan",
  "Convertible",
  "Electric",
] as const;

export const CAR_FEATURES = [
  "GPS",
  "AC",
  "Bluetooth",
  "Leather Seats",
  "Sunroof",
  "Heated Seats",
  "Premium Audio",
  "Autopilot",
  "Chauffeur Ready",
  "Apple CarPlay",
] as const;

export function cn(...classes: Array<string | false | null | undefined>): string {
  return classes.filter(Boolean).join(" ");
}

export function normalizeImageUrl(url?: string | null): string {
  if (!url || typeof url !== "string" || !url.trim()) {
    return FALLBACK_CAR_IMAGE;
  }
  const trimmed = url.trim();
  if (trimmed.startsWith("http://res.cloudinary.com")) {
    return trimmed.replace("http://", "https://");
  }
  return trimmed;
}

export function isCarAvailable(
  car: Pick<Car, "bookingCount" | "availability">
): boolean {
  return (car.bookingCount ?? 0) === 0 && car.availability !== "Unavailable";
}

export function formatPrice(value: number | string | undefined): string {
  const n = Number(value) || 0;
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(n);
}

export function parseFeatures(features?: string): string[] {
  if (!features) return [];
  return features
    .split(",")
    .map((f) => f.trim())
    .filter(Boolean);
}

export function daysBetween(start: Date, end: Date): number {
  const ms = end.getTime() - start.getTime();
  return Math.max(1, Math.ceil(ms / (1000 * 60 * 60 * 24)));
}

export function formatDate(value?: string | Date): string {
  if (!value) return "—";
  const d = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(d.getTime())) return typeof value === "string" ? value : "—";
  return d.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

export function initials(name?: string | null, email?: string | null): string {
  const source = name || email || "?";
  return source
    .split(/[\s@.]+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((s) => s[0]?.toUpperCase())
    .join("");
}
