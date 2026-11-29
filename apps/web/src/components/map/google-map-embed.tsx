"use client";

import * as React from "react";
import {
  MapPin,
  ExternalLink,
  Layers,
  Navigation,
  Compass,
  Maximize2,
  ZoomIn,
  ZoomOut,
  Sparkles,
  CheckCircle2,
} from "lucide-react";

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
  const [mapType, setMapType] = React.useState<"m" | "k">("m"); // 'm' = Roadmap, 'k' = Satellite
  const [currentZoom, setCurrentZoom] = React.useState(zoom);
  const [isLoading, setIsLoading] = React.useState(true);

  // Construct query string: prefer coordinates if provided, otherwise full place string
  const searchQuery = React.useMemo(() => {
    if (latitude && longitude && latitude !== 0 && longitude !== 0) {
      return `${latitude},${longitude}`;
    }
    const parts = [locationName, locality, city, "India"].filter(Boolean);
    return parts.join(", ");
  }, [locationName, locality, city, latitude, longitude]);

  const embedUrl = React.useMemo(() => {
    const encoded = encodeURIComponent(searchQuery);
    return `https://maps.google.com/maps?q=${encoded}&t=${mapType}&z=${currentZoom}&ie=UTF8&iwloc=&output=embed`;
  }, [searchQuery, mapType, currentZoom]);

  const directGoogleMapsUrl = React.useMemo(() => {
    return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(searchQuery)}`;
  }, [searchQuery]);

  const directionsUrl = React.useMemo(() => {
    return `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(searchQuery)}`;
  }, [searchQuery]);

  return (
    <div
      className={`relative w-full rounded-2xl overflow-hidden border border-[#E5E7EB] bg-[#EDF3EC] shadow-sm select-none group ${className}`}
      style={{ height: typeof height === "number" ? `${height}px` : height }}
    >
      {/* Loading Skeleton Indicator */}
      {isLoading && (
        <div className="absolute inset-0 z-10 flex flex-col items-center justify-center bg-[#F7F6F1] animate-pulse">
          <div className="h-10 w-10 rounded-full bg-[#164E3B]/10 flex items-center justify-center text-[#164E3B] mb-2">
            <Compass className="h-5 w-5 animate-spin" />
          </div>
          <span className="text-xs font-bold text-[#164E3B]">Loading Google Maps...</span>
          <span className="text-[10px] text-[#6B7280]">{locationName}, {city}</span>
        </div>
      )}

      {/* Google Maps iFrame */}
      <iframe
        title={`Google Map of ${locationName}`}
        src={embedUrl}
        width="100%"
        height="100%"
        className="w-full h-full border-0 filter contrast-[1.02]"
        loading="lazy"
        allowFullScreen
        referrerPolicy="no-referrer-when-downgrade"
        onLoad={() => setIsLoading(false)}
      />

      {/* ── Top Bar Overlay Controls ── */}
      {showControls && (
        <div className="absolute top-3 inset-x-3 z-20 flex items-center justify-between gap-2 pointer-events-none">
          {/* Location Badge */}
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

          {/* Map Type Switcher (Roadmap vs Satellite) */}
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

      {/* ── Bottom Action Controls ── */}
      {showControls && (
        <div className="absolute bottom-3 inset-x-3 z-20 flex items-center justify-between pointer-events-none">
          {/* Open in Google Maps & Get Directions */}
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

          {/* Zoom Buttons */}
          <div className="pointer-events-auto flex items-center gap-1 bg-white/95 backdrop-blur-md rounded-xl border border-[#E5E7EB] shadow-sm p-1">
            <button
              type="button"
              onClick={() => setCurrentZoom((z) => Math.min(z + 1, 20))}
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
