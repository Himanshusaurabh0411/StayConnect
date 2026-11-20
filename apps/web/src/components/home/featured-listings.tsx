"use client";

import * as React from "react";
import Link from "next/link";
import { ArrowRight, ShieldCheck, Flame, Sparkles } from "lucide-react";
import { PropertyCard } from "@/components/property/property-card";
import { DEMO_PROPERTIES } from "@/data/demo-data";
import { Button } from "@/components/ui/button";

const TABS = [
  { id: "all", label: "All Stays" },
  { id: "pg_hostel", label: "PG & Hostels" },
  { id: "flat", label: "Flats & 1/2BHK" },
  { id: "coliving", label: "Co-living" },
];

export function FeaturedListings() {
  const [activeTab, setActiveTab] = React.useState("all");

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
    <section className="section bg-[#FAF9F6] border-b border-[#E2E8F0] py-14">
      <div className="container-app">
        {/* Section Header */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between mb-8 gap-6">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 rounded-full bg-orange-50 border border-orange-200/70 px-3 py-1 text-xs font-bold text-[#EA580C]">
              <Flame className="h-3.5 w-3.5 text-[#EA580C]" />
              <span>DIRECT OWNER INVENTORY</span>
              <span className="text-slate-300">•</span>
              <span className="text-[#059669] flex items-center gap-1 font-extrabold">
                <ShieldCheck className="h-3 w-3" /> 100% Zero Brokerage
              </span>
            </div>
            <h2 className="section-heading text-[#0F172A] tracking-[-0.03em]">
              Featured &amp; recently added stays
            </h2>
            <p className="section-subheading text-[#475569] max-w-2xl">
              Independently verified student and professional accommodations. High-res architectural photography, transparent deposits, and direct contact numbers.
            </p>
          </div>

          {/* Category Tabs & View All Button */}
          <div className="flex flex-wrap items-center gap-2 sm:gap-3">
            <div className="inline-flex rounded-xl bg-white p-1 border border-[#E2E8F0] shadow-2xs">
              {TABS.map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  type="button"
                  className={`rounded-lg px-3 py-1.5 text-xs font-bold transition-all ${
                    activeTab === tab.id
                      ? "bg-[#0F172A] text-white shadow-2xs"
                      : "text-[#64748B] hover:text-[#0F172A] hover:bg-slate-50"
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
              className="hidden sm:inline-flex text-xs font-bold border-[#E2E8F0] bg-white hover:bg-slate-50 text-[#0F172A] shadow-2xs"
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
            <PropertyCard key={property.id} property={property} />
          ))}
        </div>

        {/* Mobile View All CTA */}
        <div className="mt-8 text-center sm:hidden">
          <Button
            variant="outline"
            asChild
            className="w-full text-xs font-bold border-[#E2E8F0] bg-white text-[#0F172A]"
          >
            <Link href="/properties">
              View All 100+ Stays
              <ArrowRight className="ml-1.5 h-3.5 w-3.5" />
            </Link>
          </Button>
        </div>
      </div>
    </section>
  );
}
