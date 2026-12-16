import { ObjectId } from "mongodb";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import CarDetailView from "@/components/fleet/CarDetailView";
import type { CarCardVehicle } from "@/components/ui";
import { getCarsCollection } from "@/lib/mongodb";

export const dynamic = "force-dynamic";

interface PageProps {
  params: Promise<{ id: string }>;
}

async function getCarById(id: string): Promise<CarCardVehicle | null> {
  if (!ObjectId.isValid(id)) return null;
  try {
    const col = await getCarsCollection();
    const doc = await col.findOne({ _id: new ObjectId(id) });
    if (!doc) return null;
    return {
      _id: String(doc._id),
      carModel: String(doc.carModel || "Carola Vehicle"),
      carType: doc.carType ? String(doc.carType) : undefined,
      category: doc.category ? String(doc.category) : undefined,
      dailyRentalPrice: doc.dailyRentalPrice ?? 0,
      availability: String(doc.availability || "Available"),
      vehicleRegNumber: doc.vehicleRegNumber
        ? String(doc.vehicleRegNumber)
        : undefined,
      features: doc.features ? String(doc.features) : undefined,
      description: String(doc.description || ""),
      images: Array.isArray(doc.images) ? doc.images.map(String) : [],
      location: String(doc.location || "Dhaka Hub"),
      bookingCount: Number(doc.bookingCount || 0),
      dateAdded: String(doc.dateAdded || new Date().toISOString()),
    };
  } catch {
    return null;
  }
}

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { id } = await params;
  const car = await getCarById(id);
  if (!car) {
    return { title: "Vehicle Not Found | Carola" };
  }
  return {
    title: `${car.carModel} | Carola Fleet`,
    description:
      car.description ||
      `Reserve ${car.carModel} at ${car.location} with transparent daily USD pricing.`,
  };
}

export default async function FleetCarDetailsPage({ params }: PageProps) {
  const { id } = await params;
  const car = await getCarById(id);
  if (!car) {
    notFound();
  }
  return <CarDetailView car={car} />;
}
