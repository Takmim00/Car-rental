const BRANDS = [
  "Porsche",
  "Mercedes-AMG",
  "BMW M",
  "Audi Sport",
  "Lamborghini",
  "Range Rover",
  "Rolls-Royce",
  "Bentley",
  "Tesla",
];

export default function BrandMarquee() {
  const items = [...BRANDS, ...BRANDS];
  return (
    <section
      className="relative border-b border-white/[0.06] bg-ink-950 py-5"
      aria-label="Featured automotive marques"
    >
      <div className="pointer-events-none absolute inset-y-0 left-0 z-10 w-24 bg-gradient-to-r from-ink-950 to-transparent" />
      <div className="pointer-events-none absolute inset-y-0 right-0 z-10 w-24 bg-gradient-to-l from-ink-950 to-transparent" />
      <div className="flex overflow-hidden">
        <div className="flex shrink-0 animate-marquee items-center gap-12 pr-12">
          {items.map((brand, i) => (
            <span
              key={`${brand}-${i}`}
              className="flex items-center gap-12 whitespace-nowrap font-display text-sm font-semibold uppercase tracking-[0.28em] text-mist/55 transition-colors hover:text-gold-300"
            >
              {brand}
              <span className="h-1 w-1 rounded-full bg-gold-400/50" />
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}
