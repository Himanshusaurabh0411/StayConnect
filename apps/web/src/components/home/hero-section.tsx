"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Search,
  MapPin,
  Home,
  BedDouble,
  Building2,
  ArrowRight,
  Star,
} from "lucide-react";
import { Button } from "@/components/ui/button";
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

  const imgRef = React.useRef<HTMLImageElement>(null);

  // 3D scroll-driven depth parallax: translate3d + scale + rotateX
  React.useEffect(() => {
    const imgEl = imgRef.current;
    if (!imgEl || typeof window === "undefined") return;

    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (motionQuery.matches) {
      imgEl.style.transform = "translate3d(0, 0px, 0) scale(1.05) rotateX(0deg)";
      return;
    }

    let rafId: number | null = null;
    const applyTransform = () => {
      rafId = null;
      if (!imgRef.current) return;
      const scrollY = window.scrollY || 0;
      const translateY = scrollY * 0.25;
      const scale = 1.05 + scrollY * 0.0003;
      const rotateX = Math.min(scrollY * 0.015, 8);
      imgRef.current.style.transform = `translate3d(0, ${translateY.toFixed(2)}px, 0) scale(${scale.toFixed(4)}) rotateX(${rotateX.toFixed(3)}deg)`;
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
        alert("Unable to retrieve your location. Please enter your area manually.");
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

  const categoryPills = [
    { id: "all", label: "All Stays", icon: null },
    { id: "pg", label: "Student PG", icon: Home },
    { id: "hostel", label: "Hostel", icon: BedDouble },
    { id: "flat", label: "Flatshare", icon: Building2 },
  ];

  return (
    <div className="relative w-full bg-[#faf9f5] pb-12 sm:pb-14">
      {/* ── Half-Page Dark 3D Architectural House Section (52vh on desktop) ── */}
      <section className="relative w-full min-h-[480px] lg:h-[52vh] lg:min-h-[480px] lg:max-h-[560px] overflow-hidden bg-[#0a0f0d] pt-20 pb-16 lg:pt-20 lg:pb-16 flex items-center">
        {/* 3D Perspective Background Layer */}
        <div
          className="absolute inset-0 z-0 pointer-events-none select-none overflow-hidden"
          style={{ perspective: "1000px" }}
          aria-hidden="true"
        >
          <img
            ref={imgRef}
            src="https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=2000&q=85"
            alt="Moody modern architectural house illuminated at dusk"
            className="absolute left-0 -top-[10%] w-full h-[125%] object-cover object-center brightness-75 contrast-125 will-change-transform origin-center"
            style={{ transform: "translate3d(0, 0px, 0) scale(1.05) rotateX(0deg)" }}
          />
          {/* Deep Emerald-Black Gradient Overlay */}
          <div className="absolute inset-0 bg-gradient-to-b from-[#070d0b]/80 via-[#0b1914]/65 to-[#0a0f0d]/95" />
        </div>

        {/* High-Contrast White & Mint Foreground Content */}
        <div className="container-app relative z-10 w-full">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 items-center">
            {/* Left Column */}
            <div className="lg:col-span-7 space-y-4">
              <div className="inline-flex items-center rounded-full bg-emerald-400/15 backdrop-blur-xs border border-emerald-400/30 px-3.5 py-1 text-xs font-bold text-emerald-300">
                Zero Brokerage • Verified Student Stays Across India
              </div>

              <div className="space-y-2.5">
                <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black text-white tracking-tight leading-[1.08]">
                  Find a place that{" "}
                  <span className="text-emerald-400">feels like home.</span>
                </h1>
                <p className="text-sm sm:text-base text-white/80 max-w-xl leading-relaxed">
                  Verified PGs, hostels, and shared flats near your college or office — with upfront food, deposit, and electricity costs.
                </p>
              </div>

              {/* Stay Type Filter Pills with monochrome Lucide icons */}
              <div className="flex flex-wrap items-center gap-2 pt-0.5">
                {categoryPills.map((tab) => {
                  const Icon = tab.icon;
                  const isActive = stayType === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setStayType(tab.id)}
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-colors cursor-pointer ${
                        isActive
                          ? "bg-emerald-400 text-[#070d0b]"
                          : "bg-white/10 backdrop-blur-xs text-white/90 border border-white/15 hover:bg-white/20"
                      }`}
                    >
                      {Icon && <Icon className="h-3.5 w-3.5 stroke-[2]" />}
                      <span>{tab.label}</span>
                    </button>
                  );
                })}
              </div>

              {/* Compact Trust & Quick Links */}
              <div className="flex flex-wrap items-center gap-4 pt-1 text-xs">
                <span className="inline-flex items-center gap-1 text-white/85 font-medium">
                  <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                  <strong className="text-white">4.8</strong> across 1,200+ checked stays
                </span>
                <button
                  type="button"
                  onClick={() => setIsIndiaPickerOpen(true)}
                  className="inline-flex items-center gap-1 font-bold text-emerald-400 hover:underline cursor-pointer"
                >
                  <MapPin className="h-3.5 w-3.5" />
                  <span>All 36 States</span>
                </button>
                <Link
                  href="/roommates"
                  className="font-bold text-white/90 hover:text-emerald-400 inline-flex items-center gap-1 transition-colors"
                >
                  <span>Explore Roommates</span>
                  <ArrowRight className="h-3 w-3" />
                </Link>
              </div>
            </div>

            {/* Right Column: 3D Floating Dark Glass Card */}
            <div className="lg:col-span-5">
              <HeroMotionVisual />
            </div>
          </div>
        </div>
      </section>

      {/* ── Floating White Search Bar Bridge overlapping the bottom edge (-bottom-7 z-20) ── */}
      <div className="container-app relative z-20 -mt-7 sm:-mt-8">
        <form
          onSubmit={handleSearchSubmit}
          className={`rounded-2xl bg-white shadow-2xl border p-2 sm:p-2.5 flex flex-col sm:flex-row items-stretch sm:items-center gap-2 max-w-4xl mx-auto transition-all duration-200 ${
            isInputFocused
              ? "border-[#164E3B] ring-4 ring-[#164E3B]/15"
              : "border-stone-200/80"
          }`}
        >
          <div className="flex items-center gap-2 px-3 py-2.5 rounded-xl bg-[#faf9f5] border border-stone-200/80 sm:w-40 shrink-0">
            <MapPin className="h-4 w-4 text-[#164E3B] shrink-0" />
            <select
              value={selectedCity}
              onChange={(e) => setSelectedCity(e.target.value)}
              aria-label="Select city"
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
            <div className="flex items-center gap-2 px-3 py-2.5 rounded-xl bg-[#faf9f5] border border-stone-200/80">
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
                className="w-full bg-transparent text-xs font-semibold text-[#202520] focus:outline-none placeholder:text-[#6B7280] placeholder:font-normal"
              />
              <button
                type="button"
                onClick={handleDetectLocation}
                disabled={isDetectingLocation}
                className="inline-flex items-center gap-1 text-[11px] font-bold text-[#164E3B] bg-[#E7F0E8] hover:bg-[#D8EADB] px-2.5 py-1 rounded-lg shrink-0 cursor-pointer transition-colors"
              >
                <MapPin className="h-3 w-3" />
                <span>{isDetectingLocation ? "Locating..." : "Near Me"}</span>
              </button>
            </div>

            {showSuggestions && locationSuggestions.length > 0 && (
              <div className="absolute top-full left-0 right-0 mt-1.5 bg-white rounded-xl border border-stone-200 shadow-2xl z-50 divide-y divide-stone-100 max-h-52 overflow-y-auto">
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
                    className="w-full text-left px-3 py-2.5 hover:bg-[#faf9f5] flex items-center gap-2 text-xs cursor-pointer"
                  >
                    <MapPin className="h-3.5 w-3.5 text-[#164E3B] shrink-0" />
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
            className="bg-[#164E3B] hover:bg-[#103C2E] text-white font-bold text-xs h-10 px-6 rounded-xl shrink-0 cursor-pointer"
          >
            <Search className="mr-1.5 h-3.5 w-3.5" />
            <span>Search</span>
          </Button>
        </form>
      </div>

      <IndiaStateDistrictPicker
        isOpen={isIndiaPickerOpen}
        onClose={() => setIsIndiaPickerOpen(false)}
        onSelectDistrict={(_state, district) => {
          setIsIndiaPickerOpen(false);
          router.push(`/properties?q=${encodeURIComponent(district)}`);
        }}
      />
    </div>
  );
}
