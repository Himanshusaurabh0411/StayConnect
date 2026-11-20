import * as React from "react";
import { HeroSection } from "@/components/home/hero-section";
import { CategoriesSection } from "@/components/home/categories-section";
import { FeaturedListings } from "@/components/home/featured-listings";
import { TrueCostWidget } from "@/components/home/true-cost-widget";
import { RoommateCta } from "@/components/home/roommate-cta";
import { PopularCities } from "@/components/home/popular-cities";

export default function HomePage() {
  return (
    <div className="flex flex-col min-h-screen bg-[#FAF9F6]">
      <HeroSection />
      <CategoriesSection />
      <FeaturedListings />
      <TrueCostWidget />
      <RoommateCta />
      <PopularCities />
    </div>
  );
}
