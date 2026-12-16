"use client";

import axios from "axios";
import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import CarCard, { CarCardSkeleton } from "@/components/cars/CarCard";
import { Reveal, SplitWords } from "@/components/motion/Reveal";
import type { Car } from "@/types";

export default function FeaturedFleet() {
  const [cars, setCars] = useState<Car[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    axios
      .get<Car[]>("/api/cars/limit")
      .then(({ data }) => setCars(data))
      .catch((err) => console.error("Error fetching featured cars:", err))
      .finally(() => setLoading(false));
  }, []);

  return (
    <section className="relative py-28 sm:py-36">
      <div className="container-lux">
        <div className="flex flex-col gap-8 md:flex-row md:items-end md:justify-between">
          <div className="max-w-2xl">
            <Reveal>
              <span className="eyebrow">The collection</span>
            </Reveal>
            <h2 className="heading-lg mt-5">
              <SplitWords text="Newest arrivals" />
              <br />
              <SplitWords text="to our garage." delay={0.15} wordClassName="italic text-mist" />
            </h2>
          </div>
          <Reveal delay={0.2}>
            <Link href="/availableCar" className="btn-outline">
              Explore the full fleet <ArrowRight size={16} />
            </Link>
          </Reveal>
        </div>

        <div className="mt-16 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {loading
            ? Array.from({ length: 6 }).map((_, i) => <CarCardSkeleton key={i} />)
            : cars.map((car, i) => <CarCard key={car._id} car={car} index={i} />)}
        </div>

        {!loading && cars.length === 0 && (
          <p className="mt-16 text-center text-mist">
            Our garage is being restocked. Check back shortly.
          </p>
        )}
      </div>
    </section>
  );
}
