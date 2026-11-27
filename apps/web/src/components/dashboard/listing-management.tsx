"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import {
  Building,
  Bed,
  IndianRupee,
  ShieldCheck,
  Edit,
  Eye,
  Pause,
  Play,
  PlusCircle,
  ExternalLink,
  MapPin,
  CheckCircle2,
  AlertTriangle,
} from "lucide-react";
import { useHostDashboard, OwnerProperty } from "@/context/host-dashboard-context";
import { formatINR } from "@/lib/utils";
import { Button } from "@/components/ui/button";

interface ListingManagementProps {
  onEditProperty: (property: OwnerProperty) => void;
  onOpenAddListing: () => void;
}

export function ListingManagement({
  onEditProperty,
  onOpenAddListing,
}: ListingManagementProps) {
  const { filteredProperties, togglePropertyStatus } = useHostDashboard();

  return (
    <div className="p-5 sm:p-6 rounded-3xl bg-white border border-[#E5E7EB] shadow-2xs space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#E5E7EB] pb-4">
        <div>
          <div className="flex items-center gap-2">
            <h3 className="text-base sm:text-lg font-black text-[#202520]">
              My Properties &amp; Listings
            </h3>
            <span className="text-xs font-mono font-bold bg-[#164E3B] text-white px-2 py-0.5 rounded-full">
              {filteredProperties.length} Stays
            </span>
          </div>
          <p className="text-xs text-[#6B7280] mt-0.5">
            Manage bed capacities, update rent, or pause tenant inquiries instantly
          </p>
        </div>

        <Button
          type="button"
          onClick={onOpenAddListing}
          className="bg-[#164E3B] hover:bg-[#103C2E] text-white text-xs font-bold rounded-xl h-10 px-4 shadow-xs self-start sm:self-auto cursor-pointer"
        >
          <PlusCircle className="h-4 w-4 mr-1.5 text-emerald-300" />
          <span>+ Add New Stay</span>
        </Button>
      </div>

      {/* Listings Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {filteredProperties.map((property) => {
          const vacantBeds = Math.max(0, property.totalBeds - property.occupiedBeds);
          const occupancyPct = Math.round((property.occupiedBeds / property.totalBeds) * 100);

          return (
            <div
              key={property.id}
              className={`rounded-2xl border transition-all duration-200 overflow-hidden flex flex-col justify-between ${
                property.isPaused
                  ? "bg-slate-50 border-slate-300 opacity-75"
                  : "bg-white border-[#E5E7EB] hover:shadow-card-hover hover:border-[#164E3B]/30"
              }`}
            >
              {/* Image & Badges */}
              <div className="relative aspect-[16/10] w-full bg-slate-100 overflow-hidden">
                <Image
                  src={property.imageUrl}
                  alt={property.name}
                  fill
                  sizes="(max-width: 768px) 100vw, 360px"
                  className="object-cover"
                />

                <div className="absolute top-2.5 left-2.5 flex items-center gap-1.5 z-10">
                  <span className="px-2 py-0.5 rounded-md text-[10px] font-extrabold bg-[#164E3B] text-white shadow-xs">
                    {property.type}
                  </span>
                  <span className="px-2 py-0.5 rounded-md text-[10px] font-extrabold bg-white/95 text-[#164E3B] border border-emerald-100 shadow-xs flex items-center gap-1">
                    <ShieldCheck className="h-3 w-3" />
                    Tier {property.verificationLevel}
                  </span>
                </div>

                {property.isPaused && (
                  <div className="absolute inset-0 bg-black/50 backdrop-blur-2xs flex items-center justify-center z-20">
                    <span className="px-3 py-1 rounded-full text-xs font-bold bg-white text-slate-800 shadow-md">
                      ⏸ Listing Paused
                    </span>
                  </div>
                )}
              </div>

              {/* Property Details */}
              <div className="p-4 space-y-3 flex-1 flex flex-col justify-between">
                <div>
                  <h4 className="text-sm font-extrabold text-[#202520] line-clamp-1">
                    {property.name}
                  </h4>
                  <p className="text-xs text-[#6B7280] flex items-center gap-1 mt-0.5">
                    <MapPin className="h-3 w-3 text-[#164E3B] shrink-0" />
                    <span className="truncate">
                      {property.locality}, {property.city}
                    </span>
                  </p>
                </div>

                {/* Occupancy pill + Rent */}
                <div className="p-2.5 rounded-xl bg-[#FAF9F6] border border-[#E5E7EB] space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-[#6B7280] font-medium">Bed Occupancy:</span>
                    <span className="font-mono font-extrabold text-[#202520]">
                      {property.occupiedBeds} / {property.totalBeds} beds ({occupancyPct}%)
                    </span>
                  </div>

                  <div className="w-full bg-slate-200 h-1.5 rounded-full overflow-hidden">
                    <div
                      className="bg-[#164E3B] h-full rounded-full transition-all"
                      style={{ width: `${occupancyPct}%` }}
                    />
                  </div>

                  <div className="flex items-center justify-between text-[11px] pt-0.5">
                    <span className="text-[#6B7280]">Starting Rent:</span>
                    <span className="font-mono font-black text-[#164E3B] text-xs">
                      {formatINR(property.monthlyRent)}/mo
                    </span>
                  </div>
                </div>

                {/* Action Row */}
                <div className="pt-2 border-t border-[#E5E7EB] flex items-center justify-between gap-2">
                  {/* Live Active / Paused Switch */}
                  <button
                    type="button"
                    onClick={() => togglePropertyStatus(property.id)}
                    className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl text-xs font-bold border transition-colors cursor-pointer min-h-[36px] ${
                      property.isPaused
                        ? "bg-slate-100 border-slate-300 text-slate-700 hover:bg-slate-200"
                        : "bg-[#E7F0E8] border-[#C8DEC9] text-[#164E3B] hover:bg-[#d8e8da]"
                    }`}
                    title={property.isPaused ? "Resume Listing" : "Pause Inquiries"}
                  >
                    {property.isPaused ? (
                      <>
                        <Play className="h-3 w-3" />
                        <span>Resume</span>
                      </>
                    ) : (
                      <>
                        <Pause className="h-3 w-3" />
                        <span>Active</span>
                      </>
                    )}
                  </button>

                  <div className="flex items-center gap-1.5">
                    {/* Edit button */}
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => onEditProperty(property)}
                      className="rounded-xl border-[#E5E7EB] text-xs font-bold hover:bg-[#FAF9F6] min-h-[36px]"
                    >
                      <Edit className="h-3.5 w-3.5 mr-1 text-[#164E3B]" />
                      <span>Edit</span>
                    </Button>

                    {/* View Marketplace Listing */}
                    <Button
                      asChild
                      variant="ghost"
                      size="sm"
                      className="rounded-xl text-xs font-bold text-[#6B7280] hover:text-[#202520] min-h-[36px] px-2"
                    >
                      <Link href="/properties" title="View on Marketplace">
                        <ExternalLink className="h-3.5 w-3.5" />
                      </Link>
                    </Button>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
