"use client";

import * as React from "react";
import dynamic from "next/dynamic";
import Image from "next/image";
import {
  MapPin,
  Plus,
  Minus,
  Navigation,
  Compass,
  ExternalLink,
} from "lucide-react";
import { formatINR } from "@/lib/utils";
import type { PropertyCardData } from "@/data/types";

const LeafletMapInner = dynamic(
  () => import("@/components/map/leaflet-map-inner").then((mod) => mod.LeafletMapInner),
  {
    ssr: false,
    loading: () => (
      <div className="w-full h-full flex flex-col items-center justify-center bg-[#F7F6F1] text-[#164E3B] gap-2">
        <Compass className="h-5 w-5 animate-spin" />
        <span className="text-xs font-bold">Loading Interactive Stay Map...</span>
      </div>
    ),
  }
);

interface PropertyMapViewProps {
  properties: PropertyCardData[];
  selectedPropertyId: string | null;
  hoveredPropertyId: string | null;
  onSelectProperty: (id: string) => void;
  showTrueCost?: boolean;
  focusLocation?: string | null;
}

export function PropertyMapView({
  properties,
  selectedPropertyId,
  hoveredPropertyId,
  onSelectProperty,
  focusLocation,
}: PropertyMapViewProps) {
  const [mapType, setMapType] = React.useState<"m" | "k">("m");
  const [zoom, setZoom] = React.useState<number>(13);
  const [activePopupProperty, setActivePopupProperty] = React.useState<PropertyCardData | null>(
    properties[0] || null
  );

  React.useEffect(() => {
    if (selectedPropertyId) {
      const prop = properties.find((p) => p.id === selectedPropertyId);
      if (prop) setActivePopupProperty(prop);
    } else if (properties.length > 0) {
      setActivePopupProperty((prev) =>
        prev && properties.some((p) => p.id === prev.id) ? prev : properties[0]
      );
    }
  }, [selectedPropertyId, properties]);

  React.useEffect(() => {
    if (hoveredPropertyId) {
      const prop = properties.find((p) => p.id === hoveredPropertyId);
      if (prop) setActivePopupProperty(prop);
    }
  }, [hoveredPropertyId, properties]);

  const currentProperty = activePopupProperty || properties[0] || null;

  const markers = React.useMemo(
    () =>
      properties.map((p) => ({
        id: p.id,
        name: p.name,
        locality: p.locality,
        city: p.city,
        latitude: p.latitude,
        longitude: p.longitude,
        monthlyRentMin: p.monthlyRentMin,
      })),
    [properties]
  );

  return (
    <div className="relative w-full h-[640px] lg:h-[calc(100vh-180px)] rounded-2xl overflow-hidden border border-[#E5E7EB] bg-[#EDF3EC] select-none shadow-sm flex flex-col">
      {/* Top Overlay Controls: Street Map vs Satellite + Pin Count */}
      <div className="absolute top-3 inset-x-3 z-[400] flex items-center justify-between gap-2 pointer-events-none">
        <div className="pointer-events-auto flex items-center gap-1 bg-white/95 backdrop-blur-md p-1 rounded-xl border border-[#E5E7EB] shadow-md">
          <button
            type="button"
            onClick={() => setMapType("m")}
            className={`px-2.5 py-1 text-xs font-bold rounded-lg transition-all cursor-pointer ${
              mapType === "m"
                ? "bg-[#164E3B] text-white shadow-xs"
                : "text-[#6B7280] hover:text-[#202520]"
            }`}
          >
            Street Map
          </button>
          <button
            type="button"
            onClick={() => setMapType("k")}
            className={`px-2.5 py-1 text-xs font-bold rounded-lg transition-all cursor-pointer ${
              mapType === "k"
                ? "bg-[#164E3B] text-white shadow-xs"
                : "text-[#6B7280] hover:text-[#202520]"
            }`}
          >
            Satellite
          </button>
        </div>

        <div className="pointer-events-auto inline-flex items-center gap-1.5 rounded-full bg-white/95 backdrop-blur-md px-3 py-1.5 text-xs font-bold text-[#164E3B] shadow-md border border-[#E5E7EB]">
          <MapPin className="h-3.5 w-3.5" />
          <span>{properties.length} Stays Pinned</span>
        </div>
      </div>

      {/* Live Multi-Pin Interactive Leaflet Map */}
      <div className="relative w-full h-full">
        <LeafletMapInner
          markers={markers}
          selectedId={selectedPropertyId || currentProperty?.id}
          hoveredId={hoveredPropertyId}
          onSelectMarker={(id) => {
            const found = properties.find((p) => p.id === id);
            if (found) setActivePopupProperty(found);
            onSelectProperty(id);
          }}
          mapType={mapType}
          zoom={zoom}
          focusLocation={focusLocation}
        />

        {/* Zoom Controls */}
        <div className="absolute bottom-24 right-4 z-[400] flex flex-col items-center bg-white/95 backdrop-blur-md rounded-xl border border-[#E5E7EB] shadow-md overflow-hidden">
          <button
            type="button"
            onClick={() => setZoom((z) => Math.min(z + 1, 20))}
            className="p-2 text-[#202520] hover:bg-[#F7F6F1] border-b border-[#E5E7EB] cursor-pointer"
            aria-label="Zoom in"
          >
            <Plus className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => setZoom((z) => Math.max(z - 1, 5))}
            className="p-2 text-[#202520] hover:bg-[#F7F6F1] cursor-pointer"
            aria-label="Zoom out"
          >
            <Minus className="h-4 w-4" />
          </button>
        </div>

        {/* Floating Active Stay Card + Google Maps Directions Link */}
        {currentProperty && (
          <div className="absolute bottom-4 inset-x-4 z-[400] pointer-events-none">
            <div className="pointer-events-auto bg-white/95 backdrop-blur-md rounded-2xl border border-[#E5E7EB] p-3 shadow-xl max-w-sm mx-auto flex items-center justify-between gap-3">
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
                    currentProperty.latitude && currentProperty.longitude
                      ? `${currentProperty.latitude},${currentProperty.longitude}`
                      : `${currentProperty.name}, ${currentProperty.locality}, ${currentProperty.city}`
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="p-2 rounded-xl bg-emerald-50 text-[#164E3B] hover:bg-emerald-100 transition-colors cursor-pointer"
                  title="Open Directions in Google Maps"
                >
                  <Navigation className="h-4 w-4" />
                </a>
                <a
                  href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
                    currentProperty.latitude && currentProperty.longitude
                      ? `${currentProperty.latitude},${currentProperty.longitude}`
                      : `${currentProperty.name}, ${currentProperty.locality}, ${currentProperty.city}`
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="p-2 rounded-xl bg-slate-100 text-[#202520] hover:bg-slate-200 transition-colors cursor-pointer"
                  title="Open in Google Maps"
                >
                  <ExternalLink className="h-3.5 w-3.5" />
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
        )}
      </div>
    </div>
  );
}
