import { ArrowUpRight } from "lucide-react";
import Link from "next/link";

const CATEGORIES = [
  {
    title: "Supercars & Coupes",
    carType: "Sports",
    startingAt: "$149",
    count: "Track-bred performance",
    image: "/images/hero-lambo.jpg",
  },
  {
    title: "Luxury SUVs",
    carType: "SUV",
    startingAt: "$159",
    count: "All-terrain prestige",
    image: "/images/showroom-interior.jpg",
  },
  {
    title: "Executive Sedans",
    carType: "Sedan",
    startingAt: "$89",
    count: "Chauffeur-grade comfort",
    image: "/images/cat-sedan.jpg",
  },
  {
    title: "Electric & Hybrid",
    carType: "Electric",
    startingAt: "$129",
    count: "Zero-emission velocity",
    image: "/images/cat-electric.jpg",
  },
];

export default function CategoryShowcase() {
  return (
    <section className="py-16 lg:py-20">
      <div className="container-lux">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <span className="eyebrow">Browse by class</span>
            <h2 className="heading-lg mt-3">Curated vehicle categories</h2>
          </div>
          <Link
            href="/availableCar"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-gold-300 transition-colors hover:text-gold-200"
          >
            View all classes <ArrowUpRight size={15} />
          </Link>
        </div>

        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {CATEGORIES.map((cat) => (
            <Link
              key={cat.title}
              href={`/availableCar?carType=${encodeURIComponent(cat.carType)}`}
              className="surface-card group relative overflow-hidden transition-colors duration-300 hover:border-gold-400/45"
            >
              <div className="relative aspect-[16/10] overflow-hidden">
                <img
                  src={cat.image}
                  alt={cat.title}
                  loading="lazy"
                  className="h-full w-full object-cover transition-transform duration-700 ease-lux group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-ink-900 via-ink-900/20 to-transparent" />
                <span className="absolute right-3 top-3 flex h-8 w-8 items-center justify-center rounded-lg border border-white/15 bg-ink-950/70 text-ivory backdrop-blur-md transition-colors group-hover:border-gold-400 group-hover:bg-gold-400 group-hover:text-ink-950">
                  <ArrowUpRight size={15} />
                </span>
              </div>
              <div className="p-5">
                <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-gold-400">
                  From {cat.startingAt} / day
                </p>
                <h3 className="mt-1.5 font-display text-lg font-bold text-ivory">
                  {cat.title}
                </h3>
                <p className="mt-1 text-xs text-mist">{cat.count}</p>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
