"use client";

import * as React from "react";
import {
  MapPin,
  Navigation,
  Footprints,
  Bike,
  Train,
  Car,
  Clock,
  IndianRupee,
  ShieldCheck,
  Building,
  GraduationCap,
  Sparkles,
  HeartPulse,
  Lightbulb,
  CheckCircle2,
} from "lucide-react";

interface CommuteCalculatorWidgetProps {
  propertyCity?: string;
  propertyLocality?: string;
}

const CITY_DESTINATIONS: Record<string, Array<{ name: string; type: "campus" | "office"; distanceKm: number }>> = {
  bhopal: [
    { name: "MANIT Bhopal (Campus Gate 1)", type: "campus", distanceKm: 1.2 },
    { name: "LNCT Engineering College, Kolar", type: "campus", distanceKm: 4.5 },
    { name: "AIIMS Bhopal, Saket Nagar", type: "campus", distanceKm: 5.8 },
    { name: "MP Nagar Zone 2 (Coaching Hub)", type: "campus", distanceKm: 2.4 },
    { name: "BHEL Govindpura Industrial Area", type: "office", distanceKm: 6.2 },
  ],
  bangalore: [
    { name: "Christ University, Hosur Road", type: "campus", distanceKm: 2.1 },
    { name: "Manyata Tech Park, Hebbal", type: "office", distanceKm: 5.4 },
    { name: "Koramangala 5th Block Startup Hub", type: "office", distanceKm: 1.6 },
    { name: "NIFT Bangalore, HSR Layout", type: "campus", distanceKm: 3.2 },
  ],
  delhi: [
    { name: "DU North Campus (SRCC / Hansraj)", type: "campus", distanceKm: 1.8 },
    { name: "DU South Campus (Venky / Benito Juarez)", type: "campus", distanceKm: 3.5 },
    { name: "Cyber City Metro Station, Gurgaon", type: "office", distanceKm: 8.2 },
    { name: "Connaught Place Financial Center", type: "office", distanceKm: 4.6 },
  ],
};

