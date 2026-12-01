"use client";

import * as React from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { PropertyCard } from "@/components/property/property-card";
import { StayQuickViewModal } from "@/components/property/stay-quick-view-modal";
import { OwnerConnectModal } from "@/components/property/owner-connect-modal";
import { DEMO_PROPERTIES } from "@/data/demo-data";
import { Button } from "@/components/ui/button";
import type { PropertyCardData } from "@/data/types";

const TABS = [
  { id: "all", label: "All NCR & India" },
  { id: "delhi", label: "Delhi" },
  { id: "noida", label: "Noida" },
  { id: "pg_hostel", label: "PG & Hostels" },
  { id: "flat", label: "Flats" },
  { id: "coliving", label: "Co-living" },
];

export function FeaturedListings() {
  const [activeTab, setActiveTab] = React.useState("all");
  const [quickViewProperty, setQuickViewProperty] = React.useState<PropertyCardData | null>(null);
  const [connectModalProperty, setConnectModalProperty] = React.useState<PropertyCardData | null>(null);

  const filteredProperties = React.useMemo(() => {
    if (activeTab === "all") return DEMO_PROPERTIES.slice(0, 6);
    if (activeTab === "delhi") {
      return DEMO_PROPERTIES.filter((p) => p.city.toLowerCase() === "delhi").slice(0, 6);
    }
    if (activeTab === "noida") {
      return DEMO_PROPERTIES.filter((p) => p.city.toLowerCase() === "noida").slice(0, 6);
    }
    if (activeTab === "pg_hostel") {
      return DEMO_PROPERTIES.filter((p) => p.type === "pg" || p.type === "hostel").slice(0, 6);
    }
    if (activeTab === "flat") {
      return DEMO_PROPERTIES.filter((p) => p.type === "flat").slice(0, 6);
    }
    if (activeTab === "coliving") {
      return DEMO_PROPERTIES.filter((p) => p.type === "coliving").slice(0, 6);
    }
    return DEMO_PROPERTIES.slice(0, 6);
  }, [activeTab]);

  return (
    <section className="bg-[#FAF9F6] border-b border-[#E5E7EB] py-10 md:py-14">
      <div className="container-app">
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-6 gap-4">
          <div>
            <h2 className="text-xl sm:text-2xl font-extrabold text-[#202520] tracking-tight">
              Recently checked stays
            </h2>
            <p className="text-sm text-[#6B7280] mt-0.5">
              Visited in person across Noida, Delhi, and major student hubs — no broker commission.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex flex-wrap rounded-xl bg-white p-1 border border-[#E5E7EB]">
              {TABS.map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  type="button"
                  className={`rounded-lg px-3 py-1.5 text-xs font-bold transition-colors cursor-pointer ${
                    activeTab === tab.id
                      ? "bg-[#164E3B] text-white"
                      : "text-[#6B7280] hover:text-[#202520]"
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
              className="hidden sm:inline-flex text-xs font-bold border-[#E5E7EB] bg-white hover:bg-[#F7F6F1] text-[#202520]"
            >
              <Link href="/properties">
                View all
                <ArrowRight className="ml-1 h-3.5 w-3.5" />
              </Link>
            </Button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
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

        <div className="mt-6 text-center sm:hidden">
          <Button
            variant="outline"
            asChild
            className="w-full text-xs font-bold border-[#E5E7EB] bg-white text-[#202520]"
          >
            <Link href="/properties">
              View all stays
              <ArrowRight className="ml-1.5 h-3.5 w-3.5" />
            </Link>
          </Button>
        </div>
      </div>

      {quickViewProperty && (
        <StayQuickViewModal
          isOpen={Boolean(quickViewProperty)}
          property={quickViewProperty}
          onClose={() => setQuickViewProperty(null)}
          onOpenContact={(p) => setConnectModalProperty(p)}
        />
      )}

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
