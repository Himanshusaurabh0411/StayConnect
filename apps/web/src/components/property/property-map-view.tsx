"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import {
  MapPin,
  Star,
  ShieldCheck,
  X,
  ArrowRight,
  Plus,
  Minus,
  LocateFixed,
  Navigation,
} from "lucide-react";
import { formatINR } from "@/lib/utils";
import type { PropertyCardData } from "@/data/types";

interface PropertyMapViewProps {
  properties: PropertyCardData[];
  selectedPropertyId: string | null;
  hoveredPropertyId: string | null;
  onSelectProperty: (id: string) => void;
  showTrueCost?: boolean;
}

// Coordinate bounding helper
interface GeoBounds {
  minLat: number;
  maxLat: number;
  minLng: number;
  maxLng: number;
}

export function PropertyMapView({
  properties,
  selectedPropertyId,
  hoveredPropertyId,
  onSelectProperty,
  showTrueCost = false,
}: PropertyMapViewProps) {
  const [zoomLevel, setZoomLevel] = React.useState<number>(1);
  const [panOffset, setPanOffset] = React.useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [activePopupProperty, setActivePopupProperty] = React.useState<PropertyCardData | null>(null);
  const [searchAsIMove, setSearchAsIMove] = React.useState<boolean>(true);

  // Compute map center and bounds
  const bounds = React.useMemo<GeoBounds>(() => {
    if (properties.length === 0) {
      return { minLat: 12.8, maxLat: 13.1, minLng: 77.5, maxLng: 77.8 };
    }
    const lats = properties.map((p) => p.latitude || 12.93);
    const lngs = properties.map((p) => p.longitude || 77.62);
    return {
      minLat: Math.min(...lats),
      maxLat: Math.max(...lats),
      minLng: Math.min(...lngs),
      maxLng: Math.max(...lngs),
    };
  }, [properties]);

  // When selectedPropertyId changes from parent, open its popup
  React.useEffect(() => {
    if (selectedPropertyId) {
      const prop = properties.find((p) => p.id === selectedPropertyId);
      if (prop) setActivePopupProperty(prop);
    }
  }, [selectedPropertyId, properties]);

  // Quick Locality Jumps
  const handleLocalityJump = (localityName: string) => {
    const match = properties.find(
      (p) => p.locality.toLowerCase().includes(localityName.toLowerCase())
    );
    if (match) {
      setActivePopupProperty(match);
      onSelectProperty(match.id);
    }
  };

  return (
    <div className="relative w-full h-[620px] lg:h-[calc(100vh-140px)] rounded-2xl overflow-hidden border border-[#E2E8F0] bg-[#EBF1F6] select-none shadow-sm flex flex-col justify-between">
      {/* Top Controls Overlay */}
      <div className="absolute top-3 inset-x-3 z-30 flex flex-wrap items-center justify-between gap-2 pointer-events-none">
        {/* Locality Quick Jump Pills */}
        <div className="flex items-center gap-1.5 overflow-x-auto max-w-[80%] pb-1 pointer-events-auto bg-white/90 backdrop-blur-md p-1.5 rounded-xl border border-[#E2E8F0] shadow-sm">
          <span className="text-[10px] font-bold text-[#64748B] uppercase tracking-wider pl-1">
            Focus:
          </span>
          {["Koramangala", "HSR", "Indiranagar", "Powai", "Cyber City", "Hinjewadi"].map((loc) => (
            <button
              key={loc}
              type="button"
              onClick={() => handleLocalityJump(loc)}
              className="text-[11px] font-bold text-[#0F172A] hover:text-[#EA580C] bg-slate-100 hover:bg-orange-50 px-2 py-0.5 rounded-md transition-colors cursor-pointer"
            >
              {loc}
            </button>
          ))}
        </div>

        {/* Search as I move toggle */}
        <label className="pointer-events-auto inline-flex items-center gap-1.5 bg-white/90 backdrop-blur-md px-2.5 py-1.5 rounded-xl border border-[#E2E8F0] shadow-sm text-[11px] font-semibold text-[#0F172A] cursor-pointer">
          <input
            type="checkbox"
            checked={searchAsIMove}
            onChange={(e) => setSearchAsIMove(e.target.checked)}
            className="h-3.5 w-3.5 rounded text-[#EA580C] focus:ring-[#EA580C]"
          />
          <span>Search as map moves</span>
        </label>
      </div>

      {/* Styled Interactive Map Canvas */}
      <div className="relative w-full h-full overflow-hidden bg-[#e8ecef]">
        {/* Grid pattern resembling street maps */}
        <div
          className="absolute inset-0 opacity-40 pointer-events-none"
          style={{
            backgroundImage: `radial-gradient(#94a3b8 1px, transparent 1px), radial-gradient(#cbd5e1 1px, #e8ecef 1px)`,
            backgroundSize: "40px 40px",
            backgroundPosition: "0 0, 20px 20px",
          }}
        />

        {/* Visual Map Waterways & Highways representation */}
        <svg className="absolute inset-0 w-full h-full pointer-events-none opacity-30">
          <path
            d="M -100 200 C 150 150, 300 450, 800 350 S 1200 600, 1600 500"
            fill="none"
            stroke="#38bdf8"
            strokeWidth="38"
          />
          <path
            d="M 50 -50 C 200 300, 400 350, 700 800"
            fill="none"
            stroke="#cbd5e1"
            strokeWidth="16"
          />
          <path
            d="M 200 900 C 400 500, 750 400, 1100 -50"
            fill="none"
            stroke="#fde047"
            strokeWidth="8"
          />
        </svg>

        {/* Dynamic Airbnb-Style Price Markers */}
        <div className="absolute inset-0">
          {properties.map((p, index) => {
            // Coordinate projection algorithm
            const latRange = Math.max(bounds.maxLat - bounds.minLat, 0.05);
            const lngRange = Math.max(bounds.maxLng - bounds.minLng, 0.05);

            // Normalized percentage coordinates (15% to 85% padding)
            const rawX = (( (p.longitude || 77.62) - bounds.minLng) / lngRange);
            const rawY = 1 - (( (p.latitude || 12.93) - bounds.minLat) / latRange);

            // Constrain in canvas
            const posX = Math.max(12, Math.min(88, rawX * 76 + 12));
            const posY = Math.max(15, Math.min(85, rawY * 70 + 15));

            const isHovered = hoveredPropertyId === p.id;
            const isSelected = selectedPropertyId === p.id || activePopupProperty?.id === p.id;

            // Price formatting
            const elec = p.electricityEstimate ?? 600;
            const food = p.hasFood ? (p.foodCostEstimate ?? 2200) : 0;
            const displayPrice = showTrueCost ? p.monthlyRentMin + elec + food : p.monthlyRentMin;
            const priceLabel = `₹${(displayPrice / 1000).toFixed(displayPrice % 1000 === 0 ? 0 : 1)}k`;

            return (
              <div
                key={p.id}
                style={{
                  left: `${posX}%`,
                  top: `${posY}%`,
                  transform: "translate(-50%, -50%)",
                }}
                className="absolute z-20"
              >
                <button
                  type="button"
                  onClick={() => {
                    setActivePopupProperty(p);
                    onSelectProperty(p.id);
                  }}
                  className={`px-2.5 py-1 rounded-full text-xs font-black tracking-tight font-mono shadow-md transition-all duration-200 cursor-pointer flex items-center gap-1 ${
                    isSelected
                      ? "bg-[#EA580C] text-white scale-125 ring-4 ring-orange-400/30 z-30"
                      : isHovered
                      ? "bg-[#0F172A] text-white scale-115 ring-3 ring-slate-400/40 z-30"
                      : showTrueCost
                      ? "bg-white text-[#059669] border border-emerald-300 hover:bg-emerald-50 hover:scale-105"
                      : "bg-white text-[#0F172A] border border-[#CBD5E1] hover:bg-slate-50 hover:scale-105"
                  }`}
                  aria-label={`Property ${p.name}`}
                >
                  <span>{priceLabel}</span>
                  {showTrueCost && !isSelected && !isHovered && (
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                  )}
                </button>
              </div>
            );
          })}
        </div>

        {/* Floating Mini-Card Popover (when marker is clicked) */}
        {activePopupProperty && (
          <div className="absolute bottom-5 left-1/2 -translate-x-1/2 z-40 w-80 max-w-[90%] bg-white rounded-2xl shadow-2xl border border-[#E2E8F0] overflow-hidden animate-in zoom-in-95 duration-150">
            <div className="relative aspect-[16/9] w-full bg-slate-100">
              <Image
                src={activePopupProperty.primaryImageUrl || activePopupProperty.images?.[0] || ""}
                alt={activePopupProperty.name}
                fill
                sizes="320px"
                className="object-cover"
              />
              <button
                type="button"
                onClick={() => setActivePopupProperty(null)}
                className="absolute top-2 right-2 h-7 w-7 rounded-full bg-black/70 hover:bg-black text-white flex items-center justify-center transition-colors cursor-pointer"
                aria-label="Close"
              >
                <X className="h-4 w-4" />
              </button>
              <div className="absolute top-2 left-2 bg-emerald-600/90 backdrop-blur-md px-2 py-0.5 rounded text-white text-[10px] font-extrabold">
                4-Tier Verified
              </div>
            </div>

            <div className="p-3.5 space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="text-[#475569] font-medium truncate">
                  {activePopupProperty.locality}, {activePopupProperty.city}
                </span>
                <div className="flex items-center gap-1 font-bold text-[#0F172A] tabular-nums font-mono">
                  <Star className="h-3 w-3 fill-amber-500 text-amber-500" />
                  <span>{activePopupProperty.averageRating?.toFixed(1) || "4.5"}</span>
                </div>
              </div>

              <h4 className="font-extrabold text-sm text-[#0F172A] truncate">
                {activePopupProperty.name}
              </h4>

              <div className="flex items-baseline justify-between pt-1 border-t border-[#F1F5F9]">
                <div>
                  <span className="text-base font-black text-[#0F172A] font-mono tabular-nums">
                    {formatINR(activePopupProperty.monthlyRentMin)}
                  </span>
                  <span className="text-xs text-[#64748B]">/mo</span>
                </div>
                <Link
                  href={`/properties/${activePopupProperty.slug}`}
                  className="inline-flex items-center gap-1 text-xs font-bold text-[#EA580C] hover:underline"
                >
                  <span>View Listing</span>
                  <ArrowRight className="h-3 w-3" />
                </Link>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Map Zoom Controls in Bottom Right */}
      <div className="absolute bottom-4 right-4 z-30 flex flex-col items-center bg-white rounded-xl border border-[#E2E8F0] shadow-md overflow-hidden">
        <button
          type="button"
          onClick={() => setZoomLevel((z) => Math.min(z + 0.25, 2.5))}
          className="h-8 w-8 flex items-center justify-center hover:bg-slate-100 text-slate-700 transition-colors border-b border-[#E2E8F0] cursor-pointer"
          aria-label="Zoom In"
        >
          <Plus className="h-4 w-4" />
        </button>
        <button
          type="button"
          onClick={() => setZoomLevel((z) => Math.max(z - 0.25, 0.75))}
          className="h-8 w-8 flex items-center justify-center hover:bg-slate-100 text-slate-700 transition-colors cursor-pointer"
          aria-label="Zoom Out"
        >
          <Minus className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
