"use client";

import * as React from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import {
  Search,
  MapPin,
  Building,
  Users,
  ShieldCheck,
  ArrowRight,
  Home,
  CheckCircle2,
  Calendar,
  IndianRupee,
  Sparkles,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { ClayHouse3D, ClayBackpack3D, ClayKeys3D } from "@/components/ui/clay-icons-3d";
import { HeroMotionVisual } from "@/components/home/hero-motion-visual";
import { IndiaStateDistrictPicker } from "@/components/location/india-state-district-picker";

export function HeroSection() {
  const router = useRouter();
  const [selectedCity, setSelectedCity] = React.useState("bhopal");
  const [searchQuery, setSearchQuery] = React.useState("");
  const [stayType, setStayType] = React.useState("all");
  const [isInputFocused, setIsInputFocused] = React.useState(false);
  const [locationSuggestions, setLocationSuggestions] = React.useState<any[]>([]);
  const [showSuggestions, setShowSuggestions] = React.useState(false);
  const [isDetectingLocation, setIsDetectingLocation] = React.useState(false);
  const [isIndiaPickerOpen, setIsIndiaPickerOpen] = React.useState(false);

  // Free GPS Reverse Geocoding via OpenStreetMap API
  const handleDetectLocation = () => {
    if (typeof window === "undefined" || !navigator.geolocation) {
      alert("Location detection is not supported by your browser.");
      return;
    }
    setIsDetectingLocation(true);
    navigator.geolocation.getCurrentPosition(
      async (position) => {
        try {
          const lat = position.coords.latitude;
          const lng = position.coords.longitude;
          const res = await fetch(`/api/location/reverse?lat=${lat}&lng=${lng}`);
          const data = await res.json();
          if (data.city) {
            const c = data.city.toLowerCase();
            if (["bhopal", "bangalore", "mumbai", "delhi", "pune", "hyderabad", "chennai"].includes(c)) {
              setSelectedCity(c);
            }
            if (data.locality) {
              setSearchQuery(data.locality);
            }
          }
        } catch {}
        setIsDetectingLocation(false);
      },
      () => {
        setIsDetectingLocation(false);
      },
      { timeout: 8000 }
    );
  };

  // Live free autocomplete via OpenStreetMap & local cache proxy
  React.useEffect(() => {
    if (searchQuery.trim().length < 2) {
      setLocationSuggestions([]);
      return;
    }
    const timer = setTimeout(async () => {
      try {
        const res = await fetch(`/api/location/search?q=${encodeURIComponent(searchQuery.trim())}`);
        const data = await res.json();
        if (data.results) {
          setLocationSuggestions(data.results);
        }
      } catch {}
    }, 200);
    return () => clearTimeout(timer);
  }, [searchQuery]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (selectedCity && selectedCity !== "all") params.set("city", selectedCity);
    if (searchQuery.trim()) params.set("q", searchQuery.trim());
    if (stayType !== "all") params.set("type", stayType);
    router.push(`/properties?${params.toString()}`);
  };

  return (
    <section className="relative bg-[#F7F6F1] pt-10 pb-16 md:pt-16 md:pb-20 border-b border-[#E5E7EB]">
      <div className="container-app">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          {/* Left Column: Headlines + CTAs + Search Bar */}
          <div className="lg:col-span-7 space-y-6">
            {/* Student Trust Badge & Live Student Activity */}
            <div className="flex flex-wrap items-center gap-2">
              <div className="inline-flex items-center gap-2 rounded-full bg-[#E7F0E8] border border-[#C8DEC9] px-3 py-1 text-xs font-extrabold text-[#164E3B] shadow-2xs">
                <ShieldCheck className="h-4 w-4 text-[#164E3B]" />
                <span>Student-First Housing Platform • 100% Zero Brokerage</span>
              </div>
              <div className="inline-flex items-center gap-2 rounded-full bg-white border border-[#E5E7EB] px-3 py-1 text-xs font-bold text-[#202520] shadow-2xs">
                <span className="relative flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500" />
                </span>
                <span className="text-[11px] text-[#6B7280]">
                  <strong className="text-[#202520] font-mono">1,420+</strong> students found stays this month
                </span>
              </div>
            </div>

            {/* Exact Required Headline & Subheadline */}
            <div className="space-y-3">
              <h1 className="text-4xl sm:text-5xl md:text-6xl font-black text-[#202520] tracking-tight leading-[1.12]">
                Find a place that <br className="hidden sm:inline" />
                <span className="text-[#164E3B] underline decoration-[#F4A261] decoration-wavy decoration-2">
                  feels like home.
                </span>
              </h1>
              <p className="text-base sm:text-lg text-[#6B7280] max-w-xl font-normal leading-relaxed">
                Discover verified PGs, hostels and affordable stays near your college or workplace.
              </p>
            </div>

            {/* Primary Action Buttons (CTAs with Spring Motion & Hover Lift) */}
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Button
                asChild
                className="bg-[#164E3B] hover:bg-[#103C2E] text-white font-bold text-sm h-11 px-6 rounded-xl shadow-md hover:-translate-y-0.5 active-press transition-all duration-200 ease-spring group"
              >
                <Link href="/properties">
                  <span>Find a Stay</span>
                  <ArrowRight className="ml-1.5 h-4 w-4 transition-transform duration-200 ease-spring group-hover:translate-x-1" />
                </Link>
              </Button>
              <Button
                asChild
                variant="outline"
                className="border-[#E5E7EB] bg-white text-[#202520] hover:bg-[#FAF9F6] font-bold text-sm h-11 px-6 rounded-xl shadow-xs hover:-translate-y-0.5 active-press transition-all duration-200 ease-spring group"
              >
                <Link href="/roommates">
                  <Users className="mr-1.5 h-4 w-4 text-[#164E3B] transition-transform duration-200 ease-spring group-hover:scale-110" />
                  <span>Explore Roommates</span>
                </Link>
              </Button>
            </div>

            {/* Stay Type Pill Glider (Tactile feedback & sliding active background) */}
            <div className="pt-2">
              <div className="inline-flex p-1 bg-[#E7F0E8] border border-[#C8DEC9] rounded-2xl relative shadow-2xs">
                {[
                  { id: "all", label: "All Stays", icon: "✨" },
                  { id: "pg", label: "Student PG", icon: "🏠" },
                  { id: "hostel", label: "Hostel", icon: "🛏️" },
                  { id: "flat", label: "Flatshare", icon: "🏢" },
                ].map((tab) => {
                  const isActive = stayType === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setStayType(tab.id)}
                      className={`relative z-10 px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all duration-200 flex items-center gap-1.5 active-press cursor-pointer ${
                        isActive
                          ? "bg-[#164E3B] text-white shadow-xs"
                          : "text-[#202520] hover:text-[#164E3B]"
                      }`}
                    >
                      <span className="text-xs">{tab.icon}</span>
                      <span>{tab.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Integrated Functional Search Command Bar with Smooth Focus Expansion */}
            <form
              onSubmit={handleSearchSubmit}
              className={`mt-4 rounded-2xl border transition-all duration-300 ease-spring bg-white p-2.5 flex flex-col sm:flex-row items-stretch sm:items-center gap-2 max-w-2xl ${
                isInputFocused
                  ? "border-[#164E3B] ring-4 ring-[#164E3B]/10 shadow-xl"
                  : "border-[#E5E7EB] shadow-[0_4px_24px_-4px_rgba(22,78,59,0.08)]"
              }`}
            >
              {/* City selector */}
              <div className="flex items-center gap-2 px-3 py-2 rounded-xl bg-[#F7F6F1] border border-[#E5E7EB] sm:w-40 shrink-0">
                <MapPin className="h-4 w-4 text-[#164E3B] shrink-0" />
                <select
                  value={selectedCity}
                  onChange={(e) => setSelectedCity(e.target.value)}
                  className="w-full bg-transparent text-xs font-bold text-[#202520] focus:outline-none cursor-pointer"
                >
                  <option value="all">All India</option>
                  <option value="bhopal">Bhopal</option>
                  <option value="bangalore">Bangalore</option>
                  <option value="mumbai">Mumbai</option>
                  <option value="delhi">Delhi NCR</option>
                  <option value="pune">Pune</option>
                  <option value="hyderabad">Hyderabad</option>
                  <option value="chennai">Chennai</option>
                </select>
              </div>

              {/* Locality / College input with free live suggestions & Focus Glow */}
              <div className="flex-1 relative">
                <div
                  className={`flex items-center gap-2 px-3 py-2 rounded-xl bg-[#F7F6F1] border transition-colors duration-200 ${
                    isInputFocused ? "border-[#164E3B] bg-white" : "border-[#E5E7EB]"
                  }`}
                >
                  <input
                    type="text"
                    placeholder="Locality, university, or landmark..."
                    value={searchQuery}
                    onFocus={() => {
                      setIsInputFocused(true);
                      setShowSuggestions(true);
                    }}
                    onBlur={() => {
                      setIsInputFocused(false);
                      setTimeout(() => setShowSuggestions(false), 200);
                    }}
                    onChange={(e) => {
                      setSearchQuery(e.target.value);
                      setShowSuggestions(true);
                    }}
                    className="w-full bg-transparent text-xs font-bold text-[#202520] focus:outline-none placeholder:text-[#6B7280] placeholder:font-normal"
                  />
                  <button
                    type="button"
                    onClick={handleDetectLocation}
                    disabled={isDetectingLocation}
                    title="Detect nearby locality via GPS"
                    className="inline-flex items-center gap-1 text-[10px] font-bold text-[#164E3B] bg-[#E7F0E8] hover:bg-[#D8EADB] border border-[#C8DEC9] px-2 py-1 rounded-md shrink-0 cursor-pointer active-press"
                  >
                    <MapPin className="h-3 w-3" />
                    <span>{isDetectingLocation ? "Detecting..." : "Near Me"}</span>
                  </button>
                </div>

                {/* Suggestions Dropdown */}
                {showSuggestions && locationSuggestions.length > 0 && (
                  <div className="absolute top-full left-0 right-0 mt-1.5 bg-white rounded-2xl border border-[#E5E7EB] shadow-2xl z-50 overflow-hidden divide-y divide-[#E5E7EB]/70 max-h-56 overflow-y-auto animate-in fade-in slide-in-from-top-2 duration-200">
                    {locationSuggestions.map((loc, idx) => (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => {
                          setSearchQuery(loc.name);
                          if (loc.city) {
                            const c = loc.city.toLowerCase();
                            if (["bhopal", "bangalore", "mumbai", "delhi", "pune", "hyderabad", "chennai"].includes(c)) {
                              setSelectedCity(c);
                            }
                          }
                          setShowSuggestions(false);
                        }}
                        className="w-full text-left p-3 hover:bg-[#F7F6F1] flex items-center justify-between gap-2 text-xs transition-colors cursor-pointer"
                      >
                        <div className="flex items-center gap-2.5 truncate">
                          <span className="text-sm shrink-0">
                            {loc.type === "college" ? "🎓" : loc.type === "transit" ? "🚇" : "📍"}
                          </span>
                          <div className="truncate">
                            <span className="font-bold text-[#202520] block truncate">{loc.name}</span>
                            <span className="text-[10px] text-[#6B7280]">{loc.subtitle || `${loc.city}, ${loc.state}`}</span>
                          </div>
                        </div>
                        {loc.popularFor && (
                          <span className="text-[9px] font-bold text-[#164E3B] bg-[#E7F0E8] px-2 py-0.5 rounded shrink-0 hidden sm:inline">
                            {loc.popularFor}
                          </span>
                        )}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* Search button with spring feedback */}
              <Button
                type="submit"
                className="bg-[#164E3B] hover:bg-[#103C2E] text-white font-bold text-xs h-10 px-5 rounded-xl shrink-0 active-press shadow-xs"
              >
                <Search className="mr-1.5 h-3.5 w-3.5" />
                <span>Search</span>
              </Button>
            </form>

            {/* All India State & District Quick Pill */}
            <div className="flex items-center gap-2 pt-0.5">
              <button
                type="button"
                onClick={() => setIsIndiaPickerOpen(true)}
                className="inline-flex items-center gap-2 text-xs font-bold text-[#164E3B] bg-[#E7F0E8] hover:bg-[#D8EADB] border border-[#C8DEC9] px-3.5 py-1.5 rounded-xl transition-all duration-200 active-press cursor-pointer shadow-2xs"
              >
                <span className="text-sm">🇮🇳</span>
                <span>Browse All 36 States &amp; 780+ Districts Directory</span>
                <span className="text-[10px] bg-[#164E3B] text-white px-1.5 py-0.5 rounded-full font-mono">NEW</span>
              </button>
            </div>

            {/* Meaningful Trust Indicators (Section 6) */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2 text-xs">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-[#164E3B] shrink-0" />
                <span className="font-bold text-[#202520]">Verified Stays</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-[#164E3B] shrink-0" />
                <span className="font-bold text-[#202520]">Direct Owners</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-[#164E3B] shrink-0" />
                <span className="font-bold text-[#202520]">Zero Brokerage</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-[#164E3B] shrink-0" />
                <span className="font-bold text-[#202520]">Student Friendly</span>
              </div>
            </div>
          </div>

          {/* Right Column: Layered Vector/3D Motion Visual with Floating Pins & Connection Lines */}
          <div className="lg:col-span-5 relative">
            <HeroMotionVisual />
          </div>
        </div>
      </div>

      {/* India 36 States & UTs District Directory Modal */}
      <IndiaStateDistrictPicker
        isOpen={isIndiaPickerOpen}
        onClose={() => setIsIndiaPickerOpen(false)}
        onSelectDistrict={(state, district) => {
          setIsIndiaPickerOpen(false);
          router.push(`/properties?q=${encodeURIComponent(district)}`);
        }}
      />
    </section>
  );
}
