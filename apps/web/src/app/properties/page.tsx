"use client";

import * as React from "react";
import { Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import {
  Search,
  SlidersHorizontal,
  ArrowUpDown,
  LayoutGrid,
  Map,
  X,
  Sparkles,
  MapPin,
  ShieldCheck,
  RotateCcw,
  AlertCircle,
  HelpCircle,
  TrendingDown,
} from "lucide-react";
import { PropertyCard } from "@/components/property/property-card";
import { PropertyFilters, type DealbreakerState } from "@/components/property/property-filters";
import { PropertyMapView } from "@/components/property/property-map-view";
import { CompareTray } from "@/components/property/compare-tray";
import { OwnerConnectModal } from "@/components/property/owner-connect-modal";
import { DEMO_PROPERTIES } from "@/data/demo-data";
import { Button } from "@/components/ui/button";
import { formatINR } from "@/lib/utils";
import type { PropertyCardData } from "@/data/types";

// Quick locality autocomplete chips
const POPULAR_LOCALITIES = [
  { label: "Koramangala", city: "bangalore" },
  { label: "HSR Layout", city: "bangalore" },
  { label: "Indiranagar", city: "bangalore" },
  { label: "Powai", city: "mumbai" },
  { label: "Andheri", city: "mumbai" },
  { label: "Hauz Khas", city: "delhi" },
  { label: "Hinjewadi", city: "pune" },
  { label: "Madhapur", city: "hyderabad" },
];

function PropertiesSearchContent() {
  const router = useRouter();
  const searchParams = useSearchParams();

  // 1. URL State Hydration
  const urlCity = searchParams.get("city") || "all";
  const urlType = searchParams.get("type") || "all";
  const urlLocality = searchParams.get("locality") || "";
  const urlGender = searchParams.get("gender") || "any";
  const urlQ = searchParams.get("q") || "";
  const urlSort = searchParams.get("sort") || "recommended";
  const urlTrueCost = searchParams.get("trueCost") === "true";
  const urlView = (searchParams.get("view") as "grid" | "split") || "grid";

  // Filter States
  const [selectedCity, setSelectedCity] = React.useState(urlCity);
  const [searchQuery, setSearchQuery] = React.useState(urlQ || urlLocality);
  const [stayFormats, setStayFormats] = React.useState<string[]>(
    urlType !== "all" ? [urlType] : []
  );
  const [selectedGender, setSelectedGender] = React.useState(urlGender);
  const [tenantType, setTenantType] = React.useState("all");
  const [minBudget, setMinBudget] = React.useState(4000);
  const [maxBudget, setMaxBudget] = React.useState(40000);
  const [occupancies, setOccupancies] = React.useState<string[]>([]);
  const [dealbreakers, setDealbreakers] = React.useState<DealbreakerState>({
    noCurfew: false,
    foodIncluded: false,
    zeroLockIn: false,
    lowDeposit: false,
    acAvailable: false,
    attachedBath: false,
    verifiedOnly: false,
  });

  // Top Bar States
  const [showTrueCost, setShowTrueCost] = React.useState(urlTrueCost);
  const [sortBy, setSortBy] = React.useState<string>(urlSort);
  const [viewMode, setViewMode] = React.useState<"grid" | "split">(urlView);
  const [mobileFilterOpen, setMobileFilterOpen] = React.useState(false);
  const [mobileMapView, setMobileMapView] = React.useState(false);

  // Map & Comparison States
  const [hoveredPropertyId, setHoveredPropertyId] = React.useState<string | null>(null);
  const [selectedPropertyId, setSelectedPropertyId] = React.useState<string | null>(null);
  const [compareProperties, setCompareProperties] = React.useState<PropertyCardData[]>([]);

  // Owner Connect Modal State
  const [connectModalProperty, setConnectModalProperty] = React.useState<PropertyCardData | null>(null);

  // Sync state to URL in real-time
  const updateUrlParams = React.useCallback(
    (overrides?: Record<string, string | null>) => {
      const params = new URLSearchParams(searchParams.toString());

      if (selectedCity && selectedCity !== "all") params.set("city", selectedCity);
      else params.delete("city");

      if (searchQuery.trim()) params.set("q", searchQuery.trim());
      else params.delete("q");

      if (stayFormats.length > 0) params.set("type", stayFormats.join(","));
      else params.delete("type");

      if (selectedGender !== "any") params.set("gender", selectedGender);
      else params.delete("gender");

      if (sortBy !== "recommended") params.set("sort", sortBy);
      else params.delete("sort");

      if (showTrueCost) params.set("trueCost", "true");
      else params.delete("trueCost");

      if (viewMode !== "grid") params.set("view", viewMode);
      else params.delete("view");

      if (overrides) {
        Object.entries(overrides).forEach(([k, v]) => {
          if (v === null) params.delete(k);
          else params.set(k, v);
        });
      }

      router.replace(`/properties?${params.toString()}`, { scroll: false });
    },
    [
      searchParams,
      selectedCity,
      searchQuery,
      stayFormats,
      selectedGender,
      sortBy,
      showTrueCost,
      viewMode,
      router,
    ]
  );

  // Trigger URL sync when key filters change
  React.useEffect(() => {
    updateUrlParams();
  }, [selectedCity, stayFormats, selectedGender, sortBy, showTrueCost, viewMode, updateUrlParams]);

  // Filtering Engine
  const filteredProperties = React.useMemo(() => {
    return DEMO_PROPERTIES.filter((item) => {
      // City filter
      if (
        selectedCity !== "all" &&
        item.city.toLowerCase() !== selectedCity.toLowerCase()
      ) {
        return false;
      }

      // Keyword / Locality search query
      if (searchQuery.trim()) {
        const query = searchQuery.toLowerCase().trim();
        const matchesLocality = item.locality.toLowerCase().includes(query);
        const matchesName = item.name.toLowerCase().includes(query);
        const matchesCity = item.city.toLowerCase().includes(query);
        if (!matchesLocality && !matchesName && !matchesCity) return false;
      }

      // Stay Format multi-select
      if (stayFormats.length > 0 && !stayFormats.includes(item.type)) {
        return false;
      }

      // Gender preference
      if (
        selectedGender !== "any" &&
        item.genderPreference !== selectedGender &&
        item.genderPreference !== "any"
      ) {
        return false;
      }

      // Tenant cohort
      if (tenantType !== "all" && item.tenantType && item.tenantType !== "both") {
        if (item.tenantType !== tenantType) return false;
      }

      // Budget check (Base or All-in)
      const costForBudget = showTrueCost
        ? item.monthlyRentMin + (item.electricityEstimate || 600) + (item.hasFood ? (item.foodCostEstimate || 2200) : 0)
        : item.monthlyRentMin;
      if (costForBudget < minBudget || costForBudget > maxBudget) {
        return false;
      }

      // Room Occupancy
      if (occupancies.length > 0) {
        const hasMatchingRoom = occupancies.some((occ) => {
          if (occ === "single") return item.roomTypes.includes("single");
          if (occ === "double") return item.roomTypes.includes("double");
          if (occ === "triple") return item.roomTypes.includes("triple");
          return false;
        });
        if (!hasMatchingRoom) return false;
      }

      // Dealbreakers
      if (dealbreakers.verifiedOnly && (!item.isVerified || item.verificationLevel < 4)) {
        return false;
      }
      if (dealbreakers.foodIncluded && !item.hasFood) {
        return false;
      }
      if (dealbreakers.noCurfew && !item.curfewTiming?.includes("None")) {
        return false;
      }
      if (dealbreakers.zeroLockIn && (item.lockInMonths || 1) > 1) {
        return false;
      }
      if (dealbreakers.lowDeposit && item.securityDeposit > item.monthlyRentMin * 1.5) {
        return false;
      }
      if (dealbreakers.acAvailable && !item.hasAC) {
        return false;
      }
      if (dealbreakers.attachedBath && !item.hasAttachedBath) {
        return false;
      }

      return true;
    }).sort((a, b) => {
      if (sortBy === "rent_low") return a.monthlyRentMin - b.monthlyRentMin;
      if (sortBy === "rent_high") return b.monthlyRentMin - a.monthlyRentMin;
      if (sortBy === "deposit_low") return a.securityDeposit - b.securityDeposit;
      if (sortBy === "best_rated") return (b.averageRating || 0) - (a.averageRating || 0);
      // Recommended: 4-Tier verified first, then rating
      if (b.verificationLevel !== a.verificationLevel) {
        return b.verificationLevel - a.verificationLevel;
      }
      return (b.averageRating || 0) - (a.averageRating || 0);
    });
  }, [
    selectedCity,
    searchQuery,
    stayFormats,
    selectedGender,
    tenantType,
    minBudget,
    maxBudget,
    occupancies,
    dealbreakers,
    sortBy,
    showTrueCost,
  ]);

  // Compare Toggle handler
  const handleCompareToggle = (property: PropertyCardData) => {
    setCompareProperties((prev) => {
      const exists = prev.some((p) => p.id === property.id);
      if (exists) return prev.filter((p) => p.id !== property.id);
      if (prev.length >= 3) {
        alert("You can compare up to 3 stays at a time.");
        return prev;
      }
      return [...prev, property];
    });
  };

  // Reset all filters
  const handleReset = () => {
    setSelectedCity("all");
    setSearchQuery("");
    setStayFormats([]);
    setSelectedGender("any");
    setTenantType("all");
    setMinBudget(4000);
    setMaxBudget(40000);
    setOccupancies([]);
    setDealbreakers({
      noCurfew: false,
      foodIncluded: false,
      zeroLockIn: false,
      lowDeposit: false,
      acAvailable: false,
      attachedBath: false,
      verifiedOnly: false,
    });
    setSortBy("recommended");
    router.replace("/properties", { scroll: false });
  };

  // Scroll to property in left list when clicked on map
  const handleSelectFromMap = (id: string) => {
    setSelectedPropertyId(id);
    const element = document.getElementById(`property-card-${id}`);
    if (element) {
      element.scrollIntoView({ behavior: "smooth", block: "center" });
    }
  };

  return (
    <div className="bg-[#FAF9F6] min-h-screen pb-16">
      {/* 1. STICKY TOP SEARCH & QUICK-FILTER BAR */}
      <section className="sticky top-16 z-30 bg-white/95 backdrop-blur-md border-b border-[#E2E8F0] shadow-2xs">
        <div className="container-app py-3 space-y-2.5">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
            {/* Search Input + Locality Chips */}
            <div className="flex-1 flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
              <div className="relative flex-1">
                <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#EA580C]" />
                <input
                  type="text"
                  placeholder="Search city, locality, university or tech park..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-9 pr-8 py-2 rounded-xl border border-[#E2E8F0] bg-[#FAF9F6] text-xs font-semibold text-[#0F172A] focus:ring-1 focus:ring-[#EA580C] focus:bg-white focus:outline-none transition-all"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery("")}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-700"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>

              {/* City Dropdown */}
              <select
                value={selectedCity}
                onChange={(e) => setSelectedCity(e.target.value)}
                className="py-2 px-3 rounded-xl border border-[#E2E8F0] bg-[#FAF9F6] text-xs font-bold text-[#0F172A] focus:outline-none cursor-pointer"
              >
                <option value="all">All India</option>
                <option value="bangalore">Bangalore</option>
                <option value="mumbai">Mumbai</option>
                <option value="delhi">Delhi NCR</option>
                <option value="pune">Pune</option>
                <option value="hyderabad">Hyderabad</option>
                <option value="chennai">Chennai</option>
              </select>
            </div>

            {/* Right Controls: True Cost Switch + Sort + View Switcher */}
            <div className="flex flex-wrap items-center justify-between sm:justify-end gap-2.5">
              {/* Display True Monthly Cost Switch (Airbnb-style) */}
              <div className="flex items-center gap-2 bg-[#F8FAFC] border border-[#E2E8F0] px-3 py-1.5 rounded-xl shadow-2xs">
                <label
                  htmlFor="true-cost-switch"
                  className="text-xs font-bold text-[#0F172A] flex items-center gap-1.5 cursor-pointer select-none"
                >
                  <Sparkles className="h-3.5 w-3.5 text-[#059669]" />
                  <span>Display True Cost</span>
                  {showTrueCost && (
                    <span className="text-[9px] font-black uppercase text-[#059669] bg-emerald-50 px-1 rounded">
                      ON
                    </span>
                  )}
                </label>
                <input
                  id="true-cost-switch"
                  type="checkbox"
                  checked={showTrueCost}
                  onChange={(e) => setShowTrueCost(e.target.checked)}
                  className="h-4 w-4 rounded border-[#E2E8F0] text-[#059669] focus:ring-[#059669] cursor-pointer"
                />
              </div>

              {/* Sort Dropdown */}
              <div className="flex items-center gap-1.5 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-1.5 shadow-2xs text-xs font-bold text-[#0F172A]">
                <ArrowUpDown className="h-3.5 w-3.5 text-[#64748B]" />
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  className="bg-transparent focus:outline-none cursor-pointer text-xs"
                >
                  <option value="recommended">Recommended (4-Tier First)</option>
                  <option value="rent_low">Price: Low to High</option>
                  <option value="rent_high">Price: High to Low</option>
                  <option value="deposit_low">Deposit: Lowest First</option>
                  <option value="best_rated">Highest Rated</option>
                </select>
              </div>

              {/* View Switcher: Grid vs Split Map */}
              <div className="hidden lg:inline-flex p-1 bg-slate-100 rounded-xl border border-[#E2E8F0]">
                <button
                  type="button"
                  onClick={() => setViewMode("grid")}
                  className={`p-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1 cursor-pointer ${
                    viewMode === "grid"
                      ? "bg-white text-[#0F172A] shadow-2xs"
                      : "text-[#64748B] hover:text-[#0F172A]"
                  }`}
                  aria-label="Grid View"
                >
                  <LayoutGrid className="h-3.5 w-3.5" />
                  <span>Grid</span>
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode("split")}
                  className={`p-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1 cursor-pointer ${
                    viewMode === "split"
                      ? "bg-white text-[#0F172A] shadow-2xs"
                      : "text-[#64748B] hover:text-[#0F172A]"
                  }`}
                  aria-label="Split Map View"
                >
                  <Map className="h-3.5 w-3.5" />
                  <span>Split Map</span>
                </button>
              </div>

              {/* Mobile Filter Trigger Button */}
              <button
                type="button"
                onClick={() => setMobileFilterOpen(!mobileFilterOpen)}
                className="lg:hidden flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-[#E2E8F0] bg-white text-xs font-bold text-[#0F172A] shadow-2xs"
              >
                <SlidersHorizontal className="h-3.5 w-3.5" />
                <span>Filters</span>
              </button>
            </div>
          </div>

          {/* Locality Quick Chips Bar */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 text-xs">
            <span className="text-[11px] font-bold text-[#64748B] uppercase tracking-wider shrink-0">
              Trending:
            </span>
            {POPULAR_LOCALITIES.map((loc) => (
              <button
                key={loc.label}
                type="button"
                onClick={() => {
                  setSelectedCity(loc.city);
                  setSearchQuery(loc.label);
                }}
                className={`px-2.5 py-1 rounded-lg border text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                  searchQuery.toLowerCase().includes(loc.label.toLowerCase())
                    ? "bg-[#EA580C] text-white border-[#EA580C]"
                    : "bg-white text-[#475569] border-[#E2E8F0] hover:border-slate-300 hover:text-[#0F172A]"
                }`}
              >
                {loc.label}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Main Container */}
      <div className="container-app pt-6">
        {/* Active Filter Chips Bar */}
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-[#E2E8F0]">
          <div className="flex flex-wrap items-center gap-1.5 text-xs">
            <span className="font-bold text-[#0F172A]">
              Showing <span className="font-mono tabular-nums text-base">{filteredProperties.length}</span> verified stays
            </span>
            <span className="text-slate-300">•</span>
            <span className="text-[#64748B] capitalize">
              {selectedCity === "all" ? "Pan India" : selectedCity}
            </span>

            {/* Active Chips */}
            {stayFormats.map((f) => (
              <span
                key={f}
                className="inline-flex items-center gap-1 rounded-lg bg-white border border-[#E2E8F0] px-2 py-0.5 text-[11px] font-bold text-[#0F172A]"
              >
                <span>Format: {f.toUpperCase()}</span>
                <button
                  type="button"
                  onClick={() => setStayFormats(stayFormats.filter((x) => x !== f))}
                  className="hover:text-rose-600"
                >
                  <X className="h-3 w-3" />
                </button>
              </span>
            ))}

            {selectedGender !== "any" && (
              <span className="inline-flex items-center gap-1 rounded-lg bg-white border border-[#E2E8F0] px-2 py-0.5 text-[11px] font-bold text-[#0F172A]">
                <span>Gender: {selectedGender === "male" ? "Boys" : "Girls"}</span>
                <button type="button" onClick={() => setSelectedGender("any")} className="hover:text-rose-600">
                  <X className="h-3 w-3" />
                </button>
              </span>
            )}

            {maxBudget < 40000 && (
              <span className="inline-flex items-center gap-1 rounded-lg bg-white border border-[#E2E8F0] px-2 py-0.5 text-[11px] font-bold text-[#0F172A]">
                <span>&le; {formatINR(maxBudget)}</span>
                <button type="button" onClick={() => setMaxBudget(40000)} className="hover:text-rose-600">
                  <X className="h-3 w-3" />
                </button>
              </span>
            )}

            {dealbreakers.foodIncluded && (
              <span className="inline-flex items-center gap-1 rounded-lg bg-white border border-[#E2E8F0] px-2 py-0.5 text-[11px] font-bold text-[#059669]">
                <span>Meals Included</span>
                <button
                  type="button"
                  onClick={() => setDealbreakers((prev) => ({ ...prev, foodIncluded: false }))}
                >
                  <X className="h-3 w-3" />
                </button>
              </span>
            )}

            {dealbreakers.noCurfew && (
              <span className="inline-flex items-center gap-1 rounded-lg bg-white border border-[#E2E8F0] px-2 py-0.5 text-[11px] font-bold text-[#EA580C]">
                <span>No Curfew</span>
                <button
                  type="button"
                  onClick={() => setDealbreakers((prev) => ({ ...prev, noCurfew: false }))}
                >
                  <X className="h-3 w-3" />
                </button>
              </span>
            )}
          </div>

          <button
            type="button"
            onClick={handleReset}
            className="text-xs font-bold text-[#EA580C] hover:underline flex items-center gap-1 cursor-pointer"
          >
            <RotateCcw className="h-3 w-3" />
            <span>Clear All</span>
          </button>
        </div>

        {/* 2. LAYOUTS: STANDARD GRID VIEW vs SPLIT MAP VIEW */}
        {viewMode === "grid" ? (
          /* ============================================================ */
          /* STANDARD GRID VIEW: Sidebar (280px) + 2/3 Column Grid         */
          /* ============================================================ */
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Desktop Filter Sidebar */}
            <aside className="hidden lg:block lg:col-span-4 sticky top-48">
              <PropertyFilters
                stayFormats={stayFormats}
                onStayFormatsChange={setStayFormats}
                selectedGender={selectedGender}
                onGenderChange={setSelectedGender}
                tenantType={tenantType}
                onTenantTypeChange={setTenantType}
                minBudget={minBudget}
                maxBudget={maxBudget}
                onBudgetChange={(min, max) => {
                  setMinBudget(min);
                  setMaxBudget(max);
                }}
                occupancies={occupancies}
                onOccupanciesChange={setOccupancies}
                dealbreakers={dealbreakers}
                onDealbreakersChange={setDealbreakers}
                onReset={handleReset}
              />
            </aside>

            {/* Mobile Filter Drawer */}
            {mobileFilterOpen && (
              <div className="lg:hidden col-span-1 mb-4">
                <PropertyFilters
                  stayFormats={stayFormats}
                  onStayFormatsChange={setStayFormats}
                  selectedGender={selectedGender}
                  onGenderChange={setSelectedGender}
                  tenantType={tenantType}
                  onTenantTypeChange={setTenantType}
                  minBudget={minBudget}
                  maxBudget={maxBudget}
                  onBudgetChange={(min, max) => {
                    setMinBudget(min);
                    setMaxBudget(max);
                  }}
                  occupancies={occupancies}
                  onOccupanciesChange={setOccupancies}
                  dealbreakers={dealbreakers}
                  onDealbreakersChange={setDealbreakers}
                  onReset={handleReset}
                />
              </div>
            )}

            {/* Property Cards Grid */}
            <main className="lg:col-span-8">
              {filteredProperties.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  {filteredProperties.map((property) => (
                    <div id={`property-card-${property.id}`} key={property.id}>
                      <PropertyCard
                        property={property}
                        showTrueCost={showTrueCost}
                        isComparing={compareProperties.some((p) => p.id === property.id)}
                        onCompareToggle={handleCompareToggle}
                        onOpenContact={(p) => setConnectModalProperty(p)}
                      />
                    </div>
                  ))}
                </div>
              ) : (
                /* SMART EMPTY STATE */
                <div className="rounded-3xl border border-dashed border-[#E2E8F0] bg-white p-8 sm:p-12 text-center space-y-6">
                  <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-orange-50 text-[#EA580C]">
                    <Search className="h-7 w-7" />
                  </div>
                  <div className="max-w-md mx-auto space-y-2">
                    <h3 className="text-lg font-extrabold text-[#0F172A] tracking-[-0.02em]">
                      No exact matches found for your filter criteria
                    </h3>
                    <p className="text-xs text-[#64748B] leading-relaxed">
                      We couldn&apos;t find verified stays matching every dealbreaker in this price bracket. Try relaxing one of the filters below:
                    </p>
                  </div>

                  {/* One-click buttons to relax strictest active filter */}
                  <div className="flex flex-wrap items-center justify-center gap-2">
                    {maxBudget < 35000 && (
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => setMaxBudget(40000)}
                        className="text-xs font-bold border-[#E2E8F0]"
                      >
                        Remove Budget Cap (&le; {formatINR(maxBudget)})
                      </Button>
                    )}
                    {dealbreakers.noCurfew && (
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => setDealbreakers((prev) => ({ ...prev, noCurfew: false }))}
                        className="text-xs font-bold border-[#E2E8F0]"
                      >
                        Allow Standard Curfew (11 PM)
                      </Button>
                    )}
                    {selectedCity !== "all" && (
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => setSelectedCity("all")}
                        className="text-xs font-bold border-[#E2E8F0]"
                      >
                        Search All Cities
                      </Button>
                    )}
                    <Button
                      size="sm"
                      onClick={handleReset}
                      className="text-xs font-bold bg-[#0F172A] text-white"
                    >
                      Reset All Filters
                    </Button>
                  </div>

                  {/* Fallback Suggested Stays */}
                  <div className="pt-8 border-t border-[#E2E8F0] text-left">
                    <h4 className="text-xs font-extrabold uppercase tracking-wider text-[#0F172A] mb-4">
                      Nearby &amp; Top-Rated Stays You Might Like:
                    </h4>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {DEMO_PROPERTIES.slice(0, 2).map((property) => (
                        <PropertyCard
                          key={property.id}
                          property={property}
                          showTrueCost={showTrueCost}
                          onOpenContact={(p) => setConnectModalProperty(p)}
                        />
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </main>
          </div>
        ) : (
          /* ============================================================ */
          /* SPLIT MAP VIEW: 55% Card List Left + 45% Sticky Map Right    */
          /* ============================================================ */
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Left 55% Column: Scrollable Property Cards List */}
            <div className={`lg:col-span-7 space-y-4 ${mobileMapView ? "hidden lg:block" : "block"}`}>
              <div className="flex items-center justify-between text-xs text-[#64748B] pb-2">
                <span>Hover a card to spotlight on map &bull; Click marker for summary</span>
              </div>

              {filteredProperties.length > 0 ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {filteredProperties.map((property) => (
                    <div id={`property-card-${property.id}`} key={property.id}>
                      <PropertyCard
                        property={property}
                        showTrueCost={showTrueCost}
                        isComparing={compareProperties.some((p) => p.id === property.id)}
                        onCompareToggle={handleCompareToggle}
                        onOpenContact={(p) => setConnectModalProperty(p)}
                        onHover={(id) => setHoveredPropertyId(id)}
                        isHoveredOnMap={hoveredPropertyId === property.id}
                      />
                    </div>
                  ))}
                </div>
              ) : (
                <div className="rounded-2xl border border-dashed border-[#E2E8F0] bg-white p-8 text-center space-y-3">
                  <p className="text-xs font-bold text-[#0F172A]">No stays in this map view</p>
                  <Button size="sm" onClick={handleReset} className="text-xs">
                    Reset Filters
                  </Button>
                </div>
              )}
            </div>

            {/* Right 45% Column: Sticky Interactive Map */}
            <div className={`lg:col-span-5 lg:sticky lg:top-48 self-start ${!mobileMapView ? "hidden lg:block" : "block"}`}>
              <PropertyMapView
                properties={filteredProperties}
                selectedPropertyId={selectedPropertyId}
                hoveredPropertyId={hoveredPropertyId}
                onSelectProperty={handleSelectFromMap}
                showTrueCost={showTrueCost}
              />
            </div>

            {/* Mobile Floating View Toggle Pill */}
            <div className="lg:hidden fixed bottom-6 left-1/2 -translate-x-1/2 z-40">
              <button
                type="button"
                onClick={() => setMobileMapView(!mobileMapView)}
                className="bg-[#0F172A] text-white px-4 py-2.5 rounded-full font-bold text-xs shadow-xl flex items-center gap-2 border border-slate-700 cursor-pointer"
              >
                {mobileMapView ? (
                  <>
                    <LayoutGrid className="h-4 w-4 text-[#EA580C]" />
                    <span>Show List View</span>
                  </>
                ) : (
                  <>
                    <Map className="h-4 w-4 text-[#EA580C]" />
                    <span>Show Map View</span>
                  </>
                )}
              </button>
            </div>
          </div>
        )}
      </div>

      {/* 3. STICKY BOTTOM COMPARE TRAY */}
      <CompareTray
        selectedProperties={compareProperties}
        onRemove={(id) => setCompareProperties((prev) => prev.filter((p) => p.id !== id))}
        onClear={() => setCompareProperties([])}
      />

      {/* 4. DIRECT OWNER CONNECT & VISIT BOOKING MODAL */}
      {connectModalProperty && (
        <OwnerConnectModal
          isOpen={!!connectModalProperty}
          onClose={() => setConnectModalProperty(null)}
          propertyName={connectModalProperty.name}
          propertyLocality={connectModalProperty.locality}
          propertyCity={connectModalProperty.city}
        />
      )}
    </div>
  );
}

export default function PropertiesSearchPage() {
  return (
    <Suspense
      fallback={
        <div className="container-app py-16 text-center text-xs text-[#64748B]">
          Loading verified stays...
        </div>
      }
    >
      <PropertiesSearchContent />
    </Suspense>
  );
}
