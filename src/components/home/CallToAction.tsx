import { ArrowRight } from "lucide-react";
import Link from "next/link";

export default function CallToAction() {
  return (
    <section className="py-16 lg:py-20">
      <div className="container-lux">
        <div className="surface-card relative overflow-hidden border-gold-400/25 p-8 sm:p-12">
          <div
            aria-hidden
            className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-gold-400/15 blur-[90px]"
          />

          <div className="relative flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
            <div className="max-w-xl">
              <span className="eyebrow">Ready to drive</span>
              <h2 className="heading-lg mt-3">
                Your next vehicle is ready for handover.
              </h2>
              <p className="mt-3 text-sm text-mist sm:text-base">
                Reserve online in seconds or list your own luxury vehicle with
                verified Carola members.
              </p>
            </div>

            <div className="flex flex-wrap gap-3">
              <Link href="/availableCar" className="btn-gold">
                Browse Full Fleet <ArrowRight size={15} />
              </Link>
              <Link href="/addCar" className="btn-outline">
                List Your Car
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
