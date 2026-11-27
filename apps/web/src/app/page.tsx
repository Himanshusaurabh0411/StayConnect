import * as React from "react";
import { HeroSection } from "@/components/home/hero-section";
import { CategoriesSection } from "@/components/home/categories-section";
import { FeaturedListings } from "@/components/home/featured-listings";
import { CommunityTrustSection } from "@/components/home/community-trust-section";
import { TrueCostWidget } from "@/components/home/true-cost-widget";
import { RoommateCta } from "@/components/home/roommate-cta";
import { PopularCities } from "@/components/home/popular-cities";
import { RevealOnScroll } from "@/components/ui/reveal-on-scroll";

export default function HomePage() {
  return (
    <div className="flex flex-col min-h-screen bg-[#FAF9F6]">
      <HeroSection />
      <CategoriesSection />
      <RevealOnScroll direction="up">
        <FeaturedListings />
      </RevealOnScroll>
      <CommunityTrustSection />
      <RevealOnScroll direction="up">
        <TrueCostWidget />
      </RevealOnScroll>
      <RevealOnScroll direction="up">
        <RoommateCta />
      </RevealOnScroll>
      <RevealOnScroll direction="up">
        <PopularCities />
      </RevealOnScroll>
    </div>
  );
}
