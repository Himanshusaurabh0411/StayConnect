"use client";

import * as React from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import {
  MapPin,
  ArrowRight,
  ShieldCheck,
  Plus,
  Building2,
} from "lucide-react";
import { IndiaStateDistrictPicker } from "@/components/location/india-state-district-picker";

const HERO_CITY_PILLS = [
  { id: "all", label: "All NCR & India" },
  { id: "delhi", label: "Delhi" },
  { id: "noida", label: "Noida" },
  { id: "bhopal", label: "Bhopal" },
  { id: "bangalore", label: "Bangalore" },
  { id: "mumbai", label: "Mumbai" },
  { id: "pune", label: "Pune" },
];

const HOUSE_HOTSPOTS = [
  {
    id: "balcony",
    label: "Terrace & Balcony",
    detail: "Sunlit open pergola & ventilation",
    posClass: "top-[28%] left-[31%]",
  },
  {
    id: "living",
    label: "Living & Study Area",
    detail: "High-speed fiber & dedicated study desks",
    posClass: "top-[42%] left-[59%]",
  },
  {
    id: "entry",
    label: "Verified Entry & Mess",
    detail: "Biometric access • 3 daily meals",
    posClass: "top-[74%] left-[57%]",
  },
] as const;

export function HeroSection() {
  const router = useRouter();
  const [selectedCity, setSelectedCity] = React.useState("all");
  const [searchQuery, setSearchQuery] = React.useState("");
  const [isInputFocused, setIsInputFocused] = React.useState(false);
  const [locationSuggestions, setLocationSuggestions] = React.useState<any[]>([]);
  const [showSuggestions, setShowSuggestions] = React.useState(false);
  const [isDetectingLocation, setIsDetectingLocation] = React.useState(false);
  const [isIndiaPickerOpen, setIsIndiaPickerOpen] = React.useState(false);
  const [activeHotspotId, setActiveHotspotId] = React.useState<string>("living");

  const house3dRef = React.useRef<HTMLDivElement>(null);

  // Smooth GPU-accelerated 3D scroll motion on the single centerpiece house stage
  React.useEffect(() => {
    const houseEl = house3dRef.current;
    if (!houseEl || typeof window === "undefined") return;

    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (motionQuery.matches) {
      houseEl.style.transform = "perspective(1200px) translate3d(0, 0px, 0) scale(1)";
      return;
    }

    let rafId: number | null = null;
    const applyTransform = () => {
      rafId = null;
      if (!house3dRef.current) return;
      const y = window.scrollY;
      const progress = Math.min(y / 650, 1);
      const tiltY = -4 + progress * 10;
      const tiltX = progress * 9;
      const moveY = Math.min(y * 0.18, 95);
      const zoom3d = 1 + progress * 0.08;
      house3dRef.current.style.transform = `perspective(1200px) translate3d(0px, ${moveY}px, ${progress * 35}px) rotateX(${tiltX}deg) rotateY(${tiltY}deg) scale(${zoom3d})`;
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
    <section className="relative overflow-hidden bg-gradient-to-b from-[#FCFBF8] via-[#FAF7F0] to-[#F4EFE4] pt-8 pb-14 md:pt-12 md:pb-16 border-b border-[#E5E7EB]">
      <div className="container-app relative z-10">
        {/* ── 1. Centered Editorial Headline ── */}
        <div className="text-center max-w-3xl mx-auto space-y-3">
          <div className="inline-flex items-center gap-1.5 rounded-full bg-[#E7F0E8] border border-[#C8DEC9] px-3.5 py-1 text-xs font-bold text-[#113829] shadow-2xs">
            <ShieldCheck className="h-3.5 w-3.5 text-[#164E3B]" />
            <span>Zero Brokerage • Verified Student Stays Across Delhi NCR &amp; India</span>
          </div>

          <h1 className="text-4xl sm:text-5xl md:text-[56px] font-black text-[#113829] tracking-tight leading-[1.05]">
            Live in a Stay That Feels Like Home
          </h1>

          <p className="text-sm sm:text-base text-[#475569] max-w-xl mx-auto font-medium leading-relaxed">
            Verified PGs, hostels, and shared flats near Delhi University, Amity Noida, and major campuses — with transparent True Cost pricing.
          </p>
        </div>

        {/* ── 2. Centered Single 3D Architectural House Showcase + Interactive Hotspots ── */}
        <div className="relative max-w-4xl mx-auto mt-2 sm:mt-4 pt-2 pb-4 flex flex-col items-center">
          {/* Giant Faint Architectural Typography Watermark Behind House */}
          <div
            aria-hidden="true"
            className="pointer-events-none select-none absolute top-[18%] sm:top-[20%] inset-x-0 flex justify-center overflow-hidden z-0"
          >
            <span className="text-[14vw] sm:text-[116px] md:text-[142px] font-black tracking-[-0.04em] uppercase text-[#113829]/[0.05] leading-none whitespace-nowrap">
              STAYCONNECT
            </span>
          </div>

          {/* Scroll-Reactive 3D House Stage (Single House + Hotspots Move Together) */}
          <div
            ref={house3dRef}
            className="relative z-10 w-[300px] sm:w-[430px] md:w-[490px] mx-auto will-change-transform"
            style={{
              transform: "perspective(1200px) translate3d(0px, 0px, 0px) rotateY(-4deg) scale(1)",
            }}
          >
            <img
              src="/images/stayconnect-3d-house.jpg"
              alt="3D architectural student residence showcasing rooms, balconies, and sunlit courtyard"
              className="w-full h-auto object-contain mix-blend-multiply drop-shadow-[0_28px_48px_rgba(17,56,41,0.16)] select-none pointer-events-none"
            />

            {/* Interactive "+" Hotspots on the 3D Building */}
            {HOUSE_HOTSPOTS.map((spot) => {
              const isOpen = activeHotspotId === spot.id;
              return (
                <div key={spot.id} className={`absolute ${spot.posClass} z-20`}>
                  <button
                    type="button"
                    onClick={() => setActiveHotspotId(spot.id)}
                    aria-label={spot.label}
                    className={`h-8 w-8 rounded-full flex items-center justify-center transition-all duration-200 cursor-pointer shadow-lg ring-4 ${
                      isOpen
                        ? "bg-white text-[#113829] ring-[#113829]/80 scale-110"
                        : "bg-white/95 text-[#202520] ring-[#202520]/45 hover:scale-110"
                    }`}
                  >
                    <Plus className={`h-4 w-4 transition-transform duration-200 ${isOpen ? "rotate-45 text-[#164E3B]" : ""}`} />
                  </button>

                  {isOpen && (
                    <div className="hidden sm:block absolute left-10 -top-2 z-30 min-w-[180px] rounded-xl bg-white/95 backdrop-blur-md border border-[#E5E7EB] px-3 py-2 shadow-xl animate-in fade-in zoom-in-95 duration-150">
                      <p className="text-xs font-extrabold text-[#113829] whitespace-nowrap">
                        {spot.label}
                      </p>
                      <p className="text-[10px] text-[#6B7280] leading-snug mt-0.5">
                        {spot.detail}
                      </p>
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* Mobile Active Hotspot Caption */}
          {(() => {
            const activeSpot = HOUSE_HOTSPOTS.find((h) => h.id === activeHotspotId);
            if (!activeSpot) return null;
            return (
              <div className="sm:hidden relative z-20 -mt-2 mb-3 rounded-xl bg-white/90 backdrop-blur-md border border-[#E5E7EB] px-3.5 py-2 text-center shadow-sm">
                <p className="text-xs font-extrabold text-[#113829]">{activeSpot.label}</p>
                <p className="text-[11px] text-[#6B7280]">{activeSpot.detail}</p>
              </div>
            );
          })()}

          {/* Bottom-Left Floating Frosted Glass Featured Stay Badge */}
          <Link
            href="/properties?city=noida"
            className="sm:absolute sm:left-2 md:left-0 sm:bottom-6 z-20 mt-2 sm:mt-0 w-full sm:w-auto max-w-[300px] rounded-2xl bg-white/88 backdrop-blur-md border border-[#E5E7EB] p-2.5 shadow-[0_14px_34px_-12px_rgba(17,56,41,0.22)] hover:border-[#164E3B]/40 hover:bg-white transition-all flex items-center gap-3 group"
          >
            <div className="relative h-14 w-14 rounded-xl overflow-hidden border border-[#E5E7EB] shrink-0">
              <Image
                src="https://images.unsplash.com/photo-1555854877-bab0e564b8d5?auto=format&fit=crop&w=240&q=80"
                alt="Ganga Residency Boys PG, Noida"
                fill
                sizes="56px"
                className="object-cover group-hover:scale-105 transition-transform"
              />
            </div>
            <div className="min-w-0">
              <p className="text-xs font-extrabold text-[#113829] truncate">
                Ganga Residency Boys PG
              </p>
              <p className="text-[11px] text-[#6B7280] truncate">
                Sector 126, Noida • Amity Gate 2
              </p>
              <p className="text-[11px] font-bold text-[#164E3B] mt-0.5 flex items-center gap-1">
                <span>₹8,500/mo • Zero Brokerage</span>
                <ArrowRight className="h-3 w-3 group-hover:translate-x-0.5 transition-transform" />
              </p>
            </div>
          </Link>

          {/* Bottom-Right Floating Verified Roommate Match Badge (Desktop) */}
          <Link
            href="/roommates"
            className="hidden md:flex md:absolute md:right-0 md:bottom-8 z-20 rounded-2xl bg-white/88 backdrop-blur-md border border-[#E5E7EB] px-3.5 py-2.5 shadow-[0_14px_34px_-12px_rgba(17,56,41,0.18)] hover:border-[#164E3B]/40 hover:bg-white transition-all items-center gap-2.5 group"
          >
            <div className="h-9 w-9 rounded-xl bg-[#E7F0E8] text-[#164E3B] flex items-center justify-center shrink-0">
              <Building2 className="h-4 w-4" />
            </div>
            <div>
              <p className="text-xs font-extrabold text-[#113829]">30+ Verified Hubs</p>
              <p className="text-[10px] text-[#6B7280] flex items-center gap-1">
                <span>Delhi • Noida • Roommates</span>
                <ArrowRight className="h-2.5 w-2.5 text-[#164E3B] group-hover:translate-x-0.5 transition-transform" />
              </p>
            </div>
          </Link>
        </div>

        {/* ── 3. Quick-Select City Pills + Search Bar Anchored Cleanly Below ── */}
        <div className="relative z-20 max-w-3xl mx-auto mt-3 space-y-3">
          <div className="flex flex-wrap items-center justify-center gap-1.5">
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
                      : "bg-white/95 text-[#202520] border border-[#E5E7EB] hover:border-[#113829]/40"
                  }`}
                >
                  <span>{cityPill.label}</span>
                </button>
              );
            })}
          </div>

          <form
            onSubmit={handleSearchSubmit}
            className={`rounded-2xl border transition-all duration-200 backdrop-blur-md bg-white/95 p-2 flex flex-col sm:flex-row items-stretch sm:items-center gap-2 ${
              isInputFocused
                ? "border-[#113829] ring-3 ring-[#113829]/15 shadow-lg"
                : "border-[#E5E7EB] shadow-md"
            }`}
          >
            <div className="flex items-center gap-2 px-3 py-2 rounded-xl bg-[#FAF9F5] border border-[#E5E7EB] sm:w-44 shrink-0">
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
                      onMouseDown={(e) => {
                        e.preventDefault();
                        const params = new URLSearchParams();
                        if (loc.city) params.set("city", loc.city.toLowerCase());
                        params.set("q", loc.name);
                        router.push(`/properties?${params.toString()}`);
                      }}
                      className="w-full px-3.5 py-2.5 text-left hover:bg-[#FAF9F5] transition-colors flex items-center justify-between cursor-pointer"
                    >
                      <div>
                        <p className="text-xs font-bold text-[#202520]">{loc.name}</p>
                        <p className="text-[11px] text-[#6B7280]">
                          {loc.city}, {loc.state}
                        </p>
                      </div>
                      <span className="text-[10px] font-semibold text-[#113829] bg-[#E7F0E8] px-2 py-0.5 rounded-full">
                        {loc.hubCount ?? 6} stays
                      </span>
                    </button>
                  ))}
                </div>
              )}
            </div>

            <button
              type="submit"
              className="h-10 px-6 rounded-xl bg-[#113829] hover:bg-[#0D2C20] text-white text-xs font-bold transition-colors cursor-pointer shrink-0 flex items-center justify-center gap-1.5"
            >
              <span>Search</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </form>

          {/* Bottom Centered Links */}
          <div className="flex flex-wrap items-center justify-center gap-5 pt-1 text-xs font-bold">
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
            <Link
              href="/owner"
              className="text-[#202520] hover:text-[#113829] inline-flex items-center gap-1"
            >
              <span>Register Property (Owner Portal)</span>
              <ArrowRight className="h-3 w-3" />
            </Link>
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
