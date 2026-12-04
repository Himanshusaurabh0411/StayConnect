"use client";

import * as React from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { resolveStateCityCoords } from "@/data/india-states-districts";

export interface MapMarkerItem {
  id: string;
  name: string;
  locality?: string;
  city?: string;
  latitude?: number;
  longitude?: number;
  monthlyRentMin?: number;
}

interface LeafletMapInnerProps {
  markers: MapMarkerItem[];
  selectedId?: string | null;
  hoveredId?: string | null;
  onSelectMarker?: (id: string) => void;
  mapType?: "m" | "k";
  zoom?: number;
  focusLocation?: string | null;
}

const CITY_COORDS: Record<string, [number, number]> = {
  noida: [28.5672, 77.321],
  delhi: [28.6863, 77.2217],
  bhopal: [23.2156, 77.4126],
  bangalore: [12.9352, 77.6245],
  bengaluru: [12.9352, 77.6245],
  mumbai: [19.1136, 72.8697],
  pune: [18.5204, 73.8567],
  hyderabad: [17.4401, 78.3489],
};

function resolveCoords(item: MapMarkerItem, idx: number): [number, number] {
  if (
    typeof item.latitude === "number" &&
    typeof item.longitude === "number" &&
    item.latitude !== 0 &&
    item.longitude !== 0
  ) {
    return [item.latitude, item.longitude];
  }
  const cityKey = (item.city || "").toLowerCase().trim();
  const base = CITY_COORDS[cityKey] || resolveStateCityCoords(item.city)?.coords || [28.6139, 77.209];
  // Slight deterministic spread when fallback city coordinates are used
  return [base[0] + (idx % 3) * 0.008, base[1] + ((idx + 1) % 3) * 0.008];
}

