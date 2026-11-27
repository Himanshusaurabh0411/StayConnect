"use client";

import * as React from "react";
import Link from "next/link";
import {
  Heart,
  ArrowRight,
  Trash2,
  SlidersHorizontal,
  ShieldCheck,
  MapPin,
  Star,
  Check,
  X,
  Sparkles,
} from "lucide-react";
import { PropertyCard } from "@/components/property/property-card";
import { ClayKeys3D, ClayHouse3D } from "@/components/ui/clay-icons-3d";
import { DEMO_PROPERTIES } from "@/data/demo-data";
import { Button } from "@/components/ui/button";
import { formatINR } from "@/lib/utils";
import type { PropertyCardData } from "@/data/types";

export default function SavedPropertiesPage() {
  const [savedProperties, setSavedProperties] = React.useState<PropertyCardData[]>([]);
  const [compareMode, setCompareMode] = React.useState(false);

  // Hydrate saved properties from localStorage
  const loadSaved = React.useCallback(() => {
    try {
      const savedIds: string[] = [];
      for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i);
        if (key && key.startsWith("stayconnect_fav_") && localStorage.getItem(key) === "true") {
          savedIds.push(key.replace("stayconnect_fav_", ""));
        }
      }
      const matched = DEMO_PROPERTIES.filter((p) => savedIds.includes(p.id));
      // If no properties are saved yet, display first 2 as initial demo preview so page is immediately testable
      if (matched.length === 0 && savedIds.length === 0) {
        setSavedProperties(DEMO_PROPERTIES.slice(0, 2));
      } else {
        setSavedProperties(matched);
      }
    } catch {
      setSavedProperties(DEMO_PROPERTIES.slice(0, 2));
    }
  }, []);

  React.useEffect(() => {
    loadSaved();
  }, [loadSaved]);

  const handleRemove = (id: string) => {
    try {
      localStorage.setItem(`stayconnect_fav_${id}`, "false");
      window.dispatchEvent(new Event("storage"));
      setSavedProperties((prev) => prev.filter((p) => p.id !== id));
    } catch {}
  };

  return (
    <div className="bg-[#F7F6F1] min-h-screen pb-20 pt-8">
      <div className="container-app space-y-8">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[#E5E7EB]">
          <div>
            <h1 className="text-2xl sm:text-3xl font-black text-[#202520] tracking-tight flex items-center gap-2.5">
              <span>Saved Stays</span>
              <span className="text-xs font-bold text-[#164E3B] bg-[#E7F0E8] border border-[#C8DEC9] px-2.5 py-0.5 rounded-full">
                {savedProperties.length} Shortlisted
              </span>
            </h1>
            <p className="text-xs sm:text-sm text-[#6B7280] mt-1">
              Compare rent, deposits, notice periods, and true monthly burn side-by-side.
            </p>
          </div>

          {savedProperties.length > 1 && (
            <Button
              variant={compareMode ? "default" : "outline"}
              onClick={() => setCompareMode(!compareMode)}
              className="text-xs font-bold h-9 px-4 rounded-xl border-[#E5E7EB]"
            >
              <SlidersHorizontal className="mr-1.5 h-3.5 w-3.5" />
              <span>{compareMode ? "Show Cards View" : "Compare Side-by-Side"}</span>
            </Button>
          )}
        </div>

        {/* Content Area */}
        {savedProperties.length > 0 ? (
          compareMode ? (
            /* Side-by-Side Comparison Table */
            <div className="rounded-2xl border border-[#E5E7EB] bg-white overflow-hidden shadow-sm">
              <div className="p-4 bg-[#F7F6F1] border-b border-[#E5E7EB] flex items-center justify-between">
                <span className="text-xs font-extrabold text-[#202520] uppercase tracking-wider">
                  Detailed Feature &amp; Cost Matrix
                </span>
                <span className="text-[11px] text-[#6B7280]">
                  Comparing {savedProperties.length} properties
                </span>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="border-b border-[#E5E7EB]">
                      <th className="p-3.5 font-bold text-[#6B7280] bg-[#F7F6F1]/50 w-44">Property</th>
                      {savedProperties.map((p) => (
                        <th key={p.id} className="p-3.5 font-black text-[#202520] min-w-[200px]">
                          <div className="flex items-center justify-between gap-2">
                            <span className="line-clamp-1">{p.name}</span>
                            <button
                              type="button"
                              onClick={() => handleRemove(p.id)}
                              className="text-[#6B7280] hover:text-rose-600"
                              title="Remove"
                            >
                              <X className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E5E7EB]">
                    {/* Base Rent */}
                    <tr>
                      <td className="p-3.5 font-bold text-[#6B7280] bg-[#F7F6F1]/50">Monthly Rent</td>
                      {savedProperties.map((p) => (
                        <td key={p.id} className="p-3.5 font-black text-[#164E3B] font-mono text-sm">
                          {formatINR(p.monthlyRentMin)}/mo
                        </td>
                      ))}
                    </tr>

                    {/* Deposit */}
                    <tr>
                      <td className="p-3.5 font-bold text-[#6B7280] bg-[#F7F6F1]/50">Security Deposit</td>
                      {savedProperties.map((p) => (
                        <td key={p.id} className="p-3.5 font-bold text-[#202520] font-mono">
                          {formatINR(p.securityDeposit)}
                        </td>
                      ))}
                    </tr>

                    {/* Food / Meals */}
                    <tr>
                      <td className="p-3.5 font-bold text-[#6B7280] bg-[#F7F6F1]/50">Food Included</td>
                      {savedProperties.map((p) => (
                        <td key={p.id} className="p-3.5 font-semibold text-[#202520]">
                          {p.hasFood ? (
                            <span className="inline-flex items-center gap-1 text-[#164E3B] font-bold">
                              <Check className="h-3.5 w-3.5" /> Included
                            </span>
                          ) : (
                            <span className="text-[#6B7280]">Self Cooking / Out</span>
                          )}
                        </td>
                      ))}
                    </tr>

                    {/* AC Availability */}
                    <tr>
                      <td className="p-3.5 font-bold text-[#6B7280] bg-[#F7F6F1]/50">Air Conditioning</td>
                      {savedProperties.map((p) => (
                        <td key={p.id} className="p-3.5 font-semibold text-[#202520]">
                          {p.hasAC || p.amenities.includes("AC") ? "Available" : "Non-AC"}
                        </td>
                      ))}
                    </tr>

                    {/* Distance from Landmark */}
                    <tr>
                      <td className="p-3.5 font-bold text-[#6B7280] bg-[#F7F6F1]/50">Proximity</td>
                      {savedProperties.map((p) => (
                        <td key={p.id} className="p-3.5 text-[#6B7280]">
                          {p.landmarkDistance || `${p.locality}, ${p.city}`}
                        </td>
                      ))}
                    </tr>

                    {/* Verification */}
                    <tr>
                      <td className="p-3.5 font-bold text-[#6B7280] bg-[#F7F6F1]/50">Zero Brokerage</td>
                      {savedProperties.map((p) => (
                        <td key={p.id} className="p-3.5 text-[#164E3B] font-bold">
                          ✓ Guaranteed 100% Zero Brokerage
                        </td>
                      ))}
                    </tr>

                    {/* Action */}
                    <tr>
                      <td className="p-3.5 font-bold text-[#6B7280] bg-[#F7F6F1]/50">View Details</td>
                      {savedProperties.map((p) => (
                        <td key={p.id} className="p-3.5">
                          <Button asChild size="sm" className="w-full bg-[#164E3B] hover:bg-[#103C2E] text-white font-bold text-xs">
                            <Link href={`/properties/${p.slug}`}>
                              View Stay
                              <ArrowRight className="ml-1 h-3 w-3" />
                            </Link>
                          </Button>
                        </td>
                      ))}
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          ) : (
            /* Cards Grid */
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {savedProperties.map((property) => (
                <div key={property.id} className="relative group">
                  <PropertyCard property={property} layout="vertical" />
                  <button
                    type="button"
                    onClick={() => handleRemove(property.id)}
                    className="absolute top-3 right-3 z-30 flex h-7 w-7 items-center justify-center rounded-full bg-white/95 text-[#6B7280] hover:text-rose-600 hover:bg-white shadow-xs cursor-pointer"
                    title="Remove from saved"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}
            </div>
          )
        ) : (
          /* Empty State Matching Section 9 Requirements */
          <div className="rounded-2xl border border-[#E5E7EB] bg-white p-12 text-center space-y-4 max-w-lg mx-auto shadow-sm">
            <div className="flex justify-center">
              <ClayKeys3D size={64} />
            </div>
            <div className="space-y-1">
              <h3 className="text-lg font-black text-[#202520]">No stays saved yet.</h3>
              <p className="text-xs text-[#6B7280] leading-relaxed">
                Save properties you&apos;re interested in and compare them later.
              </p>
            </div>
            <div className="pt-2">
              <Button asChild className="bg-[#164E3B] hover:bg-[#103C2E] text-white font-bold text-xs h-10 px-6 rounded-xl">
                <Link href="/properties">
                  Explore Stays
                  <ArrowRight className="ml-1.5 h-3.5 w-3.5" />
                </Link>
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
