import Banner from "@/components/Banner";
import FeaturesSection from "@/components/FeaturesSection";
import RecentListing from "@/components/RecentListing";
import SpecialOffer from "@/components/SpecialOffer";
import WhyChooseUs from "@/components/WhyChooseUs";

export default function HomePage() {
  return (
    <div>
      <Banner />
      <WhyChooseUs />
      <RecentListing />
      <FeaturesSection />
      <SpecialOffer />
    </div>
  );
}
