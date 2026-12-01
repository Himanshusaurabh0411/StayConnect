"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ShieldCheck,
  Sun,
  Utensils,
  BookOpen,
  ArrowRight,
  MapPin,
  Clock,
  CheckCircle2,
} from "lucide-react";
import { formatINR } from "@/lib/utils";

type PreviewTab = "roommate" | "cost" | "campus";

const CAMPUSES = [
  { id: "manit", name: "MANIT Bhopal", city: "Bhopal", dist: "450 m", walk: "6 min walk", avgRent: 6200 },
  { id: "christ", name: "Christ Univ", city: "Bengaluru", dist: "600 m", walk: "8 min walk", avgRent: 9500 },
  { id: "du", name: "DU North", city: "Delhi", dist: "350 m", walk: "5 min walk", avgRent: 8200 },
  { id: "symbi", name: "Symbiosis", city: "Pune", dist: "800 m", walk: "10 min walk", avgRent: 8900 },
];

export function HeroMotionVisual() {
  const [activeTab, setActiveTab] = React.useState<PreviewTab>("roommate");
  const [sleepPref, setSleepPref] = React.useState<"early" | "night">("early");
  const [dietPref, setDietPref] = React.useState<"veg" | "both">("veg");
  const [studyPref, setStudyPref] = React.useState<"quiet" | "social">("quiet");
  const [selectedCampus, setSelectedCampus] = React.useState(CAMPUSES[0]);

  const baseRent = 6500;
  const electricity = 550;
  const stayConnectTotal = baseRent + electricity;
  const brokerMonthlyTotal = baseRent + Math.round(baseRent / 10) + 1650 + 1000;

  return (
    <div
      className="relative w-full max-w-md mx-auto lg:ml-auto"
      style={{ perspective: "1000px", transformStyle: "preserve-3d" }}
    >
      {/* Subtle 3D back-plane accent for multi-plane depth */}
      <div
        className="hidden sm:block absolute -inset-2 rounded-2xl bg-emerald-400/10 border border-emerald-400/20 blur-[1px] pointer-events-none"
        style={{ transform: "translateZ(-20px) translateY(8px)" }}
        aria-hidden="true"
      />

      {/* Primary 3D Dark Frosted Glass Card */}
      <div
        className="relative rounded-2xl bg-white/10 backdrop-blur-xl border border-white/15 shadow-2xl overflow-hidden text-white"
        style={{ transform: "translateZ(30px)" }}
      >
        {/* Header + Section Switcher */}
        <div className="px-4 pt-3 pb-2.5 bg-black/25 border-b border-white/10">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold text-white tracking-tight">
              Verified Flatmate &amp; PG Preview
            </span>
            <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-400">
              <ShieldCheck className="h-3.5 w-3.5" />
              <span>On-site checked</span>
            </span>
          </div>

          <div className="grid grid-cols-3 gap-1 rounded-xl bg-black/30 p-1 border border-white/10">
            <button
              type="button"
              onClick={() => setActiveTab("roommate")}
              className={`px-2 py-1 rounded-lg text-[11px] font-bold transition-colors cursor-pointer truncate ${
                activeTab === "roommate"
                  ? "bg-emerald-400 text-[#070d0b]"
                  : "text-white/75 hover:text-white"
              }`}
            >
              Roommate Match
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("cost")}
              className={`px-2 py-1 rounded-lg text-[11px] font-bold transition-colors cursor-pointer truncate ${
                activeTab === "cost"
                  ? "bg-emerald-400 text-[#070d0b]"
                  : "text-white/75 hover:text-white"
              }`}
            >
              True Cost
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("campus")}
              className={`px-2 py-1 rounded-lg text-[11px] font-bold transition-colors cursor-pointer truncate ${
                activeTab === "campus"
                  ? "bg-emerald-400 text-[#070d0b]"
                  : "text-white/75 hover:text-white"
              }`}
            >
              Near Campus
            </button>
          </div>
        </div>

        {/* Tab 1: Roommate Match */}
        {activeTab === "roommate" && (
          <div className="p-3.5 space-y-3">
            {/* Monochrome Lucide Preference Chips */}
            <div className="grid grid-cols-3 gap-1.5">
              <button
                type="button"
                onClick={() => setSleepPref(sleepPref === "early" ? "night" : "early")}
                className={`flex items-center justify-center gap-1 px-2 py-1.5 rounded-lg border text-[11px] font-semibold transition-colors cursor-pointer ${
                  sleepPref === "early"
                    ? "bg-emerald-400/20 border-emerald-400/40 text-emerald-300"
                    : "bg-white/5 border-white/10 text-white/75"
                }`}
              >
                <Sun className="h-3 w-3 shrink-0" />
                <span className="truncate">{sleepPref === "early" ? "Early Riser" : "Night Owl"}</span>
              </button>

              <button
                type="button"
                onClick={() => setDietPref(dietPref === "veg" ? "both" : "veg")}
                className={`flex items-center justify-center gap-1 px-2 py-1.5 rounded-lg border text-[11px] font-semibold transition-colors cursor-pointer ${
                  dietPref === "veg"
                    ? "bg-emerald-400/20 border-emerald-400/40 text-emerald-300"
                    : "bg-white/5 border-white/10 text-white/75"
                }`}
              >
                <Utensils className="h-3 w-3 shrink-0" />
                <span className="truncate">{dietPref === "veg" ? "Pure Veg" : "Any Diet"}</span>
              </button>

              <button
                type="button"
                onClick={() => setStudyPref(studyPref === "quiet" ? "social" : "quiet")}
                className={`flex items-center justify-center gap-1 px-2 py-1.5 rounded-lg border text-[11px] font-semibold transition-colors cursor-pointer ${
                  studyPref === "quiet"
                    ? "bg-emerald-400/20 border-emerald-400/40 text-emerald-300"
                    : "bg-white/5 border-white/10 text-white/75"
                }`}
              >
                <BookOpen className="h-3 w-3 shrink-0" />
                <span className="truncate">{studyPref === "quiet" ? "Quiet Study" : "Social"}</span>
              </button>
            </div>

            {/* Resident + Paired Bedroom Thumbnail */}
            <div className="rounded-xl border border-white/15 bg-black/25 p-3 space-y-2.5">
              <div className="flex items-center gap-2.5">
                <div className="relative h-10 w-10 rounded-full overflow-hidden shrink-0 border border-white/25">
                  <Image
                    src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=160&q=80"
                    alt="Ananya Iyer"
                    fill
                    sizes="40px"
                    className="object-cover"
                  />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-xs font-bold text-white truncate">Ananya Iyer</h3>
                    <span className="inline-flex items-center gap-1 rounded-md bg-emerald-400/20 border border-emerald-400/35 px-1.5 py-0.5 text-[10px] font-bold text-emerald-300 shrink-0">
                      <ShieldCheck className="h-3 w-3" />
                      <span>Aadhaar Verified</span>
                    </span>
                  </div>
                  <p className="text-[11px] text-white/70 truncate">
                    MANIT Bhopal • 2nd Year CSE
                  </p>
                </div>
              </div>

              <Link
                href="/properties/sunrise-student-haven-pg-kolar-road"
                className="flex items-center gap-2.5 pt-2.5 border-t border-white/10 group"
              >
                <div className="relative h-12 w-14 rounded-lg overflow-hidden shrink-0 border border-white/15">
                  <Image
                    src="https://images.unsplash.com/photo-1555854877-bab0e564b8d5?auto=format&fit=crop&w=240&q=80"
                    alt="Sunrise Haven PG bedroom"
                    fill
                    sizes="56px"
                    className="object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-bold text-white group-hover:text-emerald-300 truncate">
                    Sunrise Haven PG • Near Campus Gate
                  </p>
                  <p className="text-[11px] text-white/75 truncate">
                    ₹6,500/mo • Food + Wi-Fi Included
                  </p>
                </div>
                <span className="text-[10px] font-bold text-emerald-300 shrink-0">
                  2 Beds
                </span>
              </Link>
            </div>

            <div className="flex items-center gap-2">
              <Link
                href="/roommates"
                className="flex-1 inline-flex items-center justify-center gap-1.5 h-8 rounded-xl bg-emerald-400 hover:bg-emerald-300 text-[#070d0b] text-xs font-bold transition-colors"
              >
                <span>View Roommates</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
              <Link
                href="/properties?q=MANIT"
                className="inline-flex items-center justify-center px-3 h-8 rounded-xl bg-white/10 hover:bg-white/20 border border-white/15 text-white text-xs font-semibold transition-colors"
              >
                See Stays
              </Link>
            </div>
          </div>
        )}

        {/* Tab 2: True Cost Breakdown */}
        {activeTab === "cost" && (
          <div className="p-3.5 space-y-2.5">
            <div className="rounded-xl border border-white/15 bg-black/25 p-3 space-y-1.5 text-xs">
              <div className="flex justify-between">
                <span className="text-white/70">Sunrise Haven PG (2-Sharing)</span>
                <span className="font-bold text-white tabular-nums">{formatINR(baseRent)}/mo</span>
              </div>
              <div className="flex justify-between">
                <span className="text-white/70">Meals &amp; 200 Mbps Wi-Fi</span>
                <span className="font-semibold text-emerald-400">Included</span>
              </div>
              <div className="flex justify-between">
                <span className="text-white/70">Govt. Sub-meter Power</span>
                <span className="font-semibold text-white tabular-nums">~{formatINR(electricity)}/mo</span>
              </div>
              <div className="pt-1.5 border-t border-white/10 flex justify-between items-baseline">
                <span className="font-bold text-white">Estimated Monthly Total</span>
                <span className="text-sm font-extrabold text-emerald-400 tabular-nums">
                  {formatINR(stayConnectTotal)}/mo
                </span>
              </div>
            </div>

            <div className="flex items-center justify-between px-3 py-2 rounded-xl bg-white/10 border border-white/10 text-[11px]">
              <span className="text-white/80">Typical broker PG total</span>
              <span className="font-bold text-rose-300 line-through tabular-nums">
                {formatINR(brokerMonthlyTotal)}/mo
              </span>
            </div>

            <Link
              href="/properties"
              className="w-full inline-flex items-center justify-center gap-1.5 h-8 rounded-xl bg-emerald-400 hover:bg-emerald-300 text-[#070d0b] text-xs font-bold transition-colors"
            >
              <span>Compare Transparent Stays</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        )}

        {/* Tab 3: Near Campus */}
        {activeTab === "campus" && (
          <div className="p-3.5 space-y-2.5">
            <div className="grid grid-cols-2 gap-1.5">
              {CAMPUSES.map((campus) => (
                <button
                  key={campus.id}
                  type="button"
                  onClick={() => setSelectedCampus(campus)}
                  className={`px-2.5 py-1.5 rounded-lg border text-left transition-colors cursor-pointer ${
                    selectedCampus.id === campus.id
                      ? "bg-emerald-400 text-[#070d0b] border-emerald-400 font-bold"
                      : "bg-white/5 border-white/10 text-white/85 hover:bg-white/10"
                  }`}
                >
                  <p className="text-[11px] font-bold truncate">{campus.name}</p>
                  <p className={`text-[10px] ${selectedCampus.id === campus.id ? "text-[#070d0b]/75" : "text-white/60"}`}>
                    {campus.city} • {campus.dist}
                  </p>
                </button>
              ))}
            </div>

            <div className="rounded-xl border border-white/15 bg-black/25 p-3 grid grid-cols-2 gap-2 text-xs">
              <div>
                <span className="text-[10px] text-white/65 flex items-center gap-1">
                  <Clock className="h-3 w-3 text-emerald-400" />
                  Campus Gate
                </span>
                <p className="font-bold text-white mt-0.5">{selectedCampus.walk}</p>
              </div>
              <div>
                <span className="text-[10px] text-white/65 flex items-center gap-1">
                  <MapPin className="h-3 w-3 text-emerald-400" />
                  Avg. Rent
                </span>
                <p className="font-bold text-white tabular-nums mt-0.5">{formatINR(selectedCampus.avgRent)}/mo</p>
              </div>
              <div className="col-span-2 pt-1.5 border-t border-white/10 flex items-center gap-1.5 text-[10px] text-emerald-300 font-medium">
                <CheckCircle2 className="h-3 w-3 shrink-0" />
                <span>CCTV-lit streets &amp; tiffin spots within 300 m</span>
              </div>
            </div>

            <Link
              href={`/properties?q=${encodeURIComponent(selectedCampus.name)}`}
              className="w-full inline-flex items-center justify-center gap-1.5 h-8 rounded-xl bg-emerald-400 hover:bg-emerald-300 text-[#070d0b] text-xs font-bold transition-colors"
            >
              <span>Stays Near {selectedCampus.name}</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
