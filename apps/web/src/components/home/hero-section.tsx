"use client";

import * as React from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import {
  Search,
  MapPin,
  ArrowRight,
  ShieldCheck,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { HeroMotionVisual } from "@/components/home/hero-motion-visual";
import { IndiaStateDistrictPicker } from "@/components/location/india-state-district-picker";

const RESIDENT_AVATARS = [
  {
    name: "Siddharth Deshmukh",
    url: "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=120&q=80",
  },
  {
    name: "Sneha Bansal",
    url: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=120&q=80",
  },
  {
    name: "Rishabh Tiwari",
    url: "https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?auto=format&fit=crop&w=120&q=80",
  },
];

const HERO_CITY_PILLS = [
  { id: "all", label: "All NCR & India" },
  { id: "delhi", label: "Delhi" },
  { id: "noida", label: "Noida" },
  { id: "bhopal", label: "Bhopal" },
  { id: "bangalore", label: "Bangalore" },
  { id: "mumbai", label: "Mumbai" },
  { id: "pune", label: "Pune" },
];

export function HeroSection() {
  const router = useRouter();
  const [selectedCity, setSelectedCity] = React.useState("all");
  const [searchQuery, setSearchQuery] = React.useState("");
  const [isInputFocused, setIsInputFocused] = React.useState(false);
  const [locationSuggestions, setLocationSuggestions] = React.useState<any[]>([]);
  const [showSuggestions, setShowSuggestions] = React.useState(false);
  const [isDetectingLocation, setIsDetectingLocation] = React.useState(false);
  const [isIndiaPickerOpen, setIsIndiaPickerOpen] = React.useState(false);

  const imgRef = React.useRef<HTMLImageElement>(null);
  const house3dRef = React.useRef<HTMLImageElement>(null);

  // Direct JS ref scroll parallax updated inside requestAnimationFrame
  React.useEffect(() => {
    const imgEl = imgRef.current;
    const houseEl = house3dRef.current;
    if (!imgEl || typeof window === "undefined") return;

    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (motionQuery.matches) {
      imgEl.style.transform = "translate3d(0, 0px, 0) scale(1.08)";
      if (houseEl) {
        houseEl.style.transform = "perspective(1200px) translate3d(0, 0px, 0) scale(1)";
      }
      return;
    }

    let rafId: number | null = null;
    const applyTransform = () => {
      rafId = null;
      const y = window.scrollY;
      const progress = Math.min(y / 650, 1);
      if (imgRef.current) {
        imgRef.current.style.transform = `perspective(1200px) translate3d(0, ${y * 0.28}px, 0) scale(${1.06 + progress * 0.08})`;
      }
      if (house3dRef.current) {
        const tiltY = -8 + progress * 16;
        const tiltX = progress * 10;
        const moveX = -progress * 45;
        const moveY = y * 0.42;
        const zoom3d = 1 + progress * 0.14;
        house3dRef.current.style.transform = `perspective(1200px) translate3d(${moveX}px, ${moveY}px, ${progress * 50}px) rotateX(${tiltX}deg) rotateY(${tiltY}deg) scale(${zoom3d})`;
      }
    };

    const handleScroll = () => {
      if (rafId === null) {
        rafId = window.requestAnimationFrame(applyTransform);
      }
    };

    applyTransform();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", handleScroll);
      if (rafId !== null) window.cancelAnimationFrame(rafId);
    };
  }, []);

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
            if (cityLower.includes("noida") || cityLower.includes("gautam buddha nagar")) setSelectedCity("noida");
            else if (cityLower.includes("delhi")) setSelectedCity("delhi");
            else if (cityLower.includes("bhopal")) setSelectedCity("bhopal");
            else if (cityLower.includes("bengaluru") || cityLower.includes("bangalore")) setSelectedCity("bangalore");
            else if (cityLower.includes("mumbai")) setSelectedCity("mumbai");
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
        alert("Unable to retrieve your location. Please enter your area manually.");
      }
    );
  };

  // Fetch realistic localities/sectors when search query or selectedCity changes
  React.useEffect(() => {
    const query = searchQuery.trim();
    if (!query && selectedCity === "all") {
      setLocationSuggestions([]);
      return;
    }
    const timer = setTimeout(async () => {
      try {
        const params = new URLSearchParams();
        if (query) params.set("q", query);
        if (selectedCity && selectedCity !== "all") params.set("city", selectedCity);
        const res = await fetch(`/api/location/search?${params.toString()}`);
        const data = await res.json();
        if (data.success && data.results) {
          setLocationSuggestions(data.results);
        }
      } catch {}
    }, 150);
    return () => clearTimeout(timer);
  }, [searchQuery, selectedCity]);

  const handleCityPillClick = (cityId: string) => {
    setSelectedCity(cityId);
    setSearchQuery("");
    if (cityId !== "all") {
      setShowSuggestions(true);
    } else {
      setShowSuggestions(false);
    }
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (selectedCity && selectedCity !== "all") params.set("city", selectedCity);
    if (searchQuery.trim()) params.set("q", searchQuery.trim());
    router.push(`/properties${params.toString() ? `?${params.toString()}` : ""}`);
  };

  return (
    <section className="relative overflow-hidden min-h-[90vh] flex items-center pt-10 pb-14 md:pt-14 md:pb-20 border-b border-[#E5E7EB]">
      {/* ── Dedicated Background Layer (z-0) with Direct <img> & Scroll Parallax ── */}
      <div
        className="absolute inset-0 z-0 pointer-events-none select-none overflow-hidden"
        aria-hidden="true"
      >
        <img
          ref={imgRef}
          src="https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=2000&q=85"
          alt="Modern residential architecture with sunlit greenery"
          className="absolute left-0 -top-[10%] w-full h-[125%] object-cover object-center will-change-transform opacity-70"
          style={{ transform: "perspective(1200px) translate3d(0, 0px, 0) scale(1.06)" }}
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#faf9f5]/95 via-[#faf9f5]/82 sm:via-[#faf9f5]/72 to-[#faf9f5]/45 sm:to-[#faf9f5]/25" />
        {/* 3D Isometric Architectural Residence (Scroll-Reactive 3D Parallax Depth) */}
        <img
          ref={house3dRef}
          src="/images/stayconnect-3d-house.jpg"
          alt="3D architectural student apartment residence"
          className="hidden sm:block absolute right-[2%] md:right-[18%] lg:right-[27%] bottom-2 w-[300px] md:w-[400px] lg:w-[470px] max-w-none object-contain mix-blend-multiply opacity-95 will-change-transform drop-shadow-2xl"
          style={{ transform: "perspective(1200px) translate3d(0px, 0px, 0px) rotateY(-8deg) scale(1)" }}
        />
      </div>

      {/* ── Foreground Content Layer (z-10) ── */}
      <div className="container-app relative z-10 w-full">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          {/* Left Column */}
          <div className="lg:col-span-7 space-y-5">
            <div className="inline-flex items-center rounded-full bg-[#E7F0E8]/95 backdrop-blur-xs border border-[#C8DEC9] px-3.5 py-1 text-xs font-bold text-[#113829] shadow-2xs">
              Zero Brokerage • Verified Student Stays Across Delhi NCR &amp; India
            </div>

            <div className="space-y-3">
              <h1 className="text-4xl sm:text-5xl md:text-[54px] font-black text-[#113829] tracking-tight leading-[1.08]">
                Find a place that feels like home.
              </h1>
              <p className="text-base sm:text-lg text-[#202520]/85 max-w-xl leading-relaxed font-medium">
                Verified PGs, hostels, and shared flats near Delhi University, Amity Noida, and major campuses — with upfront food and electricity costs.
              </p>
            </div>

            {/* Quick-Select City Pills */}
            <div className="flex flex-wrap items-center gap-1.5 pt-1">
              {HERO_CITY_PILLS.map((cityPill) => {
                const isActive = selectedCity === cityPill.id;
                return (
                  <button
                    key={cityPill.id}
                    type="button"
                    onClick={() => handleCityPillClick(cityPill.id)}
                    className={`inline-flex items-center px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                      isActive
                        ? "bg-[#113829] text-white shadow-xs"
                        : "bg-white/95 backdrop-blur-xs text-[#202520] border border-[#E5E7EB] hover:border-[#113829]/40"
                    }`}
                  >
                    <span>{cityPill.label}</span>
                  </button>
                );
              })}
            </div>

            {/* Frosted-Glass Search Bar */}
            <form
              onSubmit={handleSearchSubmit}
              className={`rounded-2xl border transition-all duration-200 backdrop-blur-md bg-white/95 p-2 flex flex-col sm:flex-row items-stretch sm:items-center gap-2 max-w-2xl ${
                isInputFocused
                  ? "border-[#113829] ring-3 ring-[#113829]/15 shadow-lg"
                  : "border-[#E5E7EB] shadow-md"
              }`}
            >
              <div className="flex items-center gap-2 px-3 py-2 rounded-xl bg-[#FAF9F5] border border-[#E5E7EB] sm:w-40 shrink-0">
                <MapPin className="h-4 w-4 text-[#113829] shrink-0" />
                <select
                  value={selectedCity}
                  onChange={(e) => handleCityPillClick(e.target.value)}
                  aria-label="Select city"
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

              <div className="flex-1 relative">
                <div className="flex items-center gap-2 px-3 py-2 rounded-xl bg-[#FAF9F5] border border-[#E5E7EB]">
                  <input
                    type="text"
                    placeholder={
                      selectedCity === "noida"
                        ? "Sector 126, Sector 62, Amity Gate 2..."
                        : selectedCity === "delhi"
                        ? "Kamla Nagar, Laxmi Nagar, Green Park..."
                        : "Locality, sector, campus, or metro..."
                    }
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
                    className="inline-flex items-center gap-1 text-[11px] font-bold text-[#113829] bg-[#E7F0E8] hover:bg-[#D8EADB] px-2 py-1 rounded-lg shrink-0 cursor-pointer transition-colors"
                  >
                    <MapPin className="h-3 w-3" />
                    <span>{isDetectingLocation ? "Locating..." : "Near Me"}</span>
                  </button>
                </div>

                {showSuggestions && locationSuggestions.length > 0 && (
                  <div className="absolute top-full left-0 right-0 mt-1.5 bg-white rounded-xl border border-[#E5E7EB] shadow-xl z-50 divide-y divide-[#E5E7EB]/60 max-h-56 overflow-y-auto">
                    {locationSuggestions.map((loc, idx) => (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => {
                          const targetCity = (loc.city || selectedCity || "").toLowerCase();
                          const nextParams = new URLSearchParams();
                          if (targetCity && targetCity !== "all") {
                            const normalizedCity = ["delhi", "noida", "bhopal", "bangalore", "mumbai", "pune", "hyderabad", "chennai"].includes(targetCity)
                              ? targetCity
                              : targetCity === "bengaluru"
                              ? "bangalore"
                              : selectedCity;
                            if (normalizedCity && normalizedCity !== "all") {
                              setSelectedCity(normalizedCity);
                              nextParams.set("city", normalizedCity);
                            }
                          }
                          const qVal = loc.type === "city" ? "" : loc.name.split("(")[0].trim();
                          setSearchQuery(qVal);
                          if (qVal) nextParams.set("q", qVal);
                          setShowSuggestions(false);
                          router.push(`/properties${nextParams.toString() ? `?${nextParams.toString()}` : ""}`);
                        }}
                        className="w-full text-left px-3 py-2.5 hover:bg-[#FAF9F5] flex items-center justify-between gap-2 text-xs cursor-pointer"
                      >
                        <div className="flex items-center gap-2 truncate">
                          <MapPin className="h-3.5 w-3.5 text-[#113829] shrink-0" />
                          <div className="truncate">
                            <span className="font-bold text-[#202520] block truncate">{loc.name}</span>
                            <span className="text-[10px] text-[#6B7280]">{loc.subtitle || `${loc.city}, ${loc.state}`}</span>
                          </div>
                        </div>
                        {loc.city && (
                          <span className="text-[10px] font-bold text-[#164E3B] bg-[#E7F0E8] px-2 py-0.5 rounded shrink-0">
                            {loc.city}
                          </span>
                        )}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              <Button
                type="submit"
                className="bg-[#113829] hover:bg-[#0D2C20] text-white font-bold text-xs h-10 px-5 rounded-xl shrink-0 cursor-pointer"
              >
                <Search className="mr-1.5 h-3.5 w-3.5" />
                <span>Search</span>
              </Button>
            </form>

            {/* Bottom Links + Grounded Verification Copy */}
            <div className="flex flex-wrap items-center justify-between gap-3 pt-1 max-w-2xl">
              <div className="flex items-center gap-2.5 text-xs text-[#202520]/85 font-medium">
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
                <span className="inline-flex items-center gap-1.5 font-semibold text-[#113829]">
                  <ShieldCheck className="h-3.5 w-3.5 text-[#164E3B]" />
                  <span>Verified across 6 student hubs • Direct owner listings</span>
                </span>
              </div>

              <div className="flex items-center gap-4 text-xs font-bold">
                <button
                  type="button"
                  onClick={() => setIsIndiaPickerOpen(true)}
                  className="inline-flex items-center gap-1 text-[#113829] hover:underline cursor-pointer"
                >
                  <MapPin className="h-3.5 w-3.5" />
                  <span>Browse student cities</span>
                </button>
                <Link
                  href="/roommates"
                  className="text-[#202520] hover:text-[#113829] inline-flex items-center gap-1"
                >
                  <span>Explore Roommates</span>
                  <ArrowRight className="h-3 w-3" />
                </Link>
              </div>
            </div>
          </div>

          {/* Right Column: Live Roommate & PG Match Card */}
          <div className="lg:col-span-5 lg:max-w-[390px] lg:ml-auto w-full">
            <HeroMotionVisual />
          </div>
        </div>
      </div>

      <IndiaStateDistrictPicker
        isOpen={isIndiaPickerOpen}
        onClose={() => setIsIndiaPickerOpen(false)}
        onSelectDistrict={(_state, district) => {
          setIsIndiaPickerOpen(false);
          const lower = district.toLowerCase();
          if (lower === "noida" || lower === "gautam buddha nagar") {
            router.push(`/properties?city=noida`);
          } else if (lower.includes("delhi")) {
            router.push(`/properties?city=delhi`);
          } else {
            router.push(`/properties?q=${encodeURIComponent(district)}`);
          }
        }}
      />
    </section>
  );
}
