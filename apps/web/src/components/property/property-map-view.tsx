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
  RotateCcw,
  GraduationCap,
  Train,
  CheckCircle2,
  Navigation,
  Layers,
  Compass,
} from "lucide-react";
import { formatINR } from "@/lib/utils";
import type { PropertyCardData } from "@/data/types";
import { GoogleMapEmbed } from "@/components/map/google-map-embed";

interface PropertyMapViewProps {
  properties: PropertyCardData[];
  selectedPropertyId: string | null;
  hoveredPropertyId: string | null;
  onSelectProperty: (id: string) => void;
  showTrueCost?: boolean;
}

export function PropertyMapView({
  properties,
  selectedPropertyId,
  hoveredPropertyId,
  onSelectProperty,
  showTrueCost = false,
}: PropertyMapViewProps) {
  const [mapProvider, setMapProvider] = React.useState<"google" | "vector">("google");
  const [zoomLevel, setZoomLevel] = React.useState<number>(1);
  const [activePopupProperty, setActivePopupProperty] = React.useState<PropertyCardData | null>(
    properties[0] || null
  );
  const [isSearchingArea, setIsSearchingArea] = React.useState(false);

  // When selectedPropertyId changes from parent, open its popup
  React.useEffect(() => {
    if (selectedPropertyId) {
      const prop = properties.find((p) => p.id === selectedPropertyId);
      if (prop) setActivePopupProperty(prop);
    }
  }, [selectedPropertyId, properties]);

  // When hoveredPropertyId changes, highlight that property
  React.useEffect(() => {
    if (hoveredPropertyId) {
      const prop = properties.find((p) => p.id === hoveredPropertyId);
      if (prop) setActivePopupProperty(prop);
    }
  }, [hoveredPropertyId, properties]);

  // Handle "Search this area" action
  const handleSearchThisArea = () => {
    setIsSearchingArea(true);
    setTimeout(() => {
      setIsSearchingArea(false);
    }, 600);
  };

  // Currently focused property for Google Maps
  const currentProperty = activePopupProperty || properties[0] || null;

  // Normalize lat/lng to percentage coordinates on the mock vector map canvas
  const getMarkerPosition = (property: PropertyCardData, index: number) => {
    const offsets = [
      { left: 32, top: 40 },
      { left: 62, top: 22 },
      { left: 74, top: 32 },
      { left: 58, top: 52 },
      { left: 68, top: 68 },
      { left: 24, top: 60 },
      { left: 45, top: 78 },
      { left: 80, top: 50 },
    ];
    return offsets[index % offsets.length];
  };

  return (
    <div className="relative w-full h-[640px] lg:h-[calc(100vh-180px)] rounded-2xl overflow-hidden border border-[#E5E7EB] bg-[#EDF3EC] select-none shadow-sm flex flex-col">
      {/* ── Top Bar: Google Maps vs Vector Toggle + Search This Area ── */}
      <div className="absolute top-3 inset-x-3 z-30 flex items-center justify-between gap-2 pointer-events-none">
        {/* Provider Switcher */}
        <div className="pointer-events-auto flex items-center gap-1 bg-white/95 backdrop-blur-md p-1 rounded-xl border border-[#E5E7EB] shadow-md">
          <button
            type="button"
            onClick={() => setMapProvider("google")}
            className={`flex items-center gap-1 px-2.5 py-1 text-xs font-bold rounded-lg transition-all cursor-pointer ${
              mapProvider === "google"
                ? "bg-[#164E3B] text-white shadow-xs"
                : "text-[#6B7280] hover:text-[#202520]"
            }`}
          >
            <span>Google Maps</span>
          </button>
          <button
            type="button"
            onClick={() => setMapProvider("vector")}
            className={`flex items-center gap-1 px-2.5 py-1 text-xs font-bold rounded-lg transition-all cursor-pointer ${
              mapProvider === "vector"
                ? "bg-[#164E3B] text-white shadow-xs"
                : "text-[#6B7280] hover:text-[#202520]"
            }`}
          >
            <span>Vector View</span>
          </button>
        </div>

        {/* Search this area button */}
        <button
          type="button"
          onClick={handleSearchThisArea}
          className="pointer-events-auto inline-flex items-center gap-1.5 rounded-full bg-white/95 backdrop-blur-md px-3.5 py-1.5 text-xs font-bold text-[#164E3B] shadow-md border border-[#E5E7EB] hover:bg-white hover:scale-105 active:scale-95 transition-all cursor-pointer"
        >
          <RotateCcw className={`h-3.5 w-3.5 ${isSearchingArea ? "animate-spin" : ""}`} />
          <span>Search this area</span>
        </button>
      </div>

      {/* ── MODE A: Live Interactive Google Maps Embed ── */}
      {mapProvider === "google" && currentProperty && (
        <div className="relative w-full h-full">
          <GoogleMapEmbed
            locationName={currentProperty.name}
            locality={currentProperty.locality}
            city={currentProperty.city}
            latitude={currentProperty.latitude}
            longitude={currentProperty.longitude}
            zoom={15}
            showControls={false}
            className="w-full h-full rounded-none border-0"
          />

          {/* Floating Selected Property Card in Google Maps Mode */}
          <div className="absolute bottom-4 inset-x-4 z-30 pointer-events-none">
            <div className="pointer-events-auto bg-white/95 backdrop-blur-md rounded-2xl border border-[#E5E7EB] p-3 shadow-xl max-w-sm mx-auto flex items-center justify-between gap-3 animate-in slide-in-from-bottom-2 duration-200">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="relative h-12 w-12 rounded-xl overflow-hidden shrink-0 border border-[#E5E7EB]">
                  <Image
                    src={currentProperty.primaryImageUrl || currentProperty.images?.[0] || ""}
                    alt={currentProperty.name}
                    fill
                    className="object-cover"
                  />
                </div>
                <div className="min-w-0">
                  <h4 className="text-xs font-extrabold text-[#202520] truncate">
                    {currentProperty.name}
                  </h4>
                  <p className="text-[10px] text-[#6B7280] truncate">
                    {currentProperty.locality}, {currentProperty.city}
                  </p>
                  <p className="text-xs font-black text-[#164E3B]">
                    {formatINR(currentProperty.monthlyRentMin)}
                    <span className="text-[10px] font-normal text-[#6B7280]">/mo</span>
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-1.5 shrink-0">
                <a
                  href={`https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(
                    `${currentProperty.name}, ${currentProperty.locality}, ${currentProperty.city}`
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="p-2 rounded-xl bg-emerald-50 text-[#164E3B] hover:bg-emerald-100 transition-colors cursor-pointer"
                  title="Directions in Google Maps"
                >
                  <Navigation className="h-4 w-4" />
                </a>
                <button
                  type="button"
                  onClick={() => onSelectProperty(currentProperty.id)}
                  className="px-3 py-1.5 rounded-xl bg-[#164E3B] text-white text-xs font-bold hover:bg-[#103C2E] transition-colors cursor-pointer shadow-xs"
                >
                  View Stay
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ── MODE B: Vector Canvas View with Interactive Pins ── */}
      {mapProvider === "vector" && (
        <div className="relative w-full h-full">
          <svg
            className="absolute inset-0 w-full h-full object-cover pointer-events-none"
            preserveAspectRatio="none"
            viewBox="0 0 1000 800"
          >
            <defs>
              <linearGradient id="mapBgGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#F4F8F3" />
                <stop offset="100%" stopColor="#EBF2EA" />
              </linearGradient>
              <pattern id="cityGrid" width="60" height="60" patternUnits="userSpaceOnUse">
                <path d="M 60 0 L 0 0 0 60" fill="none" stroke="#DCE8DC" strokeWidth="1" strokeDasharray="3 3" />
              </pattern>
            </defs>

            {/* Base Background */}
            <rect width="1000" height="800" fill="url(#mapBgGrad)" />
            <rect width="1000" height="800" fill="url(#cityGrid)" />

            {/* Water / Lake Feature */}
            <path
              d="M-50,180 C150,140 220,240 320,200 C400,170 420,90 520,70 C580,60 620,120 750,90 L750,-50 L-50,-50 Z"
              fill="#D6E7EF"
              fillOpacity="0.7"
            />

            {/* University Campus Area */}
            <path
              d="M180,420 C240,400 300,450 360,430 C400,410 440,460 410,540 C370,610 260,590 200,560 C160,530 140,450 180,420 Z"
              fill="#DBEAD9"
            />

            {/* Roads */}
            <path d="M-50,600 Q300,500 600,350 T1050,180" stroke="#FFFFFF" strokeWidth="18" fill="none" />
            <path d="M-50,600 Q300,500 600,350 T1050,180" stroke="#CBDDD0" strokeWidth="14" fill="none" />
            <path d="M-50,600 Q300,500 600,350 T1050,180" stroke="#FDE8D7" strokeWidth="6" fill="none" strokeDasharray="14 10" />

            <path d="M220,-20 Q240,320 480,450 T1020,520" stroke="#FFFFFF" strokeWidth="14" fill="none" />
            <path d="M220,-20 Q240,320 480,450 T1020,520" stroke="#CBDDD0" strokeWidth="10" fill="none" />

            <path d="M500,200 L950,750" stroke="#FFFFFF" strokeWidth="8" fill="none" />
            <path d="M500,200 L950,750" stroke="#D3E4D6" strokeWidth="5" fill="none" />
          </svg>

          {/* Landmarks */}
          <div className="absolute top-[52%] left-[24%] z-20 pointer-events-none flex items-center gap-1.5 bg-white/90 backdrop-blur-xs px-2.5 py-1 rounded-lg border border-[#E5E7EB] shadow-xs">
            <div className="h-5 w-5 rounded-full bg-[#164E3B] text-white flex items-center justify-center">
              <GraduationCap className="h-3 w-3" />
            </div>
            <span className="text-[11px] font-bold text-[#202520]">University Campus</span>
          </div>

          <div className="absolute top-[68%] left-[45%] z-20 pointer-events-none flex items-center gap-1.5 bg-white/90 backdrop-blur-xs px-2.5 py-1 rounded-lg border border-[#E5E7EB] shadow-xs">
            <div className="h-5 w-5 rounded-full bg-[#1D644C] text-white flex items-center justify-center">
              <Train className="h-3 w-3" />
            </div>
            <span className="text-[11px] font-bold text-[#202520]">Metro / Railway Station</span>
          </div>

          {/* Price Markers */}
          <div className="absolute inset-0 z-20">
            {properties.slice(0, 10).map((property, idx) => {
              const pos = getMarkerPosition(property, idx);
              const isSelected = selectedPropertyId === property.id || activePopupProperty?.id === property.id;
              const isHovered = hoveredPropertyId === property.id;
              const rentInK = `₹${(property.monthlyRentMin / 1000).toFixed(1).replace(".0", "")}k`;

              return (
                <div
                  key={property.id}
                  style={{ left: `${pos.left}%`, top: `${pos.top}%` }}
                  className="absolute -translate-x-1/2 -translate-y-1/2 cursor-pointer transition-all duration-300"
                >
                  {isSelected ? (
                    <div className="relative flex flex-col items-center animate-in zoom-in-95 duration-200">
                      <div
                        onClick={() => onSelectProperty(property.id)}
                        className="mb-2 whitespace-nowrap bg-white rounded-xl shadow-xl border border-[#E5E7EB] p-2 flex items-center gap-2 hover:border-[#164E3B] transition-all cursor-pointer"
                      >
                        <div className="h-7 w-7 rounded-lg overflow-hidden relative shrink-0">
                          <Image
                            src={property.primaryImageUrl || property.images?.[0] || ""}
                            alt={property.name}
                            fill
                            className="object-cover"
                          />
                        </div>
                        <div>
                          <h4 className="text-xs font-bold text-[#202520] line-clamp-1 max-w-[120px]">
                            {property.name}
                          </h4>
                          <p className="text-[11px] font-extrabold text-[#164E3B] tabular-nums font-mono">
                            {formatINR(property.monthlyRentMin)} <span className="text-[9px] font-normal text-[#6B7280]">/ mo</span>
                          </p>
                        </div>
                        <ArrowRight className="h-3.5 w-3.5 text-[#164E3B]" />
                      </div>

                      <div className="h-8 w-8 rounded-full bg-[#164E3B] text-white flex items-center justify-center shadow-lg ring-4 ring-[#164E3B]/25">
                        <MapPin className="h-4 w-4" />
                      </div>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => {
                        setActivePopupProperty(property);
                        onSelectProperty(property.id);
                      }}
                      className={`px-2.5 py-1 rounded-full text-xs font-extrabold tracking-tight font-mono shadow-md transition-all duration-200 cursor-pointer flex items-center gap-1 ${
                        isHovered
                          ? "bg-[#164E3B] text-white scale-110 shadow-lg ring-2 ring-[#164E3B]/30"
                          : "bg-white text-[#202520] hover:bg-[#164E3B] hover:text-white border border-[#E5E7EB]"
                      }`}
                    >
                      <span>{rentInK}</span>
                    </button>
                  )}
                </div>
              );
            })}
          </div>

          {/* Zoom Controls */}
          <div className="absolute bottom-5 right-5 z-30 flex flex-col items-center bg-white rounded-xl border border-[#E5E7EB] shadow-md overflow-hidden">
            <button
              type="button"
              onClick={() => setZoomLevel((z) => Math.min(z + 0.2, 2))}
              className="p-2 text-[#202520] hover:bg-[#F7F6F1] active:bg-[#E7F0E8] transition-colors border-b border-[#E5E7EB] cursor-pointer"
              aria-label="Zoom in"
            >
              <Plus className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => setZoomLevel((z) => Math.max(z - 0.2, 0.6))}
              className="p-2 text-[#202520] hover:bg-[#F7F6F1] active:bg-[#E7F0E8] transition-colors cursor-pointer"
              aria-label="Zoom out"
            >
              <Minus className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
