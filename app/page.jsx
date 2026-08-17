import Hero from "@/components/home/Hero";
import StatsBanner from "@/components/home/StatsBanner";
import Categories from "@/components/home/Categories";
import BestSelling from "@/components/home/BestSelling";
import ValueProps from "@/components/home/ValueProps";
import ManufacturerGrid from "@/components/home/ManufacturerGrid";
import LinkColumns from "@/components/home/LinkColumns";
import CertBadges from "@/components/chrome/CertBadges";

export default function Home() {
  return (
    <>
      <Hero />
      <StatsBanner />
      <Categories />
      <ValueProps />
      <BestSelling />
      <ManufacturerGrid />
      <LinkColumns />
      <CertBadges />
    </>
  );
}
