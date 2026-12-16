import type { Metadata } from "next";
import { Suspense } from "react";
import FleetCatalog from "@/components/fleet/FleetCatalog";
import { CarCardSkeleton } from "@/components/ui";

export const metadata: Metadata = {
  title: "Available Fleet | Carola",
  description:
    "Browse Carola's inspected fleet by hub, availability, and daily USD rate with instant calendar locking.",
};

export default function FleetPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-[1440px] border-x border-hairline px-4 py-12 sm:px-8">
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, idx) => (
              <CarCardSkeleton key={idx} />
            ))}
          </div>
        </div>
      }
    >
      <FleetCatalog />
    </Suspense>
  );
}