export function CommuteCalculatorWidget({
  propertyCity = "bhopal",
  propertyLocality = "Kolar Road",
}: CommuteCalculatorWidgetProps) {
  const cityKey = propertyCity.toLowerCase() in CITY_DESTINATIONS ? propertyCity.toLowerCase() : "bhopal";
  const destinations = CITY_DESTINATIONS[cityKey] || CITY_DESTINATIONS.bhopal;

  const [selectedDestinationIndex, setSelectedDestinationIndex] = React.useState(0);
  const [commuteMode, setCommuteMode] = React.useState<"walk" | "bike" | "metro" | "auto">("walk");

  const destination = destinations[selectedDestinationIndex] || destinations[0];
  const dist = destination.distanceKm;

  // Speeds in km/h & cost per km
  const modes = {
    walk: { label: "Walking", icon: Footprints, speed: 4.8, costPerKm: 0 },
    bike: { label: "2-Wheeler / Bike", icon: Bike, speed: 28, costPerKm: 2.5 },
    metro: { label: "Metro / Transit", icon: Train, speed: 32, costPerKm: 3.2 },
    auto: { label: "Auto / Cab", icon: Car, speed: 22, costPerKm: 12 },
  };

  const activeMode = modes[commuteMode];
  const durationMins = Math.max(3, Math.round((dist / activeMode.speed) * 60));
  const dailyCost = Math.round(dist * activeMode.costPerKm * 2); // 2-way commute
  const monthlyCost = dailyCost * 24; // 24 working/college days

  return (
    <div className="rounded-3xl border border-[#E5E7EB] bg-white p-5 sm:p-6 shadow-2xs space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-4 border-b border-[#E5E7EB]">
        <div className="flex items-center gap-2.5">
          <div className="h-9 w-9 rounded-xl bg-[#E7F0E8] border border-[#C8DEC9] text-[#164E3B] flex items-center justify-center shrink-0">
            <Navigation className="h-4 w-4" />
          </div>
          <div>
            <h3 className="text-base font-black text-[#202520] tracking-tight">
              Campus &amp; Commute Intelligence
            </h3>
            <p className="text-xs text-[#6B7280]">
              Real travel time from {propertyLocality} to major campuses &amp; offices
            </p>
          </div>
        </div>

        <span className="self-start sm:self-auto text-[11px] font-bold text-[#164E3B] bg-[#E7F0E8] px-2.5 py-1 rounded-full border border-[#C8DEC9]">
          Direct Route
        </span>
      </div>

      {/* Target Destination Dropdown */}
      <div className="space-y-1.5">
        <label className="text-xs font-bold text-[#202520] flex items-center gap-1.5">
          <MapPin className="h-3.5 w-3.5 text-[#164E3B]" />
          <span>Select your Campus / Office destination:</span>
        </label>
        <select
          value={selectedDestinationIndex}
          onChange={(e) => setSelectedDestinationIndex(Number(e.target.value))}
          className="w-full p-2.5 rounded-xl border border-[#E5E7EB] bg-[#FAF9F6] text-xs font-bold text-[#202520] focus:outline-none focus:border-[#164E3B] cursor-pointer"
        >
          {destinations.map((d, idx) => (
            <option key={d.name} value={idx}>
              {d.name} ({d.distanceKm} km away)
            </option>
          ))}
        </select>
      </div>

      {/* Mode of Transport Pills */}
      <div className="space-y-1.5">
        <span className="text-xs font-bold text-[#202520] block">Mode of Commute</span>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          {(["walk", "bike", "metro", "auto"] as const).map((m) => {
            const item = modes[m];
            const Icon = item.icon;
            const isSelected = commuteMode === m;
            return (
              <button
                key={m}
                type="button"
                onClick={() => setCommuteMode(m)}
                className={`p-2.5 rounded-xl border text-left transition-all flex items-center gap-2 cursor-pointer ${
                  isSelected
                    ? "border-[#164E3B] bg-[#E7F0E8] text-[#164E3B] font-bold shadow-xs"
                    : "border-[#E5E7EB] bg-[#FAF9F6] text-[#202520] hover:bg-white"
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span className="text-xs truncate">{item.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Computed Commute KPI Strip */}
      <div className="grid grid-cols-3 gap-3 p-4 rounded-2xl bg-[#FAF9F6] border border-[#E5E7EB]">
        <div>
          <span className="text-[10px] text-[#6B7280] uppercase tracking-wider block">Est. Duration</span>
          <span className="text-lg sm:text-xl font-black text-[#164E3B] font-mono">
            {durationMins} mins
          </span>
        </div>
        <div>
          <span className="text-[10px] text-[#6B7280] uppercase tracking-wider block">One-Way Distance</span>
          <span className="text-lg sm:text-xl font-black text-[#202520] font-mono">
            {dist} km
          </span>
        </div>
        <div>
          <span className="text-[10px] text-[#6B7280] uppercase tracking-wider block">Daily Travel Cost</span>
          <span className="text-lg sm:text-xl font-black text-[#202520] font-mono">
            {dailyCost === 0 ? "Free (₹0)" : `₹${dailyCost}/day`}
          </span>
        </div>
      </div>

      {/* Neighborhood Safety & Micro-Amenities Score */}
      <div className="pt-2 border-t border-[#E5E7EB] space-y-2.5">
        <span className="text-xs font-bold text-[#202520] block">
          Neighborhood Walkability &amp; Safety Audit
        </span>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
          <div className="flex items-center gap-2 p-2.5 rounded-xl bg-[#FAF9F6] border border-[#E5E7EB]">
            <Train className="h-4 w-4 text-[#164E3B] shrink-0" />
            <div className="truncate">
              <span className="font-bold text-[#202520] block">Transit / Metro:</span>
              <span className="text-[11px] text-[#6B7280]">Bus Stop: 120m • Metro: 1.1 km</span>
            </div>
          </div>

          <div className="flex items-center gap-2 p-2.5 rounded-xl bg-[#FAF9F6] border border-[#E5E7EB]">
            <HeartPulse className="h-4 w-4 text-[#164E3B] shrink-0" />
            <div className="truncate">
              <span className="font-bold text-[#202520] block">24/7 Pharmacy:</span>
              <span className="text-[11px] text-[#6B7280]">Apollo Pharmacy: 250m walk</span>
            </div>
          </div>

          <div className="flex items-center gap-2 p-2.5 rounded-xl bg-[#FAF9F6] border border-[#E5E7EB]">
            <Lightbulb className="h-4 w-4 text-[#164E3B] shrink-0" />
            <div className="truncate">
              <span className="font-bold text-[#202520] block">Night Street Lighting:</span>
              <span className="text-[11px] text-[#6B7280]">Well-lit colony road • CCTV Active</span>
            </div>
          </div>

          <div className="flex items-center gap-2 p-2.5 rounded-xl bg-[#FAF9F6] border border-[#E5E7EB]">
            <ShieldCheck className="h-4 w-4 text-[#164E3B] shrink-0" />
            <div className="truncate">
              <span className="font-bold text-[#202520] block">Mess / Food Hub:</span>
              <span className="text-[11px] text-[#6B7280]">4 Verified Tiffin Centers within 500m</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
