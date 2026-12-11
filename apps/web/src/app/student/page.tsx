"use client";

import * as React from "react";
import { HeroSection } from "@/components/home/hero-section";
import { CategoriesSection } from "@/components/home/categories-section";
import { FeaturedListings } from "@/components/home/featured-listings";
import { CommunityTrustSection } from "@/components/home/community-trust-section";
import { TrueCostWidget } from "@/components/home/true-cost-widget";
import { RoommateCta } from "@/components/home/roommate-cta";
import { PopularCities } from "@/components/home/popular-cities";
import { setStoredViewRole } from "@/lib/view-role";

export default function StudentHomePage() {
  React.useEffect(() => {
    setStoredViewRole("student");
  }, []);

  return (
    <div className="flex flex-col min-h-screen bg-transparent">
      <HeroSection />
      <CategoriesSection />
      <FeaturedListings />
      <CommunityTrustSection />
      <TrueCostWidget />
      <RoommateCta />
      <PopularCities />
    </div>
  );
}
