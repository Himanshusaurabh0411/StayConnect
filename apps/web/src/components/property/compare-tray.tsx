"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import {
  X,
  Scale,
  ShieldCheck,
  Check,
  AlertTriangle,
  ArrowRight,
  ExternalLink,
  Zap,
  Utensils,
  Clock,
  MapPin,
  Calendar,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { formatINR } from "@/lib/utils";
import { getPropertySpecifications } from "@/data/demo-data";
import type { PropertyCardData } from "@/data/types";

interface CompareTrayProps {
  selectedProperties: PropertyCardData[];
  onRemove: (id: string) => void;
  onClear: () => void;
}

export function CompareTray({
  selectedProperties,
  onRemove,
  onClear,
}: CompareTrayProps) {
  const [modalOpen, setModalOpen] = React.useState(false);

  // Close modal on Escape
  React.useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setModalOpen(false);
    };
    if (modalOpen) {
      document.body.style.overflow = "hidden";
      window.addEventListener("keydown", handleKeyDown);
    } else {
      document.body.style.overflow = "unset";
    }
    return () => {
      document.body.style.overflow = "unset";
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [modalOpen]);

  if (selectedProperties.length === 0) return null;

  return (
    <>
      {/* Floating Bottom Dock */}
      <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-40 bg-[#103C2E]/95 backdrop-blur-md text-white rounded-2xl shadow-2xl border border-emerald-800/60 p-3 sm:px-5 sm:py-3.5 flex items-center gap-3 sm:gap-6 animate-in slide-in-from-bottom-5 duration-200 max-w-[95vw]">
        {/* Count & Thumbnails */}
        <div className="flex items-center gap-3">
          <div className="flex -space-x-2.5 overflow-hidden">
            {selectedProperties.map((p) => (
              <div
                key={p.id}
                className="relative h-10 w-10 sm:h-11 sm:w-11 rounded-xl overflow-hidden border-2 border-[#164E3B] shrink-0 group shadow-md"
              >
                <Image
                  src={p.primaryImageUrl || p.images?.[0] || ""}
                  alt={p.name}
                  fill
                  sizes="44px"
                  className="object-cover"
                />
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onRemove(p.id);
                  }}
                  className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity cursor-pointer text-white"
                  aria-label="Remove"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>

          <div className="hidden sm:block">
            <span className="text-xs font-bold block text-white">
              {selectedProperties.length} of 3 selected
            </span>
            <span className="text-[10px] text-emerald-200/80">
              Side-by-side comparison
            </span>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center gap-2">
          <Button
            size="sm"
            onClick={() => setModalOpen(true)}
            className="bg-[#164E3B] hover:bg-[#103C2E] text-white font-extrabold text-xs px-3 sm:px-4 py-2 rounded-xl shadow-xs flex items-center gap-1.5 cursor-pointer"
          >
            <Scale className="h-3.5 w-3.5" />
            <span>Compare {selectedProperties.length} Stays</span>
          </Button>

          <button
            type="button"
            onClick={onClear}
            className="text-xs text-emerald-200/70 hover:text-white px-2 py-1 transition-colors cursor-pointer"
          >
            Clear
          </button>
        </div>
      </div>

      {/* Side-by-Side Comparison Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 overflow-y-auto">
          {/* Backdrop */}
          <div
            className="fixed inset-0 bg-black/80 backdrop-blur-xs transition-opacity animate-in fade-in"
            onClick={() => setModalOpen(false)}
          />

          {/* Modal Content */}
          <div className="relative w-full max-w-5xl bg-white rounded-3xl shadow-2xl border border-[#E5E7EB] overflow-hidden z-10 animate-in zoom-in-95 max-h-[92vh] flex flex-col">
            {/* Header */}
            <div className="p-4 sm:p-6 border-b border-[#E5E7EB] bg-[#F7F6F1] flex items-center justify-between">
              <div>
                <div className="inline-flex items-center gap-1.5 text-xs font-bold text-[#164E3B] uppercase tracking-wider mb-1">
                  <Scale className="h-3.5 w-3.5" />
                  <span>Transparent Side-by-Side Comparison</span>
                </div>
                <h2 className="text-xl sm:text-2xl font-extrabold text-[#202520] tracking-[-0.03em]">
                  Compare Stays &amp; Terms
                </h2>
              </div>

              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="h-9 w-9 rounded-full bg-slate-200/80 hover:bg-slate-300 text-slate-700 flex items-center justify-center transition-colors cursor-pointer"
                aria-label="Close"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Comparison Table */}
            <div className="overflow-x-auto p-4 sm:p-6">
              <table className="w-full border-collapse text-xs">
                <thead>
                  <tr>
                    <th className="p-3 text-left font-bold text-[#6B7280] uppercase tracking-wider w-40 bg-slate-50 rounded-l-xl">
                      Features &amp; Terms
                    </th>
                    {selectedProperties.map((p) => (
                      <th key={p.id} className="p-3 text-left w-64 min-w-[200px]">
                        <div className="space-y-2">
                          <div className="relative aspect-[16/10] rounded-xl overflow-hidden shadow-2xs border border-[#E5E7EB]">
                            <Image
                              src={p.primaryImageUrl || p.images?.[0] || ""}
                              alt={p.name}
                              fill
                              sizes="240px"
                              className="object-cover"
                            />
                            <button
                              type="button"
                              onClick={() => onRemove(p.id)}
                              className="absolute top-1.5 right-1.5 h-6 w-6 rounded-full bg-black/70 text-white flex items-center justify-center text-xs hover:bg-black"
                              aria-label="Remove"
                            >
                              <X className="h-3.5 w-3.5" />
                            </button>
                          </div>
                          <h4 className="font-extrabold text-sm text-[#202520] line-clamp-1">
                            {p.name}
                          </h4>
                          <p className="text-[11px] text-[#6B7280] truncate">
                            {p.locality}, {p.city}
                          </p>
                        </div>
                      </th>
                    ))}
                  </tr>
                </thead>

                <tbody className="divide-y divide-[#E5E7EB]">
                  {/* Row: Base Monthly Rent */}
                  <tr>
                    <td className="p-3 font-bold text-[#202520] bg-slate-50/50">Base Monthly Rent</td>
                    {selectedProperties.map((p) => (
                      <td key={p.id} className="p-3 font-mono font-extrabold text-[#202520] text-sm tabular-nums">
                        {formatINR(p.monthlyRentMin)}/mo
                      </td>
                    ))}
                  </tr>

                  {/* Row: True All-In Cost */}
                  <tr className="bg-[#E7F0E8]/40">
                    <td className="p-3 font-bold text-[#164E3B]">
                      True All-In Cost
                      <span className="block text-[10px] text-[#164E3B] font-normal">
                        Rent + Elec + Food
                      </span>
                    </td>
                    {selectedProperties.map((p) => {
                      const elec = p.electricityEstimate ?? 600;
                      const food = p.hasFood ? (p.foodCostEstimate ?? 2200) : 0;
                      const allIn = p.monthlyRentMin + elec + food;
                      return (
                        <td key={p.id} className="p-3 font-mono font-black text-[#164E3B] text-base tabular-nums">
                          {formatINR(allIn)}/mo
                          <span className="block text-[10px] text-slate-500 font-normal">
                            (₹{p.monthlyRentMin} + ₹{elec} + ₹{food})
                          </span>
                        </td>
                      );
                    })}
                  </tr>

                  {/* Row: Security Deposit */}
                  <tr>
                    <td className="p-3 font-bold text-[#202520] bg-slate-50/50">Security Deposit</td>
                    {selectedProperties.map((p) => (
                      <td key={p.id} className="p-3 font-mono font-bold text-[#334155] tabular-nums">
                        {formatINR(p.securityDeposit)}
                        <span className="block text-[10px] text-[#164E3B] font-semibold">100% Refundable</span>
                      </td>
                    ))}
                  </tr>

                  {/* Row: Brokerage Fee */}
                  <tr>
                    <td className="p-3 font-bold text-[#202520] bg-slate-50/50">Brokerage Charges</td>
                    {selectedProperties.map((p) => (
                      <td key={p.id} className="p-3 font-bold text-[#164E3B]">
                        ₹0 (Zero Brokerage)
                      </td>
                    ))}
                  </tr>

                  {/* Row: Gate Curfew */}
                  <tr>
                    <td className="p-3 font-bold text-[#202520] bg-slate-50/50">Gate Curfew Timings</td>
                    {selectedProperties.map((p) => (
                      <td key={p.id} className="p-3 font-semibold text-[#202520]">
                        {p.curfewTiming || "11:00 PM"}
                      </td>
                    ))}
                  </tr>

                  {/* Row: Notice Period */}
                  <tr>
                    <td className="p-3 font-bold text-[#202520] bg-slate-50/50">Notice Period</td>
                    {selectedProperties.map((p) => (
                      <td key={p.id} className="p-3 font-semibold text-[#334155]">
                        {p.noticePeriodDays || 30} Days
                      </td>
                    ))}
                  </tr>

                  {/* Row: Lock-in Period */}
                  <tr>
                    <td className="p-3 font-bold text-[#202520] bg-slate-50/50">Lock-in Period</td>
                    {selectedProperties.map((p) => (
                      <td key={p.id} className="p-3 font-semibold text-[#334155]">
                        {p.lockInMonths ? `${p.lockInMonths} Month` : "None"}
                      </td>
                    ))}
                  </tr>

                  {/* Row: Food / Meals */}
                  <tr>
                    <td className="p-3 font-bold text-[#202520] bg-slate-50/50">Meals / Mess Included</td>
                    {selectedProperties.map((p) => (
                      <td key={p.id} className="p-3">
                        {p.hasFood ? (
                          <span className="text-[#164E3B] font-bold flex items-center gap-1">
                            <Check className="h-3.5 w-3.5 text-[#164E3B]" /> 3 Meals Daily
                          </span>
                        ) : (
                          <span className="text-[#6B7280] italic">Self Cook / Out</span>
                        )}
                      </td>
                    ))}
                  </tr>

                  {/* Row: Distance to Metro */}
                  <tr>
                    <td className="p-3 font-bold text-[#202520] bg-slate-50/50">Transit &amp; Distance</td>
                    {selectedProperties.map((p) => (
                      <td key={p.id} className="p-3 text-[#475569]">
                        {p.landmarkDistance || "Near Metro Corridor"}
                      </td>
                    ))}
                  </tr>

                  {/* Section Divider: Detailed Specifications */}
                  <tr className="bg-slate-100">
                    <td colSpan={selectedProperties.length + 1} className="p-2.5 font-extrabold text-[#164E3B] text-[11px] uppercase tracking-wider">
                      📐 Verified Property &amp; Room Specifications
                    </td>
                  </tr>

                  {/* Row: Carpet Area */}
                  <tr>
                    <td className="p-3 font-bold text-[#202520] bg-slate-50/50">Room / Carpet Area</td>
                    {selectedProperties.map((p) => {
                      const specs = getPropertySpecifications(p);
                      return (
                        <td key={p.id} className="p-3 font-semibold text-[#202520]">
                          <span className="font-mono font-bold text-[#164E3B]">{specs.carpetAreaSqFt} sq.ft</span>
                          <span className="block text-[10px] text-[#6B7280]">{specs.floorNumber}</span>
                        </td>
                      );
                    })}
                  </tr>

                  {/* Row: Washroom & Geyser */}
                  <tr>
                    <td className="p-3 font-bold text-[#202520] bg-slate-50/50">Bathroom &amp; Hot Water</td>
                    {selectedProperties.map((p) => {
                      const specs = getPropertySpecifications(p);
                      return (
                        <td key={p.id} className="p-3 font-semibold text-[#202520]">
                          <span>{specs.bathroomType}</span>
                          <span className="block text-[10px] text-emerald-700 font-bold">✓ {specs.geyserCapacity}</span>
                        </td>
                      );
                    })}
                  </tr>

                  {/* Row: Power Backup & Cooling */}
                  <tr>
                    <td className="p-3 font-bold text-[#202520] bg-slate-50/50">Power Backup &amp; AC</td>
                    {selectedProperties.map((p) => {
                      const specs = getPropertySpecifications(p);
                      return (
                        <td key={p.id} className="p-3 font-semibold text-[#202520]">
                          <span>{specs.coolingType}</span>
                          <span className="block text-[10px] text-[#6B7280]">{specs.powerBackup}</span>
                        </td>
                      );
                    })}
                  </tr>

                  {/* Row: Wi-Fi Speed */}
                  <tr>
                    <td className="p-3 font-bold text-[#202520] bg-slate-50/50">Wi-Fi &amp; Internet</td>
                    {selectedProperties.map((p) => {
                      const specs = getPropertySpecifications(p);
                      return (
                        <td key={p.id} className="p-3 font-semibold text-[#202520]">
                          <span className="font-bold text-[#164E3B]">{specs.internetSpeed}</span>
                        </td>
                      );
                    })}
                  </tr>

                  {/* Row: Laundry & Cleaning */}
                  <tr>
                    <td className="p-3 font-bold text-[#202520] bg-slate-50/50">Housekeeping &amp; Laundry</td>
                    {selectedProperties.map((p) => {
                      const specs = getPropertySpecifications(p);
                      return (
                        <td key={p.id} className="p-3 text-[#202520]">
                          <span className="font-semibold block">{specs.housekeepingFrequency}</span>
                          <span className="text-[10px] text-[#6B7280] block mt-0.5">{specs.laundryFacility}</span>
                        </td>
                      );
                    })}
                  </tr>

                  {/* Row: Security & Entry */}
                  <tr>
                    <td className="p-3 font-bold text-[#202520] bg-slate-50/50">Security &amp; Access</td>
                    {selectedProperties.map((p) => {
                      const specs = getPropertySpecifications(p);
                      return (
                        <td key={p.id} className="p-3 text-[11px] text-[#475569]">
                          {specs.securityType}
                        </td>
                      );
                    })}
                  </tr>

                  {/* Action Link Row */}
                  <tr>
                    <td className="p-3 bg-slate-50/50" />
                    {selectedProperties.map((p) => (
                      <td key={p.id} className="p-3">
                        <Button
                          size="sm"
                          asChild
                          className="w-full bg-[#164E3B] hover:bg-[#103C2E] text-white font-bold text-xs shadow-xs"
                        >
                          <Link href={`/properties/${p.slug}`}>
                            View Stay
                            <ArrowRight className="ml-1 h-3.5 w-3.5" />
                          </Link>
                        </Button>
                      </td>
                    ))}
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
