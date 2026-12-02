"use client";

import * as React from "react";
import dynamic from "next/dynamic";
import {
  MapPin,
  ExternalLink,
  Navigation,
  ZoomIn,
  ZoomOut,
  Compass,
} from "lucide-react";

const LeafletMapInner = dynamic(
  () => import("./leaflet-map-inner").then((mod) => mod.LeafletMapInner),
  {
    ssr: false,
    loading: () => (
      <div className="w-full h-full flex flex-col items-center justify-center bg-[#F7F6F1] text-[#164E3B] gap-2">
        <Compass className="h-5 w-5 animate-spin" />
        <span className="text-xs font-bold">Loading Interactive Map...</span>
      </div>
    ),
  }
);

interface GoogleMapEmbedProps {
  locationName: string;
  locality?: string;
  city?: string;
  latitude?: number;
  longitude?: number;
  zoom?: number;
  height?: string | number;
  className?: string;
  showControls?: boolean;
  pinTitle?: string;
}

export function GoogleMapEmbed({
  locationName,
  locality = "Kolar Road",
  city = "Bhopal",
  latitude,
  longitude,
  zoom = 15,
  height = "100%",
  className = "",
  showControls = true,
  pinTitle,
}: GoogleMapEmbedProps) {
  const [mapType, setMapType] = React.useState<"m" | "k">("m");
  const [currentZoom, setCurrentZoom] = React.useState(zoom);

  const searchQuery = React.useMemo(() => {
    if (latitude && longitude && latitude !== 0 && longitude !== 0) {
      return `${latitude},${longitude}`;
    }
    return [locationName, locality, city, "India"].filter(Boolean).join(", ");
  }, [locationName, locality, city, latitude, longitude]);

  const directGoogleMapsUrl = React.useMemo(() => {
    return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(searchQuery)}`;
  }, [searchQuery]);

  const directionsUrl = React.useMemo(() => {
    return `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(searchQuery)}`;
  }, [searchQuery]);

  const singleMarker = React.useMemo(
    () => [
      {
        id: "single-stay",
        name: pinTitle || locationName,
        locality,
        city,
        latitude,
        longitude,
      },
    ],
    [pinTitle, locationName, locality, city, latitude, longitude]
  );

  return (
    <div
      className={`relative w-full rounded-2xl overflow-hidden border border-[#E5E7EB] bg-[#EDF3EC] shadow-sm select-none group ${className}`}
      style={{ height: typeof height === "number" ? `${height}px` : height }}
    >
      <LeafletMapInner
        markers={singleMarker}
        selectedId="single-stay"
        mapType={mapType}
        zoom={currentZoom}
      />

      {showControls && (
        <div className="absolute top-3 inset-x-3 z-[400] flex items-center justify-between gap-2 pointer-events-none">
          <div className="pointer-events-auto flex items-center gap-2 bg-white/95 backdrop-blur-md px-3 py-1.5 rounded-xl border border-[#E5E7EB] shadow-sm max-w-[70%] sm:max-w-none">
            <div className="h-5 w-5 rounded-md bg-[#164E3B] text-white flex items-center justify-center shrink-0">
              <MapPin className="h-3 w-3" />
            </div>
            <div className="truncate">
              <span className="block text-xs font-bold text-[#202520] truncate">
                {pinTitle || locationName}
              </span>
              <span className="block text-[10px] text-[#6B7280] truncate">
                {locality}, {city}
              </span>
            </div>
          </div>

          <div className="pointer-events-auto flex items-center gap-1 bg-white/95 backdrop-blur-md p-1 rounded-xl border border-[#E5E7EB] shadow-sm">
            <button
              type="button"
              onClick={() => setMapType("m")}
              className={`px-2 py-1 text-[11px] font-bold rounded-lg transition-colors cursor-pointer ${
                mapType === "m"
                  ? "bg-[#164E3B] text-white shadow-2xs"
                  : "text-[#6B7280] hover:text-[#202520]"
              }`}
            >
              Map
            </button>
            <button
              type="button"
              onClick={() => setMapType("k")}
              className={`px-2 py-1 text-[11px] font-bold rounded-lg transition-colors cursor-pointer ${
                mapType === "k"
                  ? "bg-[#164E3B] text-white shadow-2xs"
                  : "text-[#6B7280] hover:text-[#202520]"
              }`}
            >
              Satellite
            </button>
          </div>
        </div>
      )}

      {showControls && (
        <div className="absolute bottom-3 inset-x-3 z-[400] flex items-center justify-between pointer-events-none">
          <div className="pointer-events-auto flex items-center gap-2">
            <a
              href={directionsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#164E3B] hover:bg-[#103C2E] text-white text-xs font-bold shadow-md active:scale-95 transition-all cursor-pointer"
            >
              <Navigation className="h-3.5 w-3.5" />
              <span>Get Directions</span>
            </a>

            <a
              href={directGoogleMapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white hover:bg-[#FAF9F6] text-[#202520] text-xs font-bold border border-[#E5E7EB] shadow-md active:scale-95 transition-all cursor-pointer hidden sm:inline-flex"
            >
              <span>View in Google Maps</span>
              <ExternalLink className="h-3 w-3 text-[#6B7280]" />
            </a>
          </div>

          <div className="pointer-events-auto flex items-center gap-1 bg-white/95 backdrop-blur-md rounded-xl border border-[#E5E7EB] shadow-sm p-1">
            <button
              type="button"
              onClick={() => setCurrentZoom((z) => Math.min(z + 1, 18))}
              className="h-7 w-7 rounded-lg text-[#202520] hover:bg-[#F7F6F1] flex items-center justify-center transition-colors cursor-pointer"
              aria-label="Zoom in"
            >
              <ZoomIn className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={() => setCurrentZoom((z) => Math.max(z - 1, 10))}
              className="h-7 w-7 rounded-lg text-[#202520] hover:bg-[#F7F6F1] flex items-center justify-center transition-colors cursor-pointer"
              aria-label="Zoom out"
            >
              <ZoomOut className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
