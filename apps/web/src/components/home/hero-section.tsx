"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import {
  Search,
  MapPin,
  Building,
  Users,
  ShieldCheck,
  ChevronDown,
  ArrowRight,
  BadgeCheck,
  Home,
  Sparkles,
} from "lucide-react";
import { Button } from "@/components/ui/button";

type HeroTab = "pg" | "flats" | "roommates";

interface TrendingPill {
  label: string;
  query: string;
  type?: string;
}

export function HeroSection() {
  const router = useRouter();
  const [activeTab, setActiveTab] = React.useState<HeroTab>("pg");
  const [selectedCity, setSelectedCity] = React.useState("Bangalore");
  const [localityQuery, setLocalityQuery] = React.useState("");
  const [genderFilter, setGenderFilter] = React.useState("any");
  const [bhkFilter, setBhkFilter] = React.useState("all");
  const [budgetRange, setBudgetRange] = React.useState("all");

  // Popular Indian Localities for autocomplete / quick selection
  const cityLocalities: Record<string, string[]> = {
    Bangalore: [
      "Koramangala 4th Block",
      "HSR Layout Sector 1-7",
      "Indiranagar 100ft Road",
      "Bellandur EcoSpace",
      "Whitefield ITPL",
      "Electronic City Phase 1",
      "BTM Layout",
      "Marathahalli",
    ],
    Mumbai: [
      "Andheri West",
      "Powai Near IIT",
      "Bandra West",
      "BKC G-Block",
      "Thane West",
      "Goregaon East Hub",
      "Malad Mindspace",
    ],
    Delhi: [
      "North Campus (DU)",
      "Hauz Khas Village",
      "South Extension",
      "Noida Sector 62 IT Hub",
      "Gurgaon Cyber Hub DLF",
      "Saket Metro",
    ],
    Pune: [
      "Hinjewadi Phase 1",
      "Viman Nagar (Symbiosis)",
      "Wakad Datta Mandir",
      "Baner High Street",
      "Kothrud Paud Road",
      "Kalyani Nagar",
    ],
    Hyderabad: [
      "Madhapur Image Hospitals",
      "Gachibowli Financial District",
      "Hitec City Cyber Towers",
      "Kondapur RTO",
      "Jubilee Hills",
    ],
    Chennai: [
      "OMR Sholinganallur",
      "Velachery Metro",
      "Guindy Tech Park",
      "Adyar",
      "Thoraipakkam",
    ],
  };

  // Clickable Trending Pills that route to search with real query parameters
  const trendingPills: Record<string, TrendingPill[]> = {
    Bangalore: [
      { label: "Near Christ University", query: "Christ University", type: "pg" },
      { label: "Manyata Tech Park PGs", query: "Manyata Tech Park", type: "pg" },
      { label: "HSR Layout 1BHK", query: "HSR Layout", type: "flat" },
      { label: "Indiranagar Co-living", query: "Indiranagar", type: "coliving" },
      { label: "Koramangala Girls PG", query: "Koramangala", type: "pg" },
      { label: "Electronic City Tech Stays", query: "Electronic City", type: "pg" },
    ],
    Mumbai: [
      { label: "Powai Near IIT", query: "Powai IIT", type: "pg" },
      { label: "Andheri West Metro", query: "Andheri West", type: "flat" },
      { label: "BKC Working Professional PGs", query: "BKC", type: "pg" },
      { label: "Bandra Studio Stays", query: "Bandra", type: "coliving" },
      { label: "Thane Affordable 1BHK", query: "Thane", type: "flat" },
    ],
    Delhi: [
      { label: "North Campus DU Hostels", query: "North Campus", type: "hostel" },
      { label: "Hauz Khas Student Stays", query: "Hauz Khas", type: "pg" },
      { label: "Noida Sector 62 IT Hub", query: "Noida Sec 62", type: "pg" },
      { label: "Gurgaon Cyber Hub 1BHK", query: "Cyber City", type: "flat" },
      { label: "Saket Metro Co-living", query: "Saket", type: "coliving" },
    ],
    Pune: [
      { label: "Hinjewadi IT Park PGs", query: "Hinjewadi", type: "pg" },
      { label: "Viman Nagar (Symbiosis)", query: "Viman Nagar", type: "pg" },
      { label: "Wakad 2BHK Flats", query: "Wakad", type: "flat" },
      { label: "Baner High Street Co-living", query: "Baner", type: "coliving" },
      { label: "Kothrud Student Rooms", query: "Kothrud", type: "pg" },
    ],
    Hyderabad: [
      { label: "Hitec City Cyber Towers PGs", query: "Hitec City", type: "pg" },
      { label: "Madhapur Metro Stays", query: "Madhapur", type: "coliving" },
      { label: "Gachibowli Financial Hub", query: "Gachibowli", type: "pg" },
      { label: "Kondapur 2BHK Flats", query: "Kondapur", type: "flat" },
    ],
    Chennai: [
      { label: "OMR IT Corridor PGs", query: "OMR", type: "pg" },
      { label: "Velachery Shared Flats", query: "Velachery", type: "flat" },
      { label: "Guindy Tech Park Stays", query: "Guindy", type: "pg" },
    ],
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (activeTab === "roommates") {
      const params = new URLSearchParams();
      if (selectedCity && selectedCity !== "All") params.set("city", selectedCity.toLowerCase());
      if (localityQuery) params.set("q", localityQuery);
      if (genderFilter !== "any") params.set("gender", genderFilter);
      if (budgetRange !== "all") params.set("budget", budgetRange);
      router.push(`/roommates?${params.toString()}`);
      return;
    }

    const params = new URLSearchParams();
    if (selectedCity && selectedCity !== "All") params.set("city", selectedCity.toLowerCase());
    if (localityQuery) params.set("q", localityQuery);

    if (activeTab === "pg") {
      params.set("type", "pg");
      if (genderFilter !== "any") params.set("gender", genderFilter);
    } else if (activeTab === "flats") {
      params.set("type", "flat");
      if (bhkFilter !== "all") params.set("bhk", bhkFilter);
    }

    if (budgetRange === "under_8k") params.set("maxPrice", "8000");
    else if (budgetRange === "8k_15k") params.set("maxPrice", "15000");
    else if (budgetRange === "15k_25k") params.set("maxPrice", "25000");
    else if (budgetRange === "25k_plus") params.set("minPrice", "25000");

    router.push(`/properties?${params.toString()}`);
  };

  const handlePillClick = (pill: TrendingPill) => {
    const params = new URLSearchParams();
    params.set("city", selectedCity.toLowerCase());
    params.set("q", pill.query);
    if (pill.type) params.set("type", pill.type);
    router.push(`/properties?${params.toString()}`);
  };

  return (
    <section className="relative bg-[#FAF9F6] pt-8 pb-12 md:pt-14 md:pb-18 border-b border-[#E2E8F0]">
      <div className="container-app">
        {/* Compact Editorial Action Header */}
        <div className="max-w-3xl space-y-2 mb-6">
          <div className="inline-flex items-center gap-1.5 text-xs font-bold text-[#059669] bg-emerald-50 border border-emerald-200/80 px-2.5 py-0.5 rounded-md">
            <BadgeCheck className="h-3.5 w-3.5 text-[#059669]" />
            <span>Direct Owner Connect • Zero Brokerage Guaranteed</span>
          </div>

          <h1 className="text-3xl sm:text-4xl md:text-5xl font-extrabold text-[#0F172A] tracking-[-0.03em] leading-[1.14]">
            Find your perfect stay <br className="hidden sm:inline" />
            <span className="relative inline-block text-[#0F172A]">
              anywhere in India.
              <span className="absolute bottom-1 left-0 w-full h-[4px] bg-[#EA580C] rounded-full opacity-80" />
            </span>
          </h1>

          <p className="text-sm text-[#475569] max-w-xl leading-relaxed">
            Search verified PGs, hostels, flats, and roommates without brokerage or hidden bills.
          </p>
        </div>

        {/* Functional Tabbed Search Command Bar */}
        <div className="rounded-2xl border border-[#E2E8F0] bg-white shadow-sm hover:border-slate-300 transition-all overflow-hidden max-w-5xl">
          {/* 3 Core Selection Tabs */}
          <div className="flex border-b border-[#E2E8F0] bg-slate-50/80 text-xs font-bold">
            <button
              type="button"
              onClick={() => {
                setActiveTab("pg");
                setGenderFilter("any");
              }}
              className={`flex-1 sm:flex-initial px-6 py-3.5 border-b-2 transition-all flex items-center justify-center gap-2 cursor-pointer ${
                activeTab === "pg"
                  ? "border-[#EA580C] text-[#EA580C] bg-white font-extrabold shadow-2xs"
                  : "border-transparent text-[#64748B] hover:text-[#0F172A]"
              }`}
            >
              <Building className="h-4 w-4" />
              <span>Stays (PG / Hostels)</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setActiveTab("flats");
                setBhkFilter("all");
              }}
              className={`flex-1 sm:flex-initial px-6 py-3.5 border-b-2 transition-all flex items-center justify-center gap-2 cursor-pointer ${
                activeTab === "flats"
                  ? "border-[#EA580C] text-[#EA580C] bg-white font-extrabold shadow-2xs"
                  : "border-transparent text-[#64748B] hover:text-[#0F172A]"
              }`}
            >
              <Home className="h-4 w-4" />
              <span>Full Flats</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setActiveTab("roommates");
                setGenderFilter("any");
              }}
              className={`flex-1 sm:flex-initial px-6 py-3.5 border-b-2 transition-all flex items-center justify-center gap-2 cursor-pointer ${
                activeTab === "roommates"
                  ? "border-[#EA580C] text-[#EA580C] bg-white font-extrabold shadow-2xs"
                  : "border-transparent text-[#64748B] hover:text-[#0F172A]"
              }`}
            >
              <Users className="h-4 w-4" />
              <span>Find Roommates</span>
              <span className="hidden sm:inline text-[9px] bg-orange-100 text-[#EA580C] font-black px-1.5 py-0.5 rounded-full">
                ACTIVE
              </span>
            </button>
          </div>

          {/* Segmented Command Bar Inputs with Clean Dividers */}
          <form
            onSubmit={handleSearchSubmit}
            className="p-3 sm:p-4 grid grid-cols-1 md:grid-cols-12 gap-3 md:gap-0 items-center"
          >
            {/* Segment A: City Selector + Locality Dropdown / Autocomplete (5 Cols) */}
            <div className="md:col-span-5 md:pr-3 md:border-r border-[#E2E8F0] space-y-1.5">
              <div className="flex items-center justify-between text-[11px] font-bold text-[#64748B]">
                <span className="uppercase tracking-wider">Location</span>
                <select
                  value={selectedCity}
                  onChange={(e) => {
                    setSelectedCity(e.target.value);
                    setLocalityQuery("");
                  }}
                  className="bg-transparent text-[#0F172A] font-extrabold focus:outline-none cursor-pointer"
                >
                  <option value="Bangalore">Bangalore</option>
                  <option value="Mumbai">Mumbai</option>
                  <option value="Delhi">Delhi NCR</option>
                  <option value="Pune">Pune</option>
                  <option value="Hyderabad">Hyderabad</option>
                  <option value="Chennai">Chennai</option>
                </select>
              </div>

              <div className="flex items-center gap-2 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-2">
                <MapPin className="h-4 w-4 text-[#EA580C] shrink-0" />
                <input
                  type="text"
                  list="city-localities"
                  value={localityQuery}
                  onChange={(e) => setLocalityQuery(e.target.value)}
                  placeholder={`Locality, college, or tech park in ${selectedCity}...`}
                  className="w-full bg-transparent text-xs font-semibold text-[#0F172A] placeholder:text-[#94A3B8] focus:outline-none"
                />
                <datalist id="city-localities">
                  {(cityLocalities[selectedCity] || []).map((loc) => (
                    <option key={loc} value={loc} />
                  ))}
                </datalist>
              </div>
            </div>

            {/* Segment B: Dynamic Accommodation / Gender Filter (3 Cols) */}
            <div className="md:col-span-3 md:px-3 md:border-r border-[#E2E8F0] space-y-1.5">
              <span className="text-[11px] font-bold text-[#64748B] uppercase tracking-wider block">
                {activeTab === "flats" ? "Flat Configuration" : "Gender / Occupant"}
              </span>

              <div className="flex items-center gap-2 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-2">
                {activeTab === "flats" ? (
                  <select
                    value={bhkFilter}
                    onChange={(e) => setBhkFilter(e.target.value)}
                    className="w-full bg-transparent text-xs font-bold text-[#0F172A] focus:outline-none cursor-pointer"
                  >
                    <option value="all">Any BHK Size</option>
                    <option value="1bhk">1 BHK / 1 RK</option>
                    <option value="2bhk">2 BHK</option>
                    <option value="3bhk">3 BHK / Penthouse</option>
                    <option value="studio">Studio Apartment</option>
                  </select>
                ) : (
                  <select
                    value={genderFilter}
                    onChange={(e) => setGenderFilter(e.target.value)}
                    className="w-full bg-transparent text-xs font-bold text-[#0F172A] focus:outline-none cursor-pointer"
                  >
                    <option value="any">Any Occupant (Co-ed)</option>
                    <option value="male">Boys Only</option>
                    <option value="female">Girls Only</option>
                  </select>
                )}
              </div>
            </div>

            {/* Segment C: Budget Range (2.5 Cols) */}
            <div className="md:col-span-2 md:px-3 space-y-1.5">
              <span className="text-[11px] font-bold text-[#64748B] uppercase tracking-wider block">
                Monthly Budget
              </span>

              <div className="flex items-center gap-2 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-2">
                <select
                  value={budgetRange}
                  onChange={(e) => setBudgetRange(e.target.value)}
                  className="w-full bg-transparent text-xs font-bold text-[#0F172A] focus:outline-none cursor-pointer tabular-nums font-mono-numbers"
                >
                  <option value="all">Any Budget</option>
                  <option value="under_8k">Under ₹8,000</option>
                  <option value="8k_15k">₹8,000 – ₹15,000</option>
                  <option value="15k_25k">₹15,000 – ₹25,000</option>
                  <option value="25k_plus">₹25,000+</option>
                </select>
              </div>
            </div>

            {/* Segment D: Prominent Action Button (1.5-2 Cols) */}
            <div className="md:col-span-2 md:pl-2 pt-1 md:pt-0">
              <Button
                type="submit"
                className="w-full bg-[#EA580C] hover:bg-[#C2410C] text-white font-extrabold text-xs h-11 md:h-12 rounded-xl shadow-2xs flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
              >
                <Search className="h-4 w-4" />
                <span>Search</span>
              </Button>
            </div>
          </form>

          {/* Clickable Trending Filter Pills */}
          <div className="px-4 pb-3.5 sm:px-5 sm:pb-4 pt-1 border-t border-[#F1F5F9] bg-[#FAF9F6] flex flex-wrap items-center gap-1.5 text-xs">
            <span className="text-[11px] font-bold text-[#64748B] mr-1 flex items-center gap-1">
              <Sparkles className="h-3 w-3 text-[#EA580C]" />
              Trending in {selectedCity}:
            </span>
            {(trendingPills[selectedCity] || trendingPills["Bangalore"]).map((pill) => (
              <button
                key={pill.label}
                type="button"
                onClick={() => handlePillClick(pill)}
                className="text-[11px] font-semibold text-[#334155] hover:text-[#EA580C] hover:border-orange-300 bg-white hover:bg-orange-50/50 border border-[#E2E8F0] px-2.5 py-1 rounded-lg transition-all cursor-pointer shadow-2xs"
              >
                {pill.label}
              </button>
            ))}
          </div>
        </div>

        {/* 3 Core Trust Signals Below Search */}
        <div className="mt-6 grid grid-cols-1 sm:grid-cols-3 gap-3.5 max-w-5xl text-xs text-[#475569]">
          <div className="flex items-center gap-3 p-3.5 rounded-xl bg-white border border-[#E2E8F0] shadow-2xs">
            <div className="h-8 w-8 rounded-lg bg-emerald-50 border border-emerald-200/80 flex items-center justify-center font-bold text-[#059669] shrink-0 font-mono-numbers">
              ₹0
            </div>
            <div>
              <strong className="text-[#0F172A] block font-bold">Zero Mandatory Brokerage</strong>
              <span className="text-[11px]">Connect directly with owners without middlemen.</span>
            </div>
          </div>

          <div className="flex items-center gap-3 p-3.5 rounded-xl bg-white border border-[#E2E8F0] shadow-2xs">
            <div className="h-8 w-8 rounded-lg bg-emerald-50 border border-emerald-200/80 flex items-center justify-center text-[#059669] shrink-0">
              <ShieldCheck className="h-4 w-4" />
            </div>
            <div>
              <strong className="text-[#0F172A] block font-bold">4-Tier Verified Listings</strong>
              <span className="text-[11px]">Electricity bills, tax proofs &amp; ground checks.</span>
            </div>
          </div>

          <div className="flex items-center gap-3 p-3.5 rounded-xl bg-white border border-[#E2E8F0] shadow-2xs">
            <div className="h-8 w-8 rounded-lg bg-orange-50 border border-orange-200/80 flex items-center justify-center font-bold text-[#EA580C] shrink-0">
              100%
            </div>
            <div>
              <strong className="text-[#0F172A] block font-bold">True Cost Transparency</strong>
              <span className="text-[11px]">All mandatory electricity and food bills disclosed.</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
