import { normalizeCarImage, parsePrice } from "@/lib/format";
import type { Car, MaintenanceWindow } from "@/types";

const KNOWN_BRANDS = [
  "Audi",
  "BMW",
  "Mercedes",
  "Porsche",
  "Toyota",
  "Honda",
  "Volkswagen",
  "Tata",
  "Aston Martin",
  "Rolls-Royce",
  "Range Rover",
  "Tesla",
];

export function inferBrand(carModel?: string): string {
  const model = String(carModel || "").toLowerCase();
  if (model.includes("toyata")) return "Toyota";
  const found = KNOWN_BRANDS.find((b) => model.includes(b.toLowerCase()));
  return found || "Carola Atelier";
}

export function inferCategory(carModel?: string, carType?: string): string {
  if (carType && carType.trim()) return carType.trim();
  const model = String(carModel || "").toLowerCase();
  if (model.includes("suv") || model.includes("shooting brake")) {
    return "Executive SUV";
  }
  if (model.includes("coupe") || model.includes("gt")) {
    return "Grand Tourer";
  }
  if (model.includes("chauffeur")) return "Chauffeur";
  if (model.includes("electric") || model.includes("e-gt")) return "Electric";
  return "Sedan";
}

/**
 * Pure non-destructive normalizer for MongoDB car documents.
 * Preserves existing fields while supplying read-time defaults for smart filtering.
 */
export function normalizeCarRecord(doc: Record<string, unknown>): Car {
  const carModel = String(doc.carModel || "Carola Vehicle");
  const carType = doc.carType ? String(doc.carType) : undefined;
  const rawImages = Array.isArray(doc.images)
    ? doc.images.map((u) => normalizeCarImage(String(u)))
    : [];

  return {
    _id: String(doc._id),
    carModel,
    carType,
    brand: doc.brand ? String(doc.brand) : inferBrand(carModel),
    category: doc.category
      ? String(doc.category)
      : inferCategory(carModel, carType),
    seats: doc.seats ? Number(doc.seats) : 4,
    doors: doc.doors ? Number(doc.doors) : 4,
    fuel: doc.fuel ? String(doc.fuel) : "Petrol",
    transmission: doc.transmission ? String(doc.transmission) : "Automatic",
    year: doc.year ? Number(doc.year) : 2025,
    powerHp: doc.powerHp ? Number(doc.powerHp) : undefined,
    deposit: doc.deposit !== undefined ? Number(doc.deposit) : 400,
    dailyRentalPrice: parsePrice(doc.dailyRentalPrice as number | string),
    availability: String(doc.availability || "Available"),
    visibility: (doc.visibility as Car["visibility"]) || "active",
    status: (doc.status as Car["status"]) || "active",
    maintenanceWindows: Array.isArray(doc.maintenanceWindows)
      ? (doc.maintenanceWindows as MaintenanceWindow[])
      : [],
    ratingAvg: doc.ratingAvg !== undefined ? Number(doc.ratingAvg) : undefined,
    ratingCount:
      doc.ratingCount !== undefined ? Number(doc.ratingCount) : undefined,
    vehicleRegNumber: doc.vehicleRegNumber
      ? String(doc.vehicleRegNumber)
      : undefined,
    features: doc.features ? String(doc.features) : undefined,
    description: String(doc.description || ""),
    images:
      rawImages.length > 0 ? rawImages : ["/images/studio/gt-coupe-hero.jpg"],
    location: String(doc.location || "Dhaka Hub"),
    bookingCount: Number(doc.bookingCount || 0),
    name: doc.name ? String(doc.name) : null,
    email: doc.email ? String(doc.email) : null,
    ownerUid: doc.ownerUid ? String(doc.ownerUid) : null,
    dateAdded: String(doc.dateAdded || new Date().toISOString()),
    bookingStatus: doc.bookingStatus ? String(doc.bookingStatus) : undefined,
  };
}

/**
 * Checks whether [aStart, aEnd] overlaps [bStart, bEnd] using half-open/date comparison.
 */
export function intervalsOverlap(
  aStartMs: number,
  aEndMs: number,
  bStartMs: number,
  bEndMs: number
): boolean {
  return aStartMs < bEndMs && aEndMs > bStartMs;
}
