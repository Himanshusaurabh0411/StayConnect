"use client";

import * as React from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { Search, MapPin, ArrowRight, Star } from "lucide-react";
import { Button } from "@/components/ui/button";
import { HeroMotionVisual } from "@/components/home/hero-motion-visual";
import { IndiaStateDistrictPicker } from "@/components/location/india-state-district-picker";

const RESIDENT_AVATARS = [
  {
    name: "Aarav Sharma",
    url: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=120&q=80",
  },
  {
    name: "Pooja Hegde",
    url: "https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=120&q=80",
  },
  {
    name: "Rohan Varma",
    url: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=120&q=80",
  },
];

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

  const handleDetectLocation = () => {
    if (typeof window === "undefined" || !navigator.geolocation) {
      alert("Location detection is not supported by your browser.");
      return;
    }
    setIsDetectingLocation(true);
    navigator.geolocation.getCurrentPosition(
      async (position) => {
        try {
          const { latitude, longitude } = position.coords;
          const res = await fetch(`/api/location/reverse?lat=${latitude}&lon=${longitude}`);
          const data = await res.json();
          if (data.success && data.location) {
            const loc = data.location;
            const cityLower = (loc.city || "").toLowerCase();
            if (cityLower.includes("bhopal")) setSelectedCity("bhopal");
            else if (cityLower.includes("bengaluru") || cityLower.includes("bangalore")) setSelectedCity("bangalore");
            else if (cityLower.includes("mumbai")) setSelectedCity("mumbai");
            else if (cityLower.includes("delhi") || cityLower.includes("noida") || cityLower.includes("gurgaon")) setSelectedCity("delhi");
            else if (cityLower.includes("pune")) setSelectedCity("pune");
            else if (cityLower.includes("hyderabad")) setSelectedCity("hyderabad");
            else setSelectedCity("all");

            setSearchQuery(loc.suburb || loc.city || "");
          }
        } catch {
          // ignore
        } finally {
          setIsDetectingLocation(false);
        }
      },
      () => {
        setIsDetectingLocation(false);
        alert("Unable to retrieve your location. Please type your area name.");
      }
    );
  };

  React.useEffect(() => {
    const query = searchQuery.trim();
    if (!query) {
      setLocationSuggestions([]);
      return;
    }
    const timer = setTimeout(async () => {
      try {
        const res = await fetch(`/api/location/search?q=${encodeURIComponent(query)}`);
        const data = await res.json();
        if (data.success && data.results) {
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
    <section className="bg-[#FAF9F6] pt-10 pb-12 md:pt-14 md:pb-16 border-b border-[#E5E7EB]">
      <div className="container-app">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          {/* Left Column: Clean copy + focused search */}
          <div className="lg:col-span-7 space-y-5">
            <p className="text-xs font-bold text-[#164E3B] tracking-wide uppercase">
              Zero brokerage • Direct from verified owners
            </p>

            <div className="space-y-3">
              <h1 className="text-3xl sm:text-5xl font-black text-[#202520] tracking-tight leading-[1.1]">
                Verified PGs, hostels, and flats without the broker fee.
              </h1>
              <p className="text-base text-[#6B7280] max-w-xl leading-relaxed">
                See the real monthly rent — including meals, electricity, and deposit — before you even book a visit.
              </p>
            </div>

            {/* Stay Type Quiet Text Tabs */}
            <div className="flex flex-wrap items-center gap-1.5 pt-1">
              {[
                { id: "all", label: "All Stays" },
                { id: "pg", label: "Student PG" },
                { id: "hostel", label: "Hostels" },
                { id: "flat", label: "Shared Flats" },
              ].map((tab) => {
                const isActive = stayType === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setStayType(tab.id)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                      isActive
                        ? "bg-[#164E3B] text-white"
                        : "bg-white text-[#6B7280] border border-[#E5E7EB] hover:text-[#202520]"
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>

            {/* Clean Search Bar */}
            <form
              onSubmit={handleSearchSubmit}
              className={`rounded-2xl border transition-all duration-200 bg-white p-2 flex flex-col sm:flex-row items-stretch sm:items-center gap-2 max-w-2xl ${
                isInputFocused
                  ? "border-[#164E3B] ring-3 ring-[#164E3B]/10 shadow-md"
                  : "border-[#E5E7EB] shadow-sm"
              }`}
            >
              <div className="flex items-center gap-2 px-3 py-2 rounded-xl bg-[#FAF9F6] border border-[#E5E7EB] sm:w-36 shrink-0">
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

              <div className="flex-1 relative">
                <div className="flex items-center gap-2 px-3 py-2 rounded-xl bg-[#FAF9F6] border border-[#E5E7EB]">
                  <input
                    type="text"
                    placeholder="Locality, college, or landmark..."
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
                    className="w-full bg-transparent text-xs font-semibold text-[#202520] focus:outline-none placeholder:text-[#6B7280] placeholder:font-normal"
                  />
                  <button
                    type="button"
                    onClick={handleDetectLocation}
                    disabled={isDetectingLocation}
                    className="text-[11px] font-bold text-[#164E3B] hover:underline shrink-0 cursor-pointer"
                  >
                    {isDetectingLocation ? "Locating..." : "Near me"}
                  </button>
                </div>

                {showSuggestions && locationSuggestions.length > 0 && (
                  <div className="absolute top-full left-0 right-0 mt-1.5 bg-white rounded-xl border border-[#E5E7EB] shadow-xl z-50 divide-y divide-[#E5E7EB]/60 max-h-52 overflow-y-auto">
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
                        className="w-full text-left px-3 py-2.5 hover:bg-[#FAF9F6] flex items-center justify-between gap-2 text-xs cursor-pointer"
                      >
                        <div className="truncate">
                          <span className="font-bold text-[#202520] block truncate">{loc.name}</span>
                          <span className="text-[10px] text-[#6B7280]">{loc.subtitle || `${loc.city}, ${loc.state}`}</span>
                        </div>
                      </button>
                    ))}
                  </div>
                )}
              </div>

              <Button
                type="submit"
                className="bg-[#164E3B] hover:bg-[#103C2E] text-white font-bold text-xs h-10 px-5 rounded-xl shrink-0 cursor-pointer"
              >
                <Search className="mr-1.5 h-3.5 w-3.5" />
                <span>Search</span>
              </Button>
            </form>

            {/* Discreet links + concise social proof */}
            <div className="flex flex-wrap items-center justify-between gap-3 pt-1 max-w-2xl">
              <div className="flex items-center gap-2.5 text-xs text-[#6B7280]">
                <div className="flex items-center -space-x-1.5">
                  {RESIDENT_AVATARS.map((avatar, idx) => (
                    <div
                      key={idx}
                      className="relative h-6 w-6 rounded-full ring-2 ring-white overflow-hidden shrink-0"
                    >
                      <Image
                        src={avatar.url}
                        alt={avatar.name}
                        width={24}
                        height={24}
                        className="h-full w-full object-cover"
                      />
                    </div>
                  ))}
                </div>
                <span className="inline-flex items-center gap-1 font-bold text-[#202520]">
                  <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                  4.8
                </span>
                <span>from 1,200+ students</span>
              </div>

              <div className="flex items-center gap-4 text-xs font-bold">
                <button
                  type="button"
                  onClick={() => setIsIndiaPickerOpen(true)}
                  className="text-[#164E3B] hover:underline cursor-pointer"
                >
                  Browse all 36 states
                </button>
                <Link
                  href="/roommates"
                  className="text-[#202520] hover:text-[#164E3B] inline-flex items-center gap-1"
                >
                  <span>Find a roommate</span>
                  <ArrowRight className="h-3 w-3" />
                </Link>
              </div>
            </div>
          </div>

          {/* Right Column: Grounded Real-Stay Card */}
          <div className="lg:col-span-5">
            <HeroMotionVisual />
          </div>
        </div>
      </div>

      <IndiaStateDistrictPicker
        isOpen={isIndiaPickerOpen}
        onClose={() => setIsIndiaPickerOpen(false)}
        onSelectDistrict={(_state, district) => {
          setIsIndiaPickerOpen(false);
          router.push(`/properties?q=${encodeURIComponent(district)}`);
        }}
      />
    </section>
  );
}