function escapeHtml(raw: string): string {
  return raw
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

export function LeafletMapInner({
  markers,
  selectedId,
  hoveredId,
  onSelectMarker,
  mapType = "m",
  zoom = 14,
  focusLocation,
}: LeafletMapInnerProps) {
  const containerRef = React.useRef<HTMLDivElement>(null);
  const mapRef = React.useRef<L.Map | null>(null);
  const tileLayerRef = React.useRef<L.TileLayer | null>(null);
  const markerLayerRef = React.useRef<L.LayerGroup | null>(null);

  // Initialize Leaflet map instance once
  React.useEffect(() => {
    const el = containerRef.current;
    if (!el || mapRef.current) return;

    const focusResolved = resolveStateCityCoords(focusLocation);
    const firstCoords = markers[0]
      ? resolveCoords(markers[0], 0)
      : focusResolved?.coords || [22.5, 78.96];
    const map = L.map(el, {
      center: firstCoords as [number, number],
      zoom: markers.length > 0 ? zoom : focusResolved ? (focusResolved.isState ? 7 : 12) : 5,
      zoomControl: false,
      attributionControl: true,
    });

    const layerGroup = L.layerGroup().addTo(map);
    mapRef.current = map;
    markerLayerRef.current = layerGroup;

    // Watch container size changes so toggling hidden/visible on mobile renders full tiles cleanly
    const resizeTimer = setTimeout(() => {
      map.invalidateSize();
    }, 150);

    let observer: ResizeObserver | null = null;
    if (typeof ResizeObserver !== "undefined") {
      observer = new ResizeObserver(() => {
        if (!mapRef.current) return;
        mapRef.current.invalidateSize({ animate: false });
      });
      observer.observe(el);
    }

    return () => {
      clearTimeout(resizeTimer);
      observer?.disconnect();
      map.remove();
      mapRef.current = null;
      tileLayerRef.current = null;
      markerLayerRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // High-resolution Google Maps Street (lyrs=m) & Hybrid Satellite (lyrs=y) tiles with Retina clarity + OSM fallback
  React.useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    if (tileLayerRef.current) {
      map.removeLayer(tileLayerRef.current);
    }

    const isSatellite = mapType === "k";
    const googleTileUrl = isSatellite
      ? "https://mt{s}.google.com/vt/lyrs=y&hl=en&x={x}&y={y}&z={z}"
      : "https://mt{s}.google.com/vt/lyrs=m&hl=en&x={x}&y={y}&z={z}";

    let switchedToFallback = false;
    const layer = L.tileLayer(googleTileUrl, {
      subdomains: ["0", "1", "2", "3"],
      maxNativeZoom: 20,
      maxZoom: 20,
      detectRetina: true,
      attribution: "Map data &copy; Google",
    });

    layer.on("tileerror", () => {
      if (switchedToFallback || !mapRef.current) return;
      switchedToFallback = true;
      layer.setUrl(
        isSatellite
          ? "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}"
          : "https://tile.openstreetmap.org/{z}/{x}/{y}.png"
      );
    });

    layer.addTo(map);
    tileLayerRef.current = layer;
  }, [mapType]);

  // Sync external zoom prop when changed from custom UI controls
  React.useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    if (map.getZoom() !== zoom) {
      map.setZoom(zoom);
    }
  }, [zoom]);

  // Render markers & fit bounds whenever properties or selection change
  const boundsKeyRef = React.useRef<string>("");

  React.useEffect(() => {
    const map = mapRef.current;
    const layer = markerLayerRef.current;
    if (!map || !layer) return;

    layer.clearLayers();

    if (markers.length === 0) {
      const focusResolved = resolveStateCityCoords(focusLocation);
      const focusKey = `empty:${focusLocation || "india"}`;
      if (focusResolved) {
        const pinIcon = L.divIcon({
          className: "stayconnect-focus-pin",
          html: `<div style="display:inline-flex;align-items:center;gap:6px;padding:6px 12px;border-radius:9999px;background:#164E3B;color:#fff;font-weight:700;font-size:12px;box-shadow:0 4px 14px rgba(0,0,0,0.25);white-space:nowrap;transform:translate(-50%,-50%);">${escapeHtml(
            focusLocation || "India"
          )}</div>`,
          iconSize: [0, 0],
          iconAnchor: [0, 0],
        });
        L.marker(focusResolved.coords, { icon: pinIcon }).addTo(layer);
        if (focusKey !== boundsKeyRef.current) {
          boundsKeyRef.current = focusKey;
          map.setView(focusResolved.coords, focusResolved.isState ? 7 : 12);
        }
      } else if (focusKey !== boundsKeyRef.current) {
        boundsKeyRef.current = focusKey;
        map.setView([22.5, 78.96], 5);
      }
      return;
    }

    const coordsList: [number, number][] = [];

    markers.forEach((item, idx) => {
      const coords = resolveCoords(item, idx);
      coordsList.push(coords);

      const isActive = item.id === selectedId || item.id === hoveredId;
      const priceLabel = item.monthlyRentMin
        ? `₹${(item.monthlyRentMin / 1000).toFixed(1).replace(".0", "")}k`
        : escapeHtml(item.name.slice(0, 14));

      const icon = L.divIcon({
        className: "stayconnect-map-pin",
        html: `<div style="
          display:inline-flex;
          align-items:center;
          gap:4px;
          padding:${isActive ? "5px 11px" : "4px 9px"};
          border-radius:9999px;
          background:${isActive ? "#164E3B" : "#FFFFFF"};
          color:${isActive ? "#FFFFFF" : "#113829"};
          border:2px solid ${isActive ? "#10B981" : "#164E3B"};
          font-weight:800;
          font-size:12px;
          line-height:1;
          box-shadow:0 4px 12px rgba(0,0,0,0.22);
          white-space:nowrap;
          transform:translate(-50%,-50%) scale(${isActive ? "1.12" : "1"});
          cursor:pointer;
        ">${priceLabel}</div>`,
        iconSize: [0, 0],
        iconAnchor: [0, 0],
      });

      const marker = L.marker(coords, {
        icon,
        zIndexOffset: isActive ? 500 : 10,
      }).addTo(layer);

      marker.bindTooltip(
        `<div style="font-size:11px;font-weight:700;color:#113829">${escapeHtml(
          item.name
        )}</div><div style="font-size:10px;color:#475569">${escapeHtml(
          [item.locality, item.city].filter(Boolean).join(", ")
        )}</div>`,
        { direction: "top", offset: [0, -14] }
      );

      if (onSelectMarker) {
        marker.on("click", () => onSelectMarker(item.id));
      }
    });

    const newKey = `${focusLocation || ""}:${markers.map((m) => m.id).join(",")}`;
    if (newKey !== boundsKeyRef.current) {
      boundsKeyRef.current = newKey;
      if (coordsList.length === 1) {
        map.setView(coordsList[0], zoom);
      } else {
        const bounds = L.latLngBounds(coordsList);
        map.fitBounds(bounds, { padding: [45, 45], maxZoom: 14 });
      }
    }
  }, [markers, selectedId, hoveredId, onSelectMarker, zoom, focusLocation]);

  return (
    <div
      ref={containerRef}
      className="w-full h-full bg-[#EBF2EA]"
      style={{ zIndex: 1 }}
    />
  );
}
