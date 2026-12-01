"use client";

import * as React from "react";
import Link from "next/link";
import Image from "next/image";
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

  const parallaxBgRef = React.useRef<HTMLDivElement>(null);

  // 60fps GPU-accelerated scroll parallax respecting prefers-reduced-motion
  React.useEffect(() => {
    const el = parallaxBgRef.current;
    if (!el || typeof window === "undefined") return;

    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (motionQuery.matches) {
      el.style.transform = "translate3d(0, 0, 0) scale(1)";
      return;
    }

    let rafId: number | null = null;
    const updateParallax = () => {
      rafId = null;
      const scrollY = window.scrollY || 0;
      const clampedY = Math.min(scrollY, 900);
      const translateY = clampedY * 0.25;
      const scale = 1 + (clampedY / 900) * 0.08;
      el.style.transform = `translate3d(0, ${translateY.toFixed(2)}px, 0) scale(${scale.toFixed(4)})`;
    };

    const handleScroll = () => {
      if (rafId === null) {
        rafId = window.requestAnimationFrame(updateParallax);
      }
    };

    updateParallax();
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
    <section className="relative bg-[#FAF9F5] pt-10 pb-14 md:pt-16 md:pb-20 border-b border-[#E5E7EB] overflow-hidden">
      {/* ── Photorealistic Scroll-Parallax Architectural Home Background ── */}
      <div
        className="absolute inset-0 z-0 overflow-hidden pointer-events-none select-none"
        aria-hidden="true"
      >
        <div
          ref={parallaxBgRef}
          className="absolute -inset-y-12 inset-x-0 will-change-transform origin-center"
        >
          <Image
            src="https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=2000&q=85"
            alt="Sunlit modern architectural residences with warm wood and greenery"
            fill
            priority
            sizes="100vw"
            className="object-cover object-center"
          />
        </div>

        {/* Desktop warm cream-to-transparent glass wash for razor-sharp dark green text */}
        <div
          className="hidden sm:block absolute inset-0"
          style={{
            background:
              "linear-gradient(105deg, rgba(250, 249, 245, 0.94) 0%, rgba(250, 249, 245, 0.82) 52%, rgba(250, 249, 245, 0.45) 100%)",
          }}
        />

        {/* Mobile (375px) enhanced legibility wash so text stays 100% readable */}
        <div
          className="sm:hidden absolute inset-0"
          style={{
            background:
              "linear-gradient(180deg, rgba(250, 249, 245, 0.95) 0%, rgba(250, 249, 245, 0.90) 60%, rgba(250, 249, 245, 0.78) 100%)",
          }}
        />
      </div>

      {/* ── Foreground Content ── */}
      <div className="container-app relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          {/* Left Column */}
          <div className="lg:col-span-7 space-y-5">
            {/* Single clean eyebrow badge */}
            <div className="inline-flex items-center rounded-full bg-[#E7F0E8]/95 backdrop-blur-xs border border-[#C8DEC9] px-3.5 py-1 text-xs font-bold text-[#113829] shadow-2xs">
              Zero Brokerage • Verified Student Stays Across India
            </div>

            <div className="space-y-3">
              <h1 className="text-4xl sm:text-5xl md:text-[52px] font-black text-[#113829] tracking-tight leading-[1.08]">
                Find a place that feels like home.
              </h1>
              <p className="text-base sm:text-lg text-[#202520]/80 max-w-xl leading-relaxed font-medium">
                Verified PGs, hostels, and shared flats near your college or office — with upfront food, deposit, and electricity costs.
              </p>
            </div>

            {/* Category Filter Pills with clean Lucide outline icons */}
            <div className="flex flex-wrap items-center gap-2 pt-1">
              {categoryPills.map((tab) => {
                const Icon = tab.icon;
                const isActive = stayType === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setStayType(tab.id)}
                    className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                      isActive
                        ? "bg-[#113829] text-white shadow-xs"
                        : "bg-white/90 backdrop-blur-xs text-[#202520] border border-[#E5E7EB] hover:border-[#113829]/40"
                    }`}
                  >
                    {Icon && <Icon className="h-3.5 w-3.5 stroke-[2]" />}
                    <span>{tab.label}</span>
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
              <div className="flex items-center gap-2 px-3 py-2 rounded-xl bg-[#FAF9F5] border border-[#E5E7EB] sm:w-36 shrink-0">
                <MapPin className="h-4 w-4 text-[#113829] shrink-0" />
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
                <div className="flex items-center gap-2 px-3 py-2 rounded-xl bg-[#FAF9F5] border border-[#E5E7EB]">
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
                    className="inline-flex items-center gap-1 text-[11px] font-bold text-[#113829] bg-[#E7F0E8] hover:bg-[#D8EADB] px-2 py-1 rounded-lg shrink-0 cursor-pointer transition-colors"
                  >
                    <MapPin className="h-3 w-3" />
                    <span>{isDetectingLocation ? "Locating..." : "Near Me"}</span>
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
                        className="w-full text-left px-3 py-2.5 hover:bg-[#FAF9F5] flex items-center justify-between gap-2 text-xs cursor-pointer"
                      >
                        <div className="flex items-center gap-2 truncate">
                          <MapPin className="h-3.5 w-3.5 text-[#113829] shrink-0" />
                          <div className="truncate">
                            <span className="font-bold text-[#202520] block truncate">{loc.name}</span>
                            <span className="text-[10px] text-[#6B7280]">{loc.subtitle || `${loc.city}, ${loc.state}`}</span>
                          </div>
                        </div>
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

            {/* Bottom Links + Resident Rating */}
            <div className="flex flex-wrap items-center justify-between gap-3 pt-1 max-w-2xl">
              <div className="flex items-center gap-2.5 text-xs text-[#202520]/80 font-medium">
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
                <span className="inline-flex items-center gap-1 font-bold text-[#113829]">
                  <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                  4.8
                </span>
                <span>from 1,200+ students</span>
              </div>

              <div className="flex items-center gap-4 text-xs font-bold">
                <button
                  type="button"
                  onClick={() => setIsIndiaPickerOpen(true)}
                  className="inline-flex items-center gap-1 text-[#113829] hover:underline cursor-pointer"
                >
                  <MapPin className="h-3.5 w-3.5" />
                  <span>All 36 States &amp; Districts</span>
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

          {/* Right Column: Verified Flatmate & PG Preview Card */}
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
