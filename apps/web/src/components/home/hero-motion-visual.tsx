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
import { Button } from "@/components/ui/button";
import { formatINR } from "@/lib/utils";

type PreviewTab = "roommate" | "cost" | "campus";

const CAMPUSES = [
  { id: "amity", name: "Amity Noida (Sec 126)", city: "Noida", dist: "400 m", walk: "5 min walk", avgRent: 8500 },
  { id: "du", name: "DU North Campus", city: "Delhi", dist: "600 m", walk: "7 min walk", avgRent: 10500 },
  { id: "manit", name: "MANIT Bhopal", city: "Bhopal", dist: "1.8 km", walk: "7 min cycle", avgRent: 7800 },
  { id: "christ", name: "Koramangala 5th Blk", city: "Bengaluru", dist: "600 m", walk: "8 min walk", avgRent: 9500 },
];

export function HeroMotionVisual() {
  const [activeTab, setActiveTab] = React.useState<PreviewTab>("roommate");
  const [sleepPref, setSleepPref] = React.useState<"early" | "night">("early");
  const [dietPref, setDietPref] = React.useState<"veg" | "both">("veg");
  const [studyPref, setStudyPref] = React.useState<"quiet" | "social">("quiet");
  const [selectedCampus, setSelectedCampus] = React.useState(CAMPUSES[0]);

  const baseRent = 7800;
  const electricity = 500;
  const stayConnectTotal = baseRent + electricity;
  const brokerMonthlyTotal = baseRent + Math.round(baseRent / 10) + 1800 + 1100;

  return (
    <div className="relative w-full max-w-md mx-auto lg:ml-auto">
      <div className="rounded-2xl bg-white/95 backdrop-blur-md border border-[#E5E7EB] shadow-[0_20px_50px_-15px_rgba(17,56,41,0.18)] overflow-hidden">
        {/* Card Header + Section Switcher */}
        <div className="px-4 pt-3.5 pb-2.5 bg-[#FAF9F5] border-b border-[#E5E7EB]">
          <div className="flex items-center justify-between mb-2.5">
            <span className="text-xs font-extrabold text-[#113829] tracking-tight">
              Live roommate &amp; PG match
            </span>
            <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#164E3B]">
              <ShieldCheck className="h-3.5 w-3.5" />
              <span>Physically inspected</span>
            </span>
          </div>

          <div className="grid grid-cols-3 gap-1 rounded-xl bg-white p-1 border border-[#E5E7EB]">
            <button
              type="button"
              onClick={() => setActiveTab("roommate")}
              className={`px-2 py-1.5 rounded-lg text-[11px] font-bold transition-colors cursor-pointer truncate ${
                activeTab === "roommate"
                  ? "bg-[#113829] text-white"
                  : "text-[#6B7280] hover:text-[#202520]"
              }`}
            >
              Roommate Match
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("cost")}
              className={`px-2 py-1.5 rounded-lg text-[11px] font-bold transition-colors cursor-pointer truncate ${
                activeTab === "cost"
                  ? "bg-[#113829] text-white"
                  : "text-[#6B7280] hover:text-[#202520]"
              }`}
            >
              True Cost Breakdown
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("campus")}
              className={`px-2 py-1.5 rounded-lg text-[11px] font-bold transition-colors cursor-pointer truncate ${
                activeTab === "campus"
                  ? "bg-[#113829] text-white"
                  : "text-[#6B7280] hover:text-[#202520]"
              }`}
            >
              Near Campus
            </button>
          </div>
        </div>

        {/* 3D Residence Preview Strip */}
        <div className="px-4 py-2 bg-white border-b border-[#E5E7EB] flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="relative h-10 w-10 rounded-lg overflow-hidden border border-[#E5E7EB] bg-[#FAF9F5] shrink-0">
              <Image
                src="/images/stayconnect-3d-house.jpg"
                alt="3D Isometric Student Residence Model"
                fill
                sizes="40px"
                className="object-cover"
              />
            </div>
            <div className="min-w-0">
              <p className="text-[11px] font-extrabold text-[#113829] truncate">
                3D Verified Residence Model
              </p>
              <p className="text-[10px] text-[#6B7280] truncate">
                Balconies, study desks &amp; rooftop access
              </p>
            </div>
          </div>
          <Link
            href="/properties"
            className="text-[10px] font-bold text-[#164E3B] bg-[#E7F0E8] hover:bg-[#D8E9DA] px-2.5 py-1 rounded-lg shrink-0 transition-colors"
          >
            3D Tours
          </Link>
        </div>

        {/* Tab 1: Roommate Match */}
        {activeTab === "roommate" && (
          <div className="p-4 space-y-3.5">
            <div className="grid grid-cols-3 gap-2">
              <button
                type="button"
                onClick={() => setSleepPref(sleepPref === "early" ? "night" : "early")}
                className={`flex items-center justify-center gap-1.5 px-2 py-2 rounded-xl border text-[11px] font-semibold transition-colors cursor-pointer ${
                  sleepPref === "early"
                    ? "bg-[#E7F0E8] border-[#C8DEC9] text-[#113829]"
                    : "bg-[#FAF9F5] border-[#E5E7EB] text-[#6B7280]"
                }`}
              >
                <Sun className="h-3.5 w-3.5 shrink-0" />
                <span className="truncate">{sleepPref === "early" ? "Early Riser" : "Night Owl"}</span>
              </button>

              <button
                type="button"
                onClick={() => setDietPref(dietPref === "veg" ? "both" : "veg")}
                className={`flex items-center justify-center gap-1.5 px-2 py-2 rounded-xl border text-[11px] font-semibold transition-colors cursor-pointer ${
                  dietPref === "veg"
                    ? "bg-[#E7F0E8] border-[#C8DEC9] text-[#113829]"
                    : "bg-[#FAF9F5] border-[#E5E7EB] text-[#6B7280]"
                }`}
              >
                <Utensils className="h-3.5 w-3.5 shrink-0" />
                <span className="truncate">{dietPref === "veg" ? "Pure Veg" : "Veg / Non-Veg"}</span>
              </button>

              <button
                type="button"
                onClick={() => setStudyPref(studyPref === "quiet" ? "social" : "quiet")}
                className={`flex items-center justify-center gap-1.5 px-2 py-2 rounded-xl border text-[11px] font-semibold transition-colors cursor-pointer ${
                  studyPref === "quiet"
                    ? "bg-[#E7F0E8] border-[#C8DEC9] text-[#113829]"
                    : "bg-[#FAF9F5] border-[#E5E7EB] text-[#6B7280]"
                }`}
              >
                <BookOpen className="h-3.5 w-3.5 shrink-0" />
                <span className="truncate">{studyPref === "quiet" ? "Quiet Study" : "Social"}</span>
              </button>
            </div>

            {/* Resident Profile */}
            <div className="rounded-xl border border-[#E5E7EB] bg-[#FAF9F5] p-3.5 space-y-3">
              <div className="flex items-center gap-3">
                <div className="relative h-11 w-11 rounded-full overflow-hidden shrink-0 border border-[#E5E7EB]">
                  <Image
                    src="https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=160&q=80"
                    alt="Siddharth Deshmukh"
                    fill
                    sizes="44px"
                    className="object-cover"
                  />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-sm font-bold text-[#202520] truncate">
                      Siddharth Deshmukh
                    </h3>
                    <span className="inline-flex items-center gap-1 rounded-md bg-[#E7F0E8] border border-[#C8DEC9] px-2 py-0.5 text-[10px] font-bold text-[#113829] shrink-0">
                      <ShieldCheck className="h-3 w-3" />
                      <span>Aadhaar Verified</span>
                    </span>
                  </div>
                  <p className="text-xs text-[#6B7280] mt-0.5 truncate">
                    3rd Year CSE, MANIT Bhopal • Nagpur
                  </p>
                </div>
              </div>

              {/* Paired Hostel Photo Thumbnail */}
              <Link
                href="/properties/shivalik-boys-hostel-kolar-bhopal"
                className="flex items-center gap-3 pt-3 border-t border-[#E5E7EB] group"
              >
                <div className="relative h-14 w-16 rounded-lg overflow-hidden shrink-0 bg-slate-100">
                  <Image
                    src="https://images.unsplash.com/photo-1582268611958-ebfd161ef9cf?auto=format&fit=crop&w=240&q=80"
                    alt="Shivalik Boys Hostel room"
                    fill
                    sizes="64px"
                    className="object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-bold text-[#202520] group-hover:text-[#113829] truncate">
                    Shivalik Boys Hostel • Kolar Road
                  </p>
                  <p className="text-[11px] text-[#6B7280] mt-0.5 truncate">
                    ₹7,800/mo • Food + Wi-Fi Included
                  </p>
                  <p className="text-[10px] font-bold text-[#164E3B] mt-0.5">
                    2 Beds Available
                  </p>
                </div>
              </Link>
            </div>

            <div className="flex items-center gap-2">
              <Button
                asChild
                className="flex-1 bg-[#113829] hover:bg-[#0D2C20] text-white text-xs font-bold h-9 rounded-xl"
              >
                <Link href="/roommates">
                  <span>View Roommate Profiles</span>
                  <ArrowRight className="ml-1.5 h-3.5 w-3.5" />
                </Link>
              </Button>
              <Button
                asChild
                variant="outline"
                className="border-[#E5E7EB] text-[#202520] text-xs font-bold h-9 rounded-xl hover:bg-[#FAF9F5]"
              >
                <Link href="/properties?q=MANIT">See Stays</Link>
              </Button>
            </div>
          </div>
        )}

        {/* Tab 2: True Cost Breakdown */}
        {activeTab === "cost" && (
          <div className="p-4 space-y-3.5">
            <div className="rounded-xl border border-[#E5E7EB] bg-[#FAF9F5] p-3.5 space-y-2 text-xs">
              <div className="flex justify-between">
                <span className="text-[#6B7280]">Shivalik Boys Hostel (2-Sharing)</span>
                <span className="font-bold text-[#202520] tabular-nums">{formatINR(baseRent)}/mo</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#6B7280]">3 Daily Meals &amp; Wi-Fi</span>
                <span className="font-semibold text-[#164E3B]">Included</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#6B7280]">Sub-metered Power (MPPKVVCL slab)</span>
                <span className="font-semibold text-[#202520] tabular-nums">~{formatINR(electricity)}/mo</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#6B7280]">Broker Commission</span>
                <span className="font-bold text-[#164E3B]">₹0</span>
              </div>
              <div className="pt-2 border-t border-[#E5E7EB] flex justify-between items-baseline">
                <span className="font-bold text-[#202520]">Estimated Monthly Total</span>
                <span className="text-base font-extrabold text-[#113829] tabular-nums">
                  {formatINR(stayConnectTotal)}/mo
                </span>
              </div>
            </div>

            <div className="flex items-center justify-between px-3 py-2.5 rounded-xl bg-[#E7F0E8] border border-[#C8DEC9] text-xs">
              <span className="text-[#113829] font-medium">
                Typical broker PG with hidden markups
              </span>
              <span className="font-bold text-rose-700 line-through tabular-nums">
                {formatINR(brokerMonthlyTotal)}/mo
              </span>
            </div>

            <Button
              asChild
              className="w-full bg-[#113829] hover:bg-[#0D2C20] text-white text-xs font-bold h-9 rounded-xl"
            >
              <Link href="/properties">
                <span>Compare Transparent Stays</span>
                <ArrowRight className="ml-1.5 h-3.5 w-3.5" />
              </Link>
            </Button>
          </div>
        )}

        {/* Tab 3: Near Campus */}
        {activeTab === "campus" && (
          <div className="p-4 space-y-3.5">
            <div className="grid grid-cols-2 gap-1.5">
              {CAMPUSES.map((campus) => (
                <button
                  key={campus.id}
                  type="button"
                  onClick={() => setSelectedCampus(campus)}
                  className={`p-2 rounded-xl border text-left transition-colors cursor-pointer ${
                    selectedCampus.id === campus.id
                      ? "bg-[#113829] text-white border-[#113829]"
                      : "bg-[#FAF9F5] border-[#E5E7EB] text-[#202520] hover:bg-white"
                  }`}
                >
                  <p className="text-xs font-bold truncate">{campus.name}</p>
                  <p className={`text-[10px] mt-0.5 ${selectedCampus.id === campus.id ? "text-emerald-200" : "text-[#6B7280]"}`}>
                    {campus.city} • {campus.dist}
                  </p>
                </button>
              ))}
            </div>

            <div className="rounded-xl border border-[#E5E7EB] bg-[#FAF9F5] p-3.5 grid grid-cols-2 gap-3 text-xs">
              <div className="space-y-0.5">
                <span className="text-[11px] text-[#6B7280] flex items-center gap-1">
                  <Clock className="h-3 w-3 text-[#164E3B]" />
                  Campus Gate
                </span>
                <p className="font-bold text-[#202520]">{selectedCampus.walk}</p>
              </div>
              <div className="space-y-0.5">
                <span className="text-[11px] text-[#6B7280] flex items-center gap-1">
                  <MapPin className="h-3 w-3 text-[#164E3B]" />
                  Avg. Student Rent
                </span>
                <p className="font-bold text-[#202520] tabular-nums">{formatINR(selectedCampus.avgRent)}/mo</p>
              </div>
              <div className="col-span-2 pt-2 border-t border-[#E5E7EB] flex items-center gap-1.5 text-[11px] text-[#164E3B] font-semibold">
                <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
                <span>Bus stops, mess tiffins &amp; clinics within 300 m</span>
              </div>
            </div>

            <Button
              asChild
              className="w-full bg-[#113829] hover:bg-[#0D2C20] text-white text-xs font-bold h-9 rounded-xl"
            >
              <Link href={`/properties?q=${encodeURIComponent(selectedCampus.name)}`}>
                <span>Browse Stays Near {selectedCampus.name}</span>
                <ArrowRight className="ml-1.5 h-3.5 w-3.5" />
              </Link>
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
