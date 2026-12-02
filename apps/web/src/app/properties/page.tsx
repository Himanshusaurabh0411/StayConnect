"use client";

import * as React from "react";
import { Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import {
  Search,
  SlidersHorizontal,
  ArrowUpDown,
  LayoutGrid,
  List,
  X,
  Sparkles,
  MapPin,
  ShieldCheck,
  RotateCcw,
  Calendar,
  IndianRupee,
  Home,
  CheckCircle2,
  Check,
  Map as MapIcon,
  HelpCircle,
  Zap,
  Scale,
} from "lucide-react";
import { PropertyCard } from "@/components/property/property-card";
import { PropertyMapView } from "@/components/property/property-map-view";
import { Scroll3DHouseBackdrop } from "@/components/ui/scroll-3d-house-backdrop";
import { PropertySkeleton } from "@/components/property/property-skeleton";
import { SmartFiltersModal } from "@/components/property/smart-filters-modal";
import { CompareTray } from "@/components/property/compare-tray";
import { OwnerConnectModal } from "@/components/property/owner-connect-modal";
import { StayQuickViewModal } from "@/components/property/stay-quick-view-modal";
import { IndiaStateDistrictPicker } from "@/components/location/india-state-district-picker";
import { ClayHouse3D, ClayPin3D } from "@/components/ui/clay-icons-3d";
import { DEMO_PROPERTIES } from "@/data/demo-data";
import { Button } from "@/components/ui/button";
import { formatINR } from "@/lib/utils";
import { triggerToast } from "@/components/ui/toast-provider";
import type { PropertyCardData } from "@/data/types";

function PropertiesSearchContent() {
  const router = useRouter();
  const searchParams = useSearchParams();

  // URL State Hydration
  const urlCity = searchParams.get("city") || "all";
  const urlType = searchParams.get("type") || "all";
  const urlLocality = searchParams.get("locality") || "";
  const urlGender = searchParams.get("gender") || "any";
  const urlQ = searchParams.get("q") || "";
  const urlSort = searchParams.get("sort") || "recommended";
  const urlVerified = searchParams.get("verified") === "true";

  // Filter States
  const [selectedCity, setSelectedCity] = React.useState(urlCity);
  const [searchQuery, setSearchQuery] = React.useState(urlQ || urlLocality);
  const [selectedType, setSelectedType] = React.useState<string>(urlType);
  const [selectedGender, setSelectedGender] = React.useState(urlGender);
  const [verifiedOnly, setVerifiedOnly] = React.useState(urlVerified);
  const [foodIncluded, setFoodIncluded] = React.useState(false);
  const [acAvailable, setAcAvailable] = React.useState(false);
  const [wifiAvailable, setWifiAvailable] = React.useState(false);
  const [girlsOnly, setGirlsOnly] = React.useState(false);
  const [boysOnly, setBoysOnly] = React.useState(false);
  const [minBudget, setMinBudget] = React.useState(3000);
  const [maxBudget, setMaxBudget] = React.useState(50000);
  const [moveInTiming, setMoveInTiming] = React.useState("Anytime");

  // Top Controls & Modals
  const [sortBy, setSortBy] = React.useState<string>(urlSort);
  const [cardLayout, setCardLayout] = React.useState<"horizontal" | "vertical">("horizontal");
  const [smartFiltersOpen, setSmartFiltersOpen] = React.useState(false);
  const [indiaPickerOpen, setIndiaPickerOpen] = React.useState(false);
  const [mobileMapView, setMobileMapView] = React.useState(false);
  const [showTrueCost, setShowTrueCost] = React.useState(false);

  // Map & Comparison States
  const [hoveredPropertyId, setHoveredPropertyId] = React.useState<string | null>(null);
  const [selectedPropertyId, setSelectedPropertyId] = React.useState<string | null>(null);
  const [compareProperties, setCompareProperties] = React.useState<PropertyCardData[]>([]);

  // Owner Connect & Quick View Modal States
  const [connectModalProperty, setConnectModalProperty] = React.useState<PropertyCardData | null>(null);
  const [quickViewProperty, setQuickViewProperty] = React.useState<PropertyCardData | null>(null);

  // Sync URL Search Params when user navigates from header, hero, footer, or city cards
  React.useEffect(() => {
    setSelectedCity(urlCity);
    setSearchQuery(urlQ || urlLocality);
    setSelectedType(urlType);
    setSelectedGender(urlGender);
    setVerifiedOnly(urlVerified);
  }, [urlCity, urlQ, urlLocality, urlType, urlGender, urlVerified]);

  // Compare Toggle Handler
  const handleCompareToggle = (property: PropertyCardData) => {
    setCompareProperties((prev) => {
      const exists = prev.some((p) => p.id === property.id);
      if (exists) {
        triggerToast(`Removed ${property.name} from comparison`, "info");
        return prev.filter((p) => p.id !== property.id);
      }
      if (prev.length >= 3) {
        triggerToast("You can compare up to 3 stays at once", "info");
        return prev;
      }
      triggerToast(`Added ${property.name} to comparison`, "success");
      return [...prev, property];
    });
  };

  // Filter Computation
  const filteredProperties = React.useMemo(() => {
    return DEMO_PROPERTIES.filter((property) => {
      // 1. City Filter
      if (selectedCity !== "all" && property.city.toLowerCase() !== selectedCity.toLowerCase()) {
        return false;
      }

      // 2. Search Query (Name, locality, landmarks, city)
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase().trim();
        const inName = property.name.toLowerCase().includes(q);
        const inLocality = property.locality.toLowerCase().includes(q);
        const inCity = property.city.toLowerCase().includes(q);
        const inLandmark = property.landmarkDistance?.toLowerCase().includes(q) ?? false;
        if (!inName && !inLocality && !inCity && !inLandmark) return false;
      }

      // 3. Property Type
      if (selectedType !== "all" && property.type !== selectedType) {
        return false;
      }

      // 4. Budget Range
      if (property.monthlyRentMin > maxBudget) return false;

      // 5. Verified Only
      if (verifiedOnly && !property.isVerified) return false;

      // 6. Food Included
      if (foodIncluded && !property.hasFood) return false;

      // 7. AC Available
      if (acAvailable && !property.hasAC && !property.amenities.includes("AC")) return false;

      // 8. Wi-Fi
      if (wifiAvailable && !property.amenities.includes("Wi-Fi") && !property.amenities.includes("WiFi")) return false;

      // 9. Gender filter
      if (girlsOnly && property.genderPreference !== "female") return false;
      if (boysOnly && property.genderPreference !== "male") return false;
      if (selectedGender !== "any" && property.genderPreference !== selectedGender && property.genderPreference !== "any") return false;

      return true;
    }).sort((a, b) => {
      if (sortBy === "rent_low") return a.monthlyRentMin - b.monthlyRentMin;
      if (sortBy === "rent_high") return b.monthlyRentMin - a.monthlyRentMin;
      if (sortBy === "deposit_low") return a.securityDeposit - b.securityDeposit;
      if (sortBy === "best_rated") return (b.averageRating ?? 0) - (a.averageRating ?? 0);
      // default: recommended (4-tier verified first, then rating)
      const aVer = a.isVerified ? 1 : 0;
      const bVer = b.isVerified ? 1 : 0;
      if (bVer !== aVer) return bVer - aVer;
      return (b.averageRating ?? 0) - (a.averageRating ?? 0);
    });
  }, [
    selectedCity,
    searchQuery,
    selectedType,
    maxBudget,
    verifiedOnly,
    foodIncluded,
    acAvailable,
    wifiAvailable,
    girlsOnly,
    boysOnly,
    selectedGender,
    sortBy,
  ]);

  const handleResetFilters = () => {
    setSelectedCity("all");
    setSearchQuery("");
    setSelectedType("all");
    setSelectedGender("any");
    setVerifiedOnly(false);
    setFoodIncluded(false);
    setAcAvailable(false);
    setWifiAvailable(false);
    setGirlsOnly(false);
    setBoysOnly(false);
    setMaxBudget(50000);
    setSortBy("recommended");
    router.replace("/properties", { scroll: false });
  };

  const handleSelectFromMap = (id: string) => {
    setSelectedPropertyId(id);
    const element = document.getElementById(`property-card-${id}`);
    if (element) {
      element.scrollIntoView({ behavior: "smooth", block: "center" });
    }
  };

  return (
    <div className="relative bg-[#F7F6F1]/85 min-h-screen pb-20">
      <Scroll3DHouseBackdrop opacityClass="opacity-[0.14]" />
      {/* ── 1. Top Hero & Search Command Bar (Matching Screenshot) ── */}
      <section className="relative z-10 bg-white/95 backdrop-blur-xs border-b border-[#E5E7EB] pt-6 pb-5 shadow-xs">
        <div className="container-app space-y-4">
          {/* Header Title & Subheadline */}
          <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-2">
            <div>
              <h1 className="text-3xl sm:text-4xl font-black text-[#202520] tracking-tight">
                Find Your <span className="text-[#164E3B]">Perfect Stay</span>
              </h1>
              <p className="text-xs sm:text-sm font-semibold text-[#6B7280] mt-1 flex items-center gap-1.5">
                <span>Zero Brokerage</span>
                <span className="text-slate-300">•</span>
                <span>Verified Properties</span>
                <span className="text-slate-300">•</span>
                <span>Across India</span>
              </p>
            </div>
          </div>

          {/* Segmented Search Command Bar (City | Locality | Move-in | Budget | Type | Search) */}
          <div className="bg-white rounded-2xl border border-[#E5E7EB] shadow-[0_4px_24px_-4px_rgba(22,78,59,0.08)] p-2 flex flex-col md:flex-row items-stretch md:items-center gap-2">
            {/* City Selector */}
            <div className="w-full md:w-36 flex items-center gap-2 px-3 py-2 rounded-xl bg-[#F7F6F1] border border-[#E5E7EB]/80">
              <MapPin className="h-4 w-4 text-[#164E3B] shrink-0" />
              <select
                value={selectedCity}
                onChange={(e) => {
                  const nextCity = e.target.value;
                  setSelectedCity(nextCity);
                  if (nextCity !== "all") setSearchQuery("");
                }}
                aria-label="Filter by city"
                className="w-full bg-transparent text-xs font-bold text-[#202520] focus:outline-none cursor-pointer"
              >
                <option value="all">All NCR &amp; India</option>
                <option value="delhi">Delhi</option>
                <option value="noida">Noida</option>
                <option value="bhopal">Bhopal</option>
                <option value="bangalore">Bangalore</option>
                <option value="mumbai">Mumbai</option>
                <option value="pune">Pune</option>
                <option value="hyderabad">Hyderabad</option>
                <option value="chennai">Chennai</option>
              </select>
            </div>

            {/* Locality / Sector Input */}
            <div className="flex-1 flex items-center gap-2 px-3 py-2 rounded-xl bg-[#F7F6F1] border border-[#E5E7EB]/80 hover:border-slate-300 transition-colors">
              <Search className="h-4 w-4 text-[#164E3B] shrink-0" />
              <input
                type="text"
                placeholder="Sector, locality, metro, or college (e.g. Sector 126, Kamla Nagar)"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-transparent text-xs font-bold text-[#202520] focus:outline-none placeholder:text-[#6B7280] placeholder:font-normal"
              />
              {searchQuery && (
                <button type="button" onClick={() => setSearchQuery("")} className="text-[#6B7280] hover:text-[#202520]">
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>

            {/* Move-in Date Selector */}
            <div className="w-full md:w-36 flex items-center gap-2 px-3 py-2 rounded-xl bg-[#F7F6F1] border border-[#E5E7EB]/80">
              <Calendar className="h-4 w-4 text-[#164E3B] shrink-0" />
              <select
                value={moveInTiming}
                onChange={(e) => setMoveInTiming(e.target.value)}
                className="w-full bg-transparent text-xs font-bold text-[#202520] focus:outline-none cursor-pointer"
              >
                <option value="Anytime">Anytime</option>
                <option value="Immediate">Immediate</option>
                <option value="Within 15 Days">Within 15 Days</option>
                <option value="Next Month">Next Month</option>
              </select>
            </div>

            {/* Budget Range Dropdown */}
            <div className="w-full md:w-36 flex items-center gap-2 px-3 py-2 rounded-xl bg-[#F7F6F1] border border-[#E5E7EB]/80">
              <IndianRupee className="h-4 w-4 text-[#164E3B] shrink-0" />
              <select
                value={maxBudget}
                onChange={(e) => setMaxBudget(Number(e.target.value))}
                className="w-full bg-transparent text-xs font-bold text-[#202520] focus:outline-none cursor-pointer"
              >
                <option value={10000}>Under ₹10k</option>
                <option value={15000}>₹3k – ₹15k</option>
                <option value={20000}>₹15k – ₹20k</option>
                <option value={50000}>All Budgets</option>
              </select>
            </div>

            {/* Accommodation Type */}
            <div className="w-full md:w-40 flex items-center gap-2 px-3 py-2 rounded-xl bg-[#F7F6F1] border border-[#E5E7EB]/80">
              <Home className="h-4 w-4 text-[#164E3B] shrink-0" />
              <select
                value={selectedType}
                onChange={(e) => setSelectedType(e.target.value)}
                className="w-full bg-transparent text-xs font-bold text-[#202520] focus:outline-none cursor-pointer"
              >
                <option value="all">Any Type</option>
                <option value="pg">PG</option>
                <option value="hostel">Hostel</option>
                <option value="flat">Flat</option>
                <option value="coliving">Co-living</option>
              </select>
            </div>

            {/* Search Action Button */}
            <Button
              className="bg-[#164E3B] hover:bg-[#103C2E] text-white font-bold text-xs h-10 px-5 rounded-xl shrink-0"
              onClick={() => {}}
            >
              <Search className="mr-1.5 h-4 w-4" />
              Search
            </Button>
          </div>

          {/* Quick-Filter Chips Bar (Horizontally Scrollable with tactile feedback) */}
          <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-hide text-xs pt-1">
            {/* Student City Explorer Button */}
            <button
              type="button"
              onClick={() => setIndiaPickerOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 font-extrabold transition-all duration-200 active-press shrink-0 cursor-pointer border border-[#164E3B] bg-[#164E3B] text-white hover:bg-[#103C2E] shadow-2xs"
            >
              <MapPin className="h-3.5 w-3.5" />
              <span>Browse student cities</span>
            </button>

            {/* Verified Only Chip */}
            <button
              type="button"
              onClick={() => setVerifiedOnly(!verifiedOnly)}
              className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 font-bold transition-all duration-200 active-press shrink-0 cursor-pointer border ${
                verifiedOnly
                  ? "bg-[#164E3B] text-white border-[#164E3B] shadow-xs"
                  : "bg-white text-[#202520] border-[#E5E7EB] hover:bg-[#F7F6F1]"
              }`}
            >
              <Check className="h-3.5 w-3.5" />
              <span>Verified Only</span>
            </button>

            {/* PG */}
            <button
              type="button"
              onClick={() => setSelectedType(selectedType === "pg" ? "all" : "pg")}
              className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 font-semibold transition-all duration-200 active-press shrink-0 cursor-pointer border ${
                selectedType === "pg"
                  ? "bg-[#164E3B] text-white border-[#164E3B]"
                  : "bg-white text-[#202520] border-[#E5E7EB] hover:bg-[#F7F6F1]"
              }`}
            >
              <Home className="h-3 w-3" />
              <span>PG</span>
            </button>

            {/* Hostel */}
            <button
              type="button"
              onClick={() => setSelectedType(selectedType === "hostel" ? "all" : "hostel")}
              className={`inline-flex items-center gap-1 rounded-full px-3.5 py-1.5 font-semibold transition-all duration-200 active-press shrink-0 cursor-pointer border ${
                selectedType === "hostel"
                  ? "bg-[#164E3B] text-white border-[#164E3B]"
                  : "bg-white text-[#202520] border-[#E5E7EB] hover:bg-[#F7F6F1]"
              }`}
            >
              <span>Hostel</span>
            </button>

            {/* Flat */}
            <button
              type="button"
              onClick={() => setSelectedType(selectedType === "flat" ? "all" : "flat")}
              className={`inline-flex items-center gap-1 rounded-full px-3.5 py-1.5 font-semibold transition-all duration-200 active-press shrink-0 cursor-pointer border ${
                selectedType === "flat"
                  ? "bg-[#164E3B] text-white border-[#164E3B]"
                  : "bg-white text-[#202520] border-[#E5E7EB] hover:bg-[#F7F6F1]"
              }`}
            >
              <span>Flat</span>
            </button>

            {/* Food Included */}
            <button
              type="button"
              onClick={() => setFoodIncluded(!foodIncluded)}
              className={`inline-flex items-center gap-1 rounded-full px-3.5 py-1.5 font-semibold transition-all duration-200 active-press shrink-0 cursor-pointer border ${
                foodIncluded
                  ? "bg-[#164E3B] text-white border-[#164E3B]"
                  : "bg-white text-[#202520] border-[#E5E7EB] hover:bg-[#F7F6F1]"
              }`}
            >
              <span>🍲 Food Included</span>
            </button>

            {/* AC */}
            <button
              type="button"
              onClick={() => setAcAvailable(!acAvailable)}
              className={`inline-flex items-center gap-1 rounded-full px-3.5 py-1.5 font-semibold transition-all duration-200 active-press shrink-0 cursor-pointer border ${
                acAvailable
                  ? "bg-[#164E3B] text-white border-[#164E3B]"
                  : "bg-white text-[#202520] border-[#E5E7EB] hover:bg-[#F7F6F1]"
              }`}
            >
              <span>AC</span>
            </button>

            {/* Wi-Fi */}
            <button
              type="button"
              onClick={() => setWifiAvailable(!wifiAvailable)}
              className={`inline-flex items-center gap-1 rounded-full px-3.5 py-1.5 font-semibold transition-all duration-200 active-press shrink-0 cursor-pointer border ${
                wifiAvailable
                  ? "bg-[#164E3B] text-white border-[#164E3B]"
                  : "bg-white text-[#202520] border-[#E5E7EB] hover:bg-[#F7F6F1]"
              }`}
            >
              <span>Wi-Fi</span>
            </button>

            {/* Girls Only */}
            <button
              type="button"
              onClick={() => {
                setGirlsOnly(!girlsOnly);
                if (!girlsOnly) setBoysOnly(false);
              }}
              className={`inline-flex items-center gap-1 rounded-full px-3.5 py-1.5 font-semibold transition-all duration-200 active-press shrink-0 cursor-pointer border ${
                girlsOnly
                  ? "bg-[#164E3B] text-white border-[#164E3B]"
                  : "bg-white text-[#202520] border-[#E5E7EB] hover:bg-[#F7F6F1]"
              }`}
            >
              <span>Girls Only</span>
            </button>

            {/* Boys Only */}
            <button
              type="button"
              onClick={() => {
                setBoysOnly(!boysOnly);
                if (!boysOnly) setGirlsOnly(false);
              }}
              className={`inline-flex items-center gap-1 rounded-full px-3.5 py-1.5 font-semibold transition-all duration-200 active-press shrink-0 cursor-pointer border ${
                boysOnly
                  ? "bg-[#164E3B] text-white border-[#164E3B]"
                  : "bg-white text-[#202520] border-[#E5E7EB] hover:bg-[#F7F6F1]"
              }`}
            >
              <span>Boys Only</span>
            </button>

            {/* All Filters Button */}
            <button
              type="button"
              onClick={() => setSmartFiltersOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 font-bold transition-all duration-200 active-press shrink-0 cursor-pointer border border-[#E5E7EB] bg-[#E7F0E8] text-[#164E3B] hover:bg-[#D8EADB]"
            >
              <SlidersHorizontal className="h-3.5 w-3.5" />
              <span>All Filters</span>
            </button>
          </div>

          {/* Indian Student Localities & Campus Proximity Strip */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-hide text-xs pt-2 border-t border-[#E5E7EB]/70">
            <span className="text-[11px] font-bold text-[#6B7280] uppercase tracking-wider shrink-0 pr-1 flex items-center gap-1">
              <MapPin className="h-3 w-3 text-[#164E3B]" />
              <span>Student Hubs:</span>
            </span>

            {/* City Locality chips */}
            {[
              { label: "All NCR & India", query: "", city: "all" },
              { label: "Delhi (All)", query: "", city: "delhi" },
              { label: "Noida (All)", query: "", city: "noida" },
              { label: "Sector 125 & 126 (Noida)", query: "Sector 12", city: "noida" },
              { label: "Sector 62 (Noida)", query: "Sector 62", city: "noida" },
              { label: "Sector 15 Metro (Noida)", query: "Sector 15", city: "noida" },
              { label: "Kamla Nagar (Delhi)", query: "Kamla Nagar", city: "delhi" },
              { label: "Mukherjee Nagar (Delhi)", query: "Mukherjee Nagar", city: "delhi" },
              { label: "Laxmi Nagar (Delhi)", query: "Laxmi Nagar", city: "delhi" },
              { label: "Green Park (Delhi)", query: "Green Park", city: "delhi" },
              { label: "Kolar Road (Bhopal)", query: "Kolar", city: "bhopal" },
              { label: "Koramangala (BLR)", query: "Koramangala", city: "bangalore" },
              { label: "Vile Parle (Mumbai)", query: "Vile Parle", city: "mumbai" },
            ].map((hub) => {
              const isActive =
                hub.query === ""
                  ? selectedCity.toLowerCase() === hub.city && searchQuery === ""
                  : searchQuery.toLowerCase().includes(hub.query.toLowerCase()) &&
                    (hub.city === "all" || selectedCity.toLowerCase() === hub.city);
              return (
                <button
                  key={hub.label}
                  type="button"
                  onClick={() => {
                    setSelectedCity(hub.city);
                    setSearchQuery(hub.query);
                  }}
                  className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-[11px] font-semibold transition-all shrink-0 cursor-pointer border ${
                    isActive
                      ? "bg-[#164E3B] text-white border-[#164E3B] shadow-2xs font-bold"
                      : "bg-[#F7F6F1] text-[#202520] border-[#E5E7EB] hover:bg-white hover:border-slate-300"
                  }`}
                >
                  <span>{hub.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* ── 2. Split-View Content Area (55% Left Listings, 45% Right Map) ── */}
      <div className="container-app relative z-10 pt-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left Column (55% - 7 cols): Property Cards List */}
          <div className={`lg:col-span-7 space-y-4 ${mobileMapView ? "hidden lg:block" : "block"}`}>
            {/* Results Sub-header: Count + True Cost Toggle + Sort + Layout Toggle */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-1">
              <div className="flex items-center gap-3">
                <p className="text-sm font-extrabold text-[#202520]">
                  <span className="font-mono text-base text-[#164E3B]">{filteredProperties.length}</span> stays found
                </p>

                {/* True All-In Cost Toggle Button */}
                <button
                  type="button"
                  onClick={() => setShowTrueCost(!showTrueCost)}
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl text-xs font-bold border transition-all active:scale-95 cursor-pointer shadow-2xs ${
                    showTrueCost
                      ? "bg-[#164E3B] text-white border-[#164E3B]"
                      : "bg-white text-[#202520] border-[#E5E7EB] hover:bg-[#F7F6F1]"
                  }`}
                  title="Include estimated food & electricity costs in monthly rent"
                >
                  <Zap className={`h-3 w-3 ${showTrueCost ? "text-[#F4A261] fill-[#F4A261]" : "text-[#164E3B]"}`} />
                  <span>True Cost</span>
                </button>
              </div>

              <div className="flex items-center gap-3">
                {/* Sort dropdown */}
                <div className="flex items-center gap-1 text-xs font-semibold text-[#6B7280]">
                  <span>Sort:</span>
                  <select
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value)}
                    className="font-bold text-[#202520] bg-transparent focus:outline-none cursor-pointer"
                  >
                    <option value="recommended">Recommended ▾</option>
                    <option value="rent_low">Price: Low to High</option>
                    <option value="rent_high">Price: High to Low</option>
                    <option value="deposit_low">Deposit: Lowest First</option>
                    <option value="best_rated">Highest Rated</option>
                  </select>
                </div>

                {/* View toggle (List / Grid) */}
                <div className="hidden sm:flex items-center bg-white rounded-lg border border-[#E5E7EB] p-0.5">
                  <button
                    type="button"
                    onClick={() => setCardLayout("horizontal")}
                    className={`p-1.5 rounded-md transition-colors ${
                      cardLayout === "horizontal" ? "bg-[#E7F0E8] text-[#164E3B]" : "text-[#6B7280]"
                    }`}
                    aria-label="List view"
                  >
                    <List className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setCardLayout("vertical")}
                    className={`p-1.5 rounded-md transition-colors ${
                      cardLayout === "vertical" ? "bg-[#E7F0E8] text-[#164E3B]" : "text-[#6B7280]"
                    }`}
                    aria-label="Grid view"
                  >
                    <LayoutGrid className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </div>

            {/* Active Filter Chips with Smooth Dismissal */}
            {(searchQuery || selectedCity !== "all" || selectedType !== "all" || verifiedOnly || foodIncluded || acAvailable || wifiAvailable || girlsOnly || boysOnly || maxBudget < 35000) && (
              <div className="flex flex-wrap items-center gap-1.5 pb-2 pt-0.5">
                <span className="text-[11px] font-bold text-[#6B7280]">Active:</span>
                {searchQuery && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-[#E7F0E8] border border-[#C8DEC9] px-2.5 py-0.5 text-[11px] font-bold text-[#164E3B]">
                    <span>&ldquo;{searchQuery}&rdquo;</span>
                    <button type="button" onClick={() => setSearchQuery("")} className="hover:text-black cursor-pointer">
                      <X className="h-3 w-3" />
                    </button>
                  </span>
                )}
                {selectedCity !== "all" && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-[#E7F0E8] border border-[#C8DEC9] px-2.5 py-0.5 text-[11px] font-bold text-[#164E3B] capitalize">
                    <span>City: {selectedCity}</span>
                    <button type="button" onClick={() => setSelectedCity("all")} className="hover:text-black cursor-pointer">
                      <X className="h-3 w-3" />
                    </button>
                  </span>
                )}
                {selectedType !== "all" && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-[#E7F0E8] border border-[#C8DEC9] px-2.5 py-0.5 text-[11px] font-bold text-[#164E3B] uppercase">
                    <span>Type: {selectedType}</span>
                    <button type="button" onClick={() => setSelectedType("all")} className="hover:text-black cursor-pointer">
                      <X className="h-3 w-3" />
                    </button>
                  </span>
                )}
                {verifiedOnly && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-[#E7F0E8] border border-[#C8DEC9] px-2.5 py-0.5 text-[11px] font-bold text-[#164E3B]">
                    <span>Verified Only</span>
                    <button type="button" onClick={() => setVerifiedOnly(false)} className="hover:text-black cursor-pointer">
                      <X className="h-3 w-3" />
                    </button>
                  </span>
                )}
                {foodIncluded && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-[#E7F0E8] border border-[#C8DEC9] px-2.5 py-0.5 text-[11px] font-bold text-[#164E3B]">
                    <span>🍲 Food Included</span>
                    <button type="button" onClick={() => setFoodIncluded(false)} className="hover:text-black cursor-pointer">
                      <X className="h-3 w-3" />
                    </button>
                  </span>
                )}
                {maxBudget < 35000 && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-[#E7F0E8] border border-[#C8DEC9] px-2.5 py-0.5 text-[11px] font-bold text-[#164E3B]">
                    <span>Under ₹{(maxBudget / 1000).toFixed(0)}k</span>
                    <button type="button" onClick={() => setMaxBudget(35000)} className="hover:text-black cursor-pointer">
                      <X className="h-3 w-3" />
                    </button>
                  </span>
                )}
                <button
                  type="button"
                  onClick={handleResetFilters}
                  className="text-[11px] font-bold text-[#F4A261] hover:underline ml-1 cursor-pointer"
                >
                  Clear all
                </button>
              </div>
            )}

            {/* Listings Grid */}
            {filteredProperties.length > 0 ? (
              <div className={cardLayout === "horizontal" ? "space-y-4" : "grid grid-cols-1 sm:grid-cols-2 gap-4"}>
                {filteredProperties.map((property) => (
                  <div id={`property-card-${property.id}`} key={property.id}>
                    <PropertyCard
                      property={property}
                      layout={cardLayout}
                      showTrueCost={showTrueCost}
                      isComparing={compareProperties.some((p) => p.id === property.id)}
                      onCompareToggle={handleCompareToggle}
                      onHover={(id) => setHoveredPropertyId(id)}
                      isHoveredOnMap={hoveredPropertyId === property.id}
                      onOpenContact={(p) => setConnectModalProperty(p)}
                      onQuickView={(p) => setQuickViewProperty(p)}
                    />
                  </div>
                ))}
              </div>
            ) : (
              /* Custom Empty State matching Section 12 with quick suggestions */
              <div className="rounded-3xl border border-[#E5E7EB] bg-white p-8 sm:p-12 text-center space-y-5 shadow-xs">
                <div className="flex justify-center">
                  <div className="p-4 rounded-3xl bg-[#FAF9F6] border border-[#E5E7EB]">
                    <ClayHouse3D size={64} />
                  </div>
                </div>
                <div className="space-y-1.5 max-w-md mx-auto">
                  <h3 className="text-lg font-black text-[#202520]">No stays matched your current filters</h3>
                  <p className="text-xs sm:text-sm text-[#6B7280] leading-relaxed">
                    We couldn&apos;t find an exact match for your selection. Try clearing specific amenity or gender filters, or jump to popular student hubs below:
                  </p>
                </div>

                {/* Quick Hub Jump Tags */}
                <div className="flex flex-wrap items-center justify-center gap-2 pt-1 max-w-lg mx-auto">
                  {[
                    { label: "Bhopal (All)", city: "bhopal", q: "" },
                    { label: "Bangalore", city: "bangalore", q: "" },
                    { label: "Delhi (Kamla Nagar)", city: "delhi", q: "Kamla Nagar" },
                    { label: "Pune (Viman Nagar)", city: "pune", q: "Viman Nagar" },
                  ].map((hub) => (
                    <button
                      key={hub.label}
                      type="button"
                      onClick={() => {
                        setSelectedCity(hub.city);
                        setSearchQuery(hub.q);
                        setSelectedType("all");
                        setVerifiedOnly(false);
                        setMaxBudget(50000);
                      }}
                      className="px-3 py-1.5 rounded-xl bg-[#FAF9F6] hover:bg-[#E7F0E8] border border-[#E5E7EB] hover:border-[#C8DEC9] text-xs font-bold text-[#164E3B] transition-colors cursor-pointer"
                    >
                      📍 {hub.label}
                    </button>
                  ))}
                </div>

                <div className="pt-2 flex justify-center">
                  <Button
                    onClick={handleResetFilters}
                    className="bg-[#164E3B] hover:bg-[#103C2E] text-white font-bold text-xs h-10 px-5 rounded-xl shadow-xs"
                  >
                    <RotateCcw className="mr-1.5 h-3.5 w-3.5" />
                    Reset All Filters
                  </Button>
                </div>
              </div>
            )}
          </div>

          {/* Right Column (45% - 5 cols): Sticky Map + Trust Badges */}
          <div className={`lg:col-span-5 sticky top-20 space-y-4 ${mobileMapView ? "block" : "hidden lg:block"}`}>
            {/* Interactive Map View */}
            <PropertyMapView
              properties={filteredProperties}
              selectedPropertyId={selectedPropertyId}
              hoveredPropertyId={hoveredPropertyId}
              onSelectProperty={handleSelectFromMap}
            />

            {/* Trust Indicator Card matching Top Right in Reference Screenshot */}
            <div className="rounded-2xl border border-[#E5E7EB] bg-white p-4 shadow-xs flex items-center justify-between gap-4">
              <div className="space-y-1.5">
                <div className="flex items-center gap-2 text-xs font-bold text-[#202520]">
                  <CheckCircle2 className="h-4 w-4 text-[#164E3B] shrink-0" />
                  <span>Verified Listings</span>
                </div>
                <div className="flex items-center gap-2 text-xs font-bold text-[#202520]">
                  <CheckCircle2 className="h-4 w-4 text-[#164E3B] shrink-0" />
                  <span>Zero Brokerage Guaranteed</span>
                </div>
                <div className="flex items-center gap-2 text-xs font-bold text-[#202520]">
                  <CheckCircle2 className="h-4 w-4 text-[#164E3B] shrink-0" />
                  <span>Trusted Student Community</span>
                </div>
              </div>
              <div className="text-right pl-4 border-l border-[#E5E7EB]">
                <p className="text-xs font-black text-[#164E3B] italic">
                  &ldquo;Your Next Home Awaits!&rdquo;
                </p>
                <span className="text-[10px] text-[#6B7280] block mt-0.5">StayConnect India</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Floating Map / List Toggle Button on Mobile */}
      <div className="fixed bottom-20 left-1/2 -translate-x-1/2 z-40 lg:hidden">
        <button
          type="button"
          onClick={() => setMobileMapView(!mobileMapView)}
          className="inline-flex items-center gap-2 rounded-full bg-[#164E3B] text-white px-5 py-2.5 text-xs font-extrabold shadow-xl hover:bg-[#103C2E] active:scale-95 transition-all"
        >
          {mobileMapView ? (
            <>
              <List className="h-4 w-4" />
              <span>Show Listings</span>
            </>
          ) : (
            <>
              <MapIcon className="h-4 w-4" />
              <span>View On Map</span>
            </>
          )}
        </button>
      </div>

      {/* Smart Search Filters Modal */}
      <SmartFiltersModal
        isOpen={smartFiltersOpen}
        onClose={() => setSmartFiltersOpen(false)}
        minBudget={minBudget}
        maxBudget={maxBudget}
        onBudgetChange={(min, max) => {
          setMinBudget(min);
          setMaxBudget(max);
        }}
        selectedType={selectedType}
        onTypeChange={setSelectedType}
        foodIncluded={foodIncluded}
        onFoodChange={setFoodIncluded}
        acAvailable={acAvailable}
        onAcChange={setAcAvailable}
        girlsOnly={girlsOnly}
        onGirlsOnlyChange={setGirlsOnly}
        onReset={handleResetFilters}
        totalResultsCount={filteredProperties.length}
      />

      {/* India 28 States & 8 UTs District Explorer Modal */}
      <IndiaStateDistrictPicker
        isOpen={indiaPickerOpen}
        onClose={() => setIndiaPickerOpen(false)}
        onSelectDistrict={(_state, district) => {
          const lower = district.toLowerCase();
          if (lower === "noida" || lower === "gautam buddha nagar") {
            setSelectedCity("noida");
            setSearchQuery("");
          } else if (lower.includes("delhi")) {
            setSelectedCity("delhi");
            setSearchQuery("");
          } else {
            setSearchQuery(district);
            setSelectedCity("all");
          }
          setIndiaPickerOpen(false);
        }}
      />

      {/* Multi-Stay Comparison Sticky Dock & Comparison Modal */}
      <CompareTray
        selectedProperties={compareProperties}
        onRemove={(id) => setCompareProperties((prev) => prev.filter((p) => p.id !== id))}
        onClear={() => setCompareProperties([])}
      />

      {/* Rich Stay Detail Quick View Modal */}
      {quickViewProperty && (
        <StayQuickViewModal
          isOpen={Boolean(quickViewProperty)}
          property={quickViewProperty}
          onClose={() => setQuickViewProperty(null)}
          onOpenContact={(p) => setConnectModalProperty(p)}
        />
      )}

      {/* Owner Direct Connect Modal */}
      {connectModalProperty && (
        <OwnerConnectModal
          isOpen={Boolean(connectModalProperty)}
          onClose={() => setConnectModalProperty(null)}
          propertyName={connectModalProperty.name}
          propertyLocality={connectModalProperty.locality}
          propertyCity={connectModalProperty.city}
        />
      )}
    </div>
  );
}

export default function PropertiesPage() {
  return (
    <Suspense
      fallback={
        <div className="container-app py-16 text-center text-xs text-[#6B7280]">
          Finding stays near you...
        </div>
      }
    >
      <PropertiesSearchContent />
    </Suspense>
  );
}
