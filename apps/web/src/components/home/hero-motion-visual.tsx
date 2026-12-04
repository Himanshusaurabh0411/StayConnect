"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ShieldCheck,
  ArrowRight,
  MapPin,
  Clock,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { formatINR } from "@/lib/utils";

type PreviewTab = "featured" | "campus";

const CAMPUSES = [
  { id: "amity", name: "Amity Noida", city: "Noida", dist: "400 m", walk: "5 min walk", avgRent: 8500 },
  { id: "du", name: "DU North Campus", city: "Delhi", dist: "600 m", walk: "7 min walk", avgRent: 10500 },
  { id: "manit", name: "MANIT Bhopal", city: "Bhopal", dist: "1.8 km", walk: "7 min cycle", avgRent: 7800 },
  { id: "christ", name: "Koramangala", city: "Bengaluru", dist: "600 m", walk: "8 min walk", avgRent: 9500 },
];

export function HeroMotionVisual() {
  const [activeTab, setActiveTab] = React.useState<PreviewTab>("featured");
  const [selectedCampus, setSelectedCampus] = React.useState(CAMPUSES[0]);

  return (
    <div className="relative w-full max-w-md mx-auto lg:ml-auto">
      <div className="rounded-2xl bg-white/95 backdrop-blur-md border border-[#E5E7EB] shadow-[0_20px_50px_-15px_rgba(17,56,41,0.18)] overflow-hidden">
        {/* Compact Tab Switcher */}
        <div className="px-4 pt-3.5 pb-2.5 bg-[#FAF9F5] border-b border-[#E5E7EB]">
          <div className="grid grid-cols-2 gap-1 rounded-xl bg-white p-1 border border-[#E5E7EB]">
            <button
              type="button"
              onClick={() => setActiveTab("featured")}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer truncate ${
                activeTab === "featured"
                  ? "bg-[#113829] text-white"
                  : "text-[#6B7280] hover:text-[#202520]"
              }`}
            >
              Featured Stay
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("campus")}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer truncate ${
                activeTab === "campus"
                  ? "bg-[#113829] text-white"
                  : "text-[#6B7280] hover:text-[#202520]"
              }`}
            >
              Near Campus
            </button>
          </div>
        </div>

        {/* Tab 1: Featured Stay (Minimalist, low text) */}
        {activeTab === "featured" && (
          <div className="p-4 space-y-3.5">
            <Link
              href="/properties/ganga-residency-boys-pg-sector-126-noida"
              className="block rounded-xl border border-[#E5E7EB] bg-[#FAF9F5] overflow-hidden group hover:border-[#113829]/40 transition-colors"
            >
              <div className="relative h-40 w-full bg-slate-100 overflow-hidden">
                <Image
                  src="https://images.unsplash.com/photo-1554995207-c18c203602cb?auto=format&fit=crop&w=800&q=80"
                  alt="Ganga Residency Boys PG"
                  fill
                  sizes="(max-width: 768px) 100vw, 400px"
                  className="object-cover group-hover:scale-105 transition-transform duration-500"
                />
                <div className="absolute top-2.5 left-2.5 inline-flex items-center gap-1 rounded-lg bg-white/95 backdrop-blur-xs px-2.5 py-1 text-[11px] font-semibold text-[#113829] shadow-xs">
                  <ShieldCheck className="h-3.5 w-3.5 text-[#164E3B]" />
                  <span>Checked</span>
                </div>
                <div className="absolute bottom-2.5 right-2.5 rounded-lg bg-[#113829]/95 px-2.5 py-1 text-xs font-bold text-white tabular-nums">
                  {formatINR(8500)}/mo
                </div>
              </div>

              <div className="p-3.5 flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <h3 className="text-sm font-semibold text-[#202520] group-hover:text-[#113829] truncate">
                    Ganga Residency Boys PG
                  </h3>
                  <p className="text-xs text-[#6B7280] flex items-center gap-1 mt-0.5 truncate">
                    <MapPin className="h-3 w-3 text-[#164E3B] shrink-0" />
                    <span>Sector 126, Noida</span>
                  </p>
                </div>
                <span className="text-[11px] font-semibold text-[#164E3B] bg-[#E7F0E8] px-2.5 py-1 rounded-lg shrink-0">
                  PG
                </span>
              </div>
            </Link>

            <div className="flex items-center gap-2">
              <Button
                asChild
                className="flex-1 bg-[#113829] hover:bg-[#0D2C20] text-white text-xs font-semibold h-9 rounded-xl"
              >
                <Link href="/properties">
                  <span>Browse All Stays</span>
                  <ArrowRight className="ml-1.5 h-3.5 w-3.5" />
                </Link>
              </Button>
              <Button
                asChild
                variant="outline"
                className="border-[#E5E7EB] text-[#202520] text-xs font-semibold h-9 rounded-xl hover:bg-[#FAF9F5]"
              >
                <Link href="/roommates">Roommates</Link>
              </Button>
            </div>
          </div>
        )}

        {/* Tab 2: Near Campus */}
        {activeTab === "campus" && (
          <div className="p-4 space-y-3.5">
            <div className="grid grid-cols-2 gap-1.5">
              {CAMPUSES.map((campus) => (
                <button
                  key={campus.id}
                  type="button"
                  onClick={() => setSelectedCampus(campus)}
                  className={`p-2.5 rounded-xl border text-left transition-colors cursor-pointer ${
                    selectedCampus.id === campus.id
                      ? "bg-[#113829] text-white border-[#113829]"
                      : "bg-[#FAF9F5] border-[#E5E7EB] text-[#202520] hover:bg-white"
                  }`}
                >
                  <p className="text-xs font-semibold truncate">{campus.name}</p>
                  <p className={`text-[11px] mt-0.5 ${selectedCampus.id === campus.id ? "text-emerald-200" : "text-[#6B7280]"}`}>
                    {campus.city} · {campus.dist}
                  </p>
                </button>
              ))}
            </div>

            <div className="rounded-xl border border-[#E5E7EB] bg-[#FAF9F5] p-3.5 grid grid-cols-2 gap-3 text-xs">
              <div className="space-y-0.5">
                <span className="text-[11px] text-[#6B7280] flex items-center gap-1">
                  <Clock className="h-3 w-3 text-[#164E3B]" />
                  Distance
                </span>
                <p className="font-semibold text-[#202520]">{selectedCampus.walk}</p>
              </div>
              <div className="space-y-0.5">
                <span className="text-[11px] text-[#6B7280] flex items-center gap-1">
                  <MapPin className="h-3 w-3 text-[#164E3B]" />
                  Starting Rent
                </span>
                <p className="font-semibold text-[#202520] tabular-nums">{formatINR(selectedCampus.avgRent)}/mo</p>
              </div>
            </div>

            <Button
              asChild
              className="w-full bg-[#113829] hover:bg-[#0D2C20] text-white text-xs font-semibold h-9 rounded-xl"
            >
              <Link href={`/properties?city=${selectedCampus.city.toLowerCase().replace("bengaluru", "bangalore")}`}>
                <span>Explore Stays in {selectedCampus.city}</span>
                <ArrowRight className="ml-1.5 h-3.5 w-3.5" />
              </Link>
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
