import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { Reveal, SplitWords } from "@/components/motion/Reveal";

export default function CallToAction() {
  return (
    <section className="relative pb-28 sm:pb-36">
      <div className="container-lux">
        <Reveal>
          <div className="relative overflow-hidden rounded-[2rem] border border-gold-500/20 px-8 py-20 text-center sm:px-16 sm:py-28">
            <div
              aria-hidden
              className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgba(201,169,110,0.25),transparent_60%)]"
            />
            <div
              aria-hidden
              className="absolute -bottom-32 left-1/2 h-64 w-[700px] -translate-x-1/2 rounded-full bg-gold-500/20 blur-[100px]"
            />
            <div className="relative">
              <span className="eyebrow">Your keys are waiting</span>
              <h2 className="heading-xl mx-auto mt-6 max-w-4xl !text-5xl sm:!text-7xl">
                <SplitWords text="Your journey deserves" />{" "}
                <SplitWords text="more." delay={0.2} wordClassName="text-gold-gradient italic" />
              </h2>
              <p className="mx-auto mt-6 max-w-lg text-mist">
                Reserve in under a minute. Free delivery on your first booking.
              </p>
              <div className="mt-10 flex flex-wrap justify-center gap-3">
                <Link href="/availableCar" className="btn-gold">
                  Reserve your car <ArrowRight size={16} />
                </Link>
                <Link href="/addCar" className="btn-outline">
                  List your car
                </Link>
              </div>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
