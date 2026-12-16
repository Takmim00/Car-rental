import BrandMarquee from "@/components/home/BrandMarquee";
import CallToAction from "@/components/home/CallToAction";
import CategoryShowcase from "@/components/home/CategoryShowcase";
import Experience from "@/components/home/Experience";
import FeaturedFleet from "@/components/home/FeaturedFleet";
import Hero from "@/components/home/Hero";
import Testimonials from "@/components/home/Testimonials";

export default function HomePage() {
  return (
    <>
      <Hero />
      <BrandMarquee />
      <CategoryShowcase />
      <FeaturedFleet />
      <Experience />
      <Testimonials />
      <CallToAction />
    </>
  );
}
