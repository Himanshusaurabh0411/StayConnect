"use client";

import * as React from "react";
import Link from "next/link";
import { ArrowRight, ShieldCheck, Flame, Sparkles } from "lucide-react";
import { PropertyCard } from "@/components/property/property-card";
import { StayQuickViewModal } from "@/components/property/stay-quick-view-modal";
import { OwnerConnectModal } from "@/components/property/owner-connect-modal";
import { DEMO_PROPERTIES } from "@/data/demo-data";
import { Button } from "@/components/ui/button";
import type { PropertyCardData } from "@/data/types";

const TABS = [
  { id: "all", label: "All Stays" },
  { id: "pg_hostel", label: "PG & Hostels" },
  { id: "flat", label: "Flats & 1/2BHK" },
  { id: "coliving", label: "Co-living" },
];

export function FeaturedListings() {
  const [activeTab, setActiveTab] = React.useState("all");
  const [quickViewProperty, setQuickViewProperty] = React.useState<PropertyCardData | null>(null);
  const [connectModalProperty, setConnectModalProperty] = React.useState<PropertyCardData | null>(null);

  const filteredProperties = React.useMemo(() => {
    if (activeTab === "all") return DEMO_PROPERTIES.slice(0, 6);
    if (activeTab === "pg_hostel") {
      return DEMO_PROPERTIES.filter(
        (p) => p.type === "pg" || p.type === "hostel"
      );
    }
    if (activeTab === "flat") {
      return DEMO_PROPERTIES.filter((p) => p.type === "flat");
    }
    if (activeTab === "coliving") {
      return DEMO_PROPERTIES.filter((p) => p.type === "coliving");
    }
    return DEMO_PROPERTIES.slice(0, 6);
  }, [activeTab]);

  return (
    <section className="section bg-[#F7F6F1] border-b border-[#E5E7EB] py-14">
      <div className="container-app">
        {/* Section Header */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between mb-8 gap-6">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 rounded-full bg-[#E7F0E8] border border-[#C8DEC9] px-3 py-1 text-xs font-bold text-[#164E3B]">
              <ShieldCheck className="h-3.5 w-3.5 text-[#164E3B]" />
              <span>DIRECT OWNER INVENTORY</span>
              <span className="text-[#6B7280]">•</span>
              <span className="text-[#164E3B] flex items-center gap-1 font-extrabold">
                100% Zero Brokerage
              </span>
            </div>
            <h2 className="section-heading text-[#202520]">
              Featured &amp; recently added stays
            </h2>
            <p className="section-subheading text-[#6B7280] max-w-2xl">
              Independently verified student and professional accommodations. High-res architectural photography, transparent deposits, and direct contact numbers.
            </p>
          </div>

          {/* Category Tabs & View All Button */}
          <div className="flex flex-wrap items-center gap-2 sm:gap-3">
            <div className="inline-flex rounded-xl bg-white p-1 border border-[#E5E7EB] shadow-2xs">
              {TABS.map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  type="button"
                  className={`rounded-lg px-3 py-1.5 text-xs font-bold transition-all ${
                    activeTab === tab.id
                      ? "bg-[#164E3B] text-white shadow-2xs"
                      : "text-[#6B7280] hover:text-[#202520] hover:bg-[#F7F6F1]"
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <Button
              variant="outline"
              size="sm"
              asChild
              className="hidden sm:inline-flex text-xs font-bold border-[#E5E7EB] bg-white hover:bg-[#F7F6F1] text-[#202520] shadow-2xs"
            >
              <Link href="/properties">
                View All Stays
                <ArrowRight className="ml-1.5 h-3.5 w-3.5" />
              </Link>
            </Button>
          </div>
        </div>

        {/* 3-column Grid with Production Quality Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredProperties.map((property) => (
            <PropertyCard
              key={property.id}
              property={property}
              layout="vertical"
              onQuickView={(p) => setQuickViewProperty(p)}
              onOpenContact={(p) => setConnectModalProperty(p)}
            />
          ))}
        </div>

        {/* Mobile View All CTA */}
        <div className="mt-8 text-center sm:hidden">
          <Button
            variant="outline"
            asChild
            className="w-full text-xs font-bold border-[#E5E7EB] bg-white text-[#202520]"
          >
            <Link href="/properties">
              View All 100+ Stays
              <ArrowRight className="ml-1.5 h-3.5 w-3.5" />
            </Link>
          </Button>
        </div>
      </div>

      {/* Rich Stay Detail Quick View Modal */}
      {quickViewProperty && (
        <StayQuickViewModal
          isOpen={Boolean(quickViewProperty)}
          property={quickViewProperty}
          onClose={() => setQuickViewProperty(null)}
          onOpenContact={(p) => setConnectModalProperty(p)}
        />
      )}

      {/* Owner Direct Connect Modal */}
      {connectModalProperty && (
        <OwnerConnectModal
          isOpen={Boolean(connectModalProperty)}
          onClose={() => setConnectModalProperty(null)}
          propertyName={connectModalProperty.name}
          propertyLocality={connectModalProperty.locality}
          propertyCity={connectModalProperty.city}
        />
      )}
    </section>
  );
}
