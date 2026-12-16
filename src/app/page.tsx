import BrandMarquee from "@/components/home/BrandMarquee";
import CallToAction from "@/components/home/CallToAction";
import Experience from "@/components/home/Experience";
import FeaturedFleet from "@/components/home/FeaturedFleet";
import Hero from "@/components/home/Hero";
import Process from "@/components/home/Process";
import Showcase from "@/components/home/Showcase";
import Testimonials from "@/components/home/Testimonials";

export default function HomePage() {
  return (
    <>
      <Hero />
      <BrandMarquee />
      <FeaturedFleet />
      <Experience />
      <Showcase />
      <Process />
      <Testimonials />
      <CallToAction />
    </>
  );
}
