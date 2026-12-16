const BRANDS = [
  "Rolls-Royce",
  "Bentley",
  "Lamborghini",
  "Ferrari",
  "Porsche",
  "Maybach",
  "Aston Martin",
  "McLaren",
  "Range Rover",
  "Tesla",
];

export default function BrandMarquee() {
  const items = [...BRANDS, ...BRANDS];
  return (
    <section className="relative border-y border-white/5 py-10" aria-label="Featured marques">
      <div className="pointer-events-none absolute inset-y-0 left-0 z-10 w-32 bg-gradient-to-r from-ink-950 to-transparent" />
      <div className="pointer-events-none absolute inset-y-0 right-0 z-10 w-32 bg-gradient-to-l from-ink-950 to-transparent" />
      <div className="flex overflow-hidden">
        <div className="flex shrink-0 animate-marquee items-center gap-16 pr-16">
          {items.map((brand, i) => (
            <span
              key={`${brand}-${i}`}
              className="flex items-center gap-16 whitespace-nowrap font-display text-3xl italic text-white/25 transition-colors hover:text-gold-300 sm:text-4xl"
            >
              {brand}
              <span className="h-1.5 w-1.5 rotate-45 bg-gold-500/50" />
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}
