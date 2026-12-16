import { ArrowRight } from "lucide-react";
import Link from "next/link";

export default function NotFound() {
  return (
    <div className="relative flex min-h-[85vh] flex-col items-center justify-center px-6 pt-28 text-center">
      <div
        aria-hidden
        className="pointer-events-none absolute top-1/3 h-80 w-[640px] rounded-full bg-gold-500/10 blur-[120px]"
      />
      <span className="eyebrow relative">Route not found</span>
      <h1 className="relative mt-4 font-display text-[7rem] font-extrabold leading-none text-gold-gradient sm:text-[10rem]">
        404
      </h1>
      <p className="relative mt-4 max-w-md text-sm leading-relaxed text-mist sm:text-base">
        The road you are looking for does not exist. Return to the lounge or
        explore our curated fleet.
      </p>
      <div className="relative mt-10 flex flex-wrap justify-center gap-3">
        <Link href="/" className="btn-gold">
          Return home <ArrowRight size={16} />
        </Link>
        <Link href="/availableCar" className="btn-outline">
          Explore fleet
        </Link>
      </div>
    </div>
  );
}
