"use client";

import { AnimatePresence, motion } from "motion/react";
import {
  ArrowRight,
  Calendar,
  CarFront,
  Gauge,
  MapPin,
  Search,
  ShieldCheck,
  Zap,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";
import { CAR_TYPES, cn, EASE_LUX } from "@/lib/utils";

interface FlagshipCar {
  id: string;
  tabLabel: string;
  category: string;
  name: string;
  tagline: string;
  image: string;
  sprint: string;
  power: string;
  price: number;
}

const FLAGSHIP_CARS: FlagshipCar[] = [
  {
    id: "amg",
    tabLabel: "01 · AMG GT R",
    category: "Track Coupe",
    name: "Mercedes-AMG GT R",
    tagline: "Handcrafted 4.0L V8 Biturbo with active aerodynamics.",
    image: "/images/hero-amg.jpg",
    sprint: "3.6s",
    power: "577 HP",
    price: 295,
  },
  {
    id: "porsche",
    tabLabel: "02 · Panamera",
    category: "Grand Tourer",
    name: "Porsche Panamera Turbo",
    tagline: "Twin-turbo executive grand tourer built for effortless velocity.",
    image: "/images/hero-porsche.jpg",
    sprint: "3.1s",
    power: "620 HP",
    price: 265,
  },
  {
    id: "rangerover",
    tabLabel: "03 · Range Rover",
    category: "Luxury SUV",
    name: "Range Rover Sport SVR",
    tagline: "Commanding presence paired with whisper-quiet cabin refinement.",
    image: "/images/showroom-interior.jpg",
    sprint: "4.3s",
    power: "575 HP",
    price: 240,
  },
];

export default function Hero() {
  const router = useRouter();
  const [activeIndex, setActiveIndex] = useState(0);
  const [location, setLocation] = useState("");
  const [carType, setCarType] = useState("All");
  const [pickupDate, setPickupDate] = useState<Date>(() => new Date());
  const [returnDate, setReturnDate] = useState<Date>(
    () => new Date(Date.now() + 2 * 24 * 60 * 60 * 1000)
  );

  const activeCar = FLAGSHIP_CARS[activeIndex];

  const handleQuickSearch = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (location.trim()) params.set("search", location.trim());
    if (carType !== "All") params.set("carType", carType);
    params.set("pickup", pickupDate.toISOString());
    params.set("return", returnDate.toISOString());
    router.push(`/availableCar?${params.toString()}`);
  };

  return (
    <section className="relative overflow-hidden border-b border-white/[0.06] bg-ink-950 pb-12 pt-[92px]">
      {/* Subtle studio ambient glow */}
      <div aria-hidden className="pointer-events-none absolute inset-0">
        <div className="absolute right-[8%] top-[12%] h-[420px] w-[520px] rounded-full bg-gold-400/[0.08] blur-[120px]" />
        <div className="absolute -left-24 bottom-12 h-[320px] w-[420px] rounded-full bg-gold-500/[0.05] blur-[120px]" />
      </div>

      <div className="container-lux relative">
        {/* Main Split Showcase */}
        <div className="grid items-center gap-10 py-6 lg:grid-cols-12 lg:gap-12 lg:py-10">
          {/* Left Copy & Telemetry */}
          <div className="lg:col-span-5">
            <span className="eyebrow">Signature Fleet · 2026</span>

            <h1 className="heading-xl mt-4">
              Drive Luxury.
              <br />
              <span className="text-gold-gradient">Elevate Every Mile.</span>
            </h1>

            <p className="mt-5 max-w-md text-sm leading-relaxed text-mist sm:text-base">
              {activeCar.tagline} Insured, detailed, and delivered directly to
              your terminal, residence, or hotel.
            </p>

            {/* Telemetry Bar */}
            <div className="mt-7 grid grid-cols-3 gap-3 rounded-2xl border border-white/[0.08] bg-ink-900/75 p-4">
              <div>
                <div className="flex items-center gap-1.5 text-[11px] uppercase tracking-wider text-mist">
                  <Zap size={12} className="text-gold-400" /> 0–100 km/h
                </div>
                <p className="mt-1 font-display text-xl font-bold text-ivory">
                  {activeCar.sprint}
                </p>
              </div>
              <div className="border-x border-white/[0.07] px-3">
                <div className="flex items-center gap-1.5 text-[11px] uppercase tracking-wider text-mist">
                  <Gauge size={12} className="text-gold-400" /> Output
                </div>
                <p className="mt-1 font-display text-xl font-bold text-ivory">
                  {activeCar.power}
                </p>
              </div>
              <div className="pl-2">
                <div className="text-[11px] uppercase tracking-wider text-mist">
                  Daily Rate
                </div>
                <p className="mt-1 font-display text-xl font-bold text-gold-300">
                  ${activeCar.price}
                </p>
              </div>
            </div>

            {/* Primary CTAs */}
            <div className="mt-7 flex flex-wrap items-center gap-3">
              <Link href="/availableCar" className="btn-gold">
                Explore Fleet <ArrowRight size={15} />
              </Link>
              <Link href="/services" className="btn-outline">
                Concierge Services
              </Link>
            </div>

            <div className="mt-6 flex items-center gap-5 text-xs text-mist">
              <span className="inline-flex items-center gap-1.5">
                <ShieldCheck size={14} className="text-gold-400" /> Full
                Insurance
              </span>
              <span className="h-1 w-1 rounded-full bg-white/20" />
              <span>Free Doorstep Delivery</span>
              <span className="h-1 w-1 rounded-full bg-white/20" />
              <span>24/7 Support</span>
            </div>
          </div>

          {/* Right Studio Visual Frame */}
          <div className="lg:col-span-7">
            <div className="relative overflow-hidden rounded-3xl border border-white/[0.09] bg-ink-900 shadow-[0_30px_90px_-30px_rgba(0,0,0,0.9)]">
              <div className="relative aspect-[16/10] w-full overflow-hidden">
                <AnimatePresence mode="wait">
                  <motion.img
                    key={activeCar.id}
                    src={activeCar.image}
                    alt={activeCar.name}
                    initial={{ opacity: 0, scale: 1.04 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.98 }}
                    transition={{ duration: 0.45, ease: EASE_LUX }}
                    className="h-full w-full object-cover"
                  />
                </AnimatePresence>

                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-ink-950 via-ink-950/15 to-transparent" />

                {/* Top-left Active Vehicle Badge */}
                <div className="absolute left-5 top-5 flex items-center gap-2 rounded-full border border-white/15 bg-ink-950/75 px-3.5 py-1.5 backdrop-blur-md">
                  <span className="h-2 w-2 rounded-full bg-emerald-400" />
                  <span className="text-[11px] font-semibold uppercase tracking-[0.18em] text-ivory">
                    {activeCar.category}
                  </span>
                </div>

                {/* Bottom Overlay Info + Switcher */}
                <div className="absolute inset-x-0 bottom-0 flex flex-col justify-between gap-4 p-5 sm:flex-row sm:items-end sm:p-6">
                  <div>
                    <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-gold-400">
                      Featured Flagship
                    </p>
                    <h2 className="mt-1 font-display text-2xl font-bold text-ivory sm:text-3xl">
                      {activeCar.name}
                    </h2>
                  </div>

                  {/* Interactive 3-Car Tabs */}
                  <div className="flex flex-wrap gap-1.5 rounded-xl border border-white/10 bg-ink-950/80 p-1 backdrop-blur-md">
                    {FLAGSHIP_CARS.map((item, idx) => (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => setActiveIndex(idx)}
                        className={cn(
                          "rounded-lg px-3 py-1.5 text-xs font-medium transition-all",
                          activeIndex === idx
                            ? "bg-gold-400 font-semibold text-ink-950"
                            : "text-mist hover:text-ivory"
                        )}
                      >
                        {item.tabLabel}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Anchored Quick-Booking Search Bar */}
        <form
          onSubmit={handleQuickSearch}
          className="glass-panel mt-4 grid gap-3 rounded-2xl p-3 sm:grid-cols-2 lg:grid-cols-12 lg:items-center lg:gap-2 lg:p-2.5"
        >
          {/* Location / Model */}
          <div className="flex items-center gap-3 rounded-xl bg-ink-950/60 px-3.5 py-2.5 lg:col-span-4">
            <MapPin size={16} className="shrink-0 text-gold-400" />
            <div className="min-w-0 flex-1">
              <label
                htmlFor="hero-location"
                className="block text-[10px] font-semibold uppercase tracking-[0.18em] text-mist"
              >
                Location or Model
              </label>
              <input
                id="hero-location"
                type="text"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="Dhaka, Porsche, BMW, SUV…"
                className="w-full bg-transparent text-sm text-ivory outline-none placeholder:text-mist/50"
              />
            </div>
          </div>

          {/* Pick-up Date */}
          <div className="flex items-center gap-3 rounded-xl bg-ink-950/60 px-3.5 py-2.5 lg:col-span-2">
            <Calendar size={16} className="shrink-0 text-gold-400" />
            <div className="min-w-0 flex-1">
              <span className="block text-[10px] font-semibold uppercase tracking-[0.18em] text-mist">
                Pick-up
              </span>
              <DatePicker
                selected={pickupDate}
                minDate={new Date()}
                onChange={(date: Date | null) => {
                  if (!date) return;
                  setPickupDate(date);
                  if (date >= returnDate) {
                    setReturnDate(new Date(date.getTime() + 24 * 60 * 60 * 1000));
                  }
                }}
                dateFormat="dd MMM yy"
                className="w-full bg-transparent text-sm text-ivory outline-none"
              />
            </div>
          </div>

          {/* Return Date */}
          <div className="flex items-center gap-3 rounded-xl bg-ink-950/60 px-3.5 py-2.5 lg:col-span-2">
            <Calendar size={16} className="shrink-0 text-gold-400" />
            <div className="min-w-0 flex-1">
              <span className="block text-[10px] font-semibold uppercase tracking-[0.18em] text-mist">
                Return
              </span>
              <DatePicker
                selected={returnDate}
                minDate={new Date(pickupDate.getTime() + 24 * 60 * 60 * 1000)}
                onChange={(date: Date | null) => {
                  if (date) setReturnDate(date);
                }}
                dateFormat="dd MMM yy"
                className="w-full bg-transparent text-sm text-ivory outline-none"
              />
            </div>
          </div>

          {/* Vehicle Class */}
          <div className="flex items-center gap-3 rounded-xl bg-ink-950/60 px-3.5 py-2.5 lg:col-span-2">
            <CarFront size={16} className="shrink-0 text-gold-400" />
            <div className="min-w-0 flex-1">
              <label
                htmlFor="hero-class"
                className="block text-[10px] font-semibold uppercase tracking-[0.18em] text-mist"
              >
                Class
              </label>
              <select
                id="hero-class"
                value={carType}
                onChange={(e) => setCarType(e.target.value)}
                className="w-full bg-transparent text-sm text-ivory outline-none"
              >
                <option value="All">All Classes</option>
                {CAR_TYPES.map((type) => (
                  <option key={type} value={type}>
                    {type}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Submit */}
          <div className="sm:col-span-2 lg:col-span-2">
            <button
              type="submit"
              className="btn-gold h-full w-full !rounded-xl !py-3.5 text-xs sm:text-sm"
            >
              <Search size={15} /> Search Cars
            </button>
          </div>
        </form>
      </div>
    </section>
  );
}
