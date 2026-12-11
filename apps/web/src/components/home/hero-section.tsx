"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import {
  Search,
  MapPin,
  ShieldCheck,
  GraduationCap,
  Building2,
  ArrowRight,
} from "lucide-react";
import Link from "next/link";

gsap.registerPlugin(ScrollTrigger);
import { Button } from "@/components/ui/button";
import FoldText from "@/components/ui/fold-text";
import { HeroMotionVisual } from "@/components/home/hero-motion-visual";
import { IndiaStateDistrictPicker } from "@/components/location/india-state-district-picker";
import {
  INDIA_STATES_AND_DISTRICTS,
  MAJOR_INDIAN_HUB_OPTIONS,
} from "@/data/india-states-districts";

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
  const [entryRole, setEntryRole] = React.useState<"student" | "owner">("student");
  const [selectedCity, setSelectedCity] = React.useState("all");
  const [searchQuery, setSearchQuery] = React.useState("");
  const [isInputFocused, setIsInputFocused] = React.useState(false);
  const [locationSuggestions, setLocationSuggestions] = React.useState<any[]>([]);
  const [showSuggestions, setShowSuggestions] = React.useState(false);
  const [isDetectingLocation, setIsDetectingLocation] = React.useState(false);
  const [isIndiaPickerOpen, setIsIndiaPickerOpen] = React.useState(false);

  const sectionRef = React.useRef<HTMLElement>(null);
  const tiltLayerRef = React.useRef<HTMLDivElement>(null);
  const imgRef = React.useRef<HTMLImageElement>(null);
  const cardRef = React.useRef<HTMLDivElement>(null);

  // GSAP ScrollTrigger + subtle pointer 3D depth parallax on the real architectural photo
  React.useEffect(() => {
    const sectionEl = sectionRef.current;
    const tiltEl = tiltLayerRef.current;
    const imgEl = imgRef.current;
    const cardEl = cardRef.current;
    if (!sectionEl || !imgEl || typeof window === "undefined") return;

    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (motionQuery.matches) {
      gsap.set(imgEl, {
        transformPerspective: 1100,
        x: 0,
        y: 0,
        z: 0,
        rotateX: 0,
        rotateY: 0,
        scale: 1.08,
      });
      return;
    }

    const ctx = gsap.context(() => {
      gsap.set(imgEl, {
        transformPerspective: 1100,
        transformOrigin: "62% 45%",
        xPercent: 2,
        y: -15,
        z: 0,
        rotateX: 0,
        rotateY: -7,
        scale: 1.12,
      });

      gsap.to(imgEl, {
        y: 170,
        xPercent: -4,
        z: 90,
        rotateX: 9,
        rotateY: 8,
        scale: 1.24,
        ease: "none",
        scrollTrigger: {
          trigger: sectionEl,
          start: "top top",
          end: "bottom top",
          scrub: 0.35,
        },
      });

      if (cardEl) {
        gsap.set(cardEl, {
          transformPerspective: 1200,
          transformOrigin: "50% 50%",
          y: 0,
          z: 0,
          rotateX: 0,
          rotateY: 2,
        });

        gsap.to(cardEl, {
          y: -48,
          z: 35,
          rotateX: 2.5,
          rotateY: -3,
          ease: "none",
          scrollTrigger: {
            trigger: sectionEl,
            start: "top top",
            end: "bottom top",
            scrub: 0.35,
          },
        });
      }
    }, sectionRef);

    let cleanupPointer = () => {};
    if (tiltEl) {
      gsap.set(tiltEl, { transformPerspective: 1200, transformOrigin: "50% 50%" });
      const rx = gsap.quickTo(tiltEl, "rotateX", { duration: 0.55, ease: "power2.out" });
      const ry = gsap.quickTo(tiltEl, "rotateY", { duration: 0.55, ease: "power2.out" });
      const px = gsap.quickTo(tiltEl, "x", { duration: 0.55, ease: "power2.out" });
      const py = gsap.quickTo(tiltEl, "y", { duration: 0.55, ease: "power2.out" });

      const onMove = (e: MouseEvent) => {
        const rect = sectionEl.getBoundingClientRect();
        const nx = (e.clientX - rect.left) / Math.max(rect.width, 1) - 0.5;
        const ny = (e.clientY - rect.top) / Math.max(rect.height, 1) - 0.5;
        ry(nx * 6);
        rx(-ny * 4);
        px(-nx * 18);
        py(-ny * 12);
      };

      const onLeave = () => {
        ry(0);
        rx(0);
        px(0);
        py(0);
      };

      sectionEl.addEventListener("mousemove", onMove, { passive: true });
      sectionEl.addEventListener("mouseleave", onLeave);
      cleanupPointer = () => {
        sectionEl.removeEventListener("mousemove", onMove);
        sectionEl.removeEventListener("mouseleave", onLeave);
      };
    }

    return () => {
      cleanupPointer();
      ctx.revert();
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
    <section
      ref={sectionRef}
      className="relative overflow-hidden min-h-[90vh] flex items-center pt-10 pb-14 md:pt-14 md:pb-20 border-b border-[#E5E7EB] bg-[#FAF9F5]"
    >
      {/* ── Dedicated Background Layer (z-0) with Real Architectural Photo & Multi-Plane 3D ScrollTrigger ── */}
      <div
        className="absolute inset-0 z-0 pointer-events-none select-none overflow-hidden"
        aria-hidden="true"
        style={{ perspective: "1100px" }}
      >
        <div ref={tiltLayerRef} className="w-full h-full will-change-transform">
          <img
            ref={imgRef}
            src="https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=2000&q=85"
            alt="Modern sunlit residential architecture with courtyard pool and palm greenery"
            className="absolute -left-[8%] -top-[10%] w-[116%] h-[134%] max-w-none object-cover object-center will-change-transform"
            style={{
              transform: "perspective(1100px) rotateY(-7deg) scale(1.12)",
              transformOrigin: "62% 45%",
            }}
          />
        </div>
        <div className="absolute inset-0 bg-gradient-to-r from-[#faf9f5]/95 via-[#faf9f5]/72 sm:via-[#faf9f5]/52 to-transparent" />
      </div>

      {/* ── Foreground Content Layer (z-10) ── */}
      <div className="container-app relative z-10 w-full">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          {/* Left Column */}
          <div className="lg:col-span-7 space-y-5">
            <div className="space-y-3">
              <h1 className="text-3xl sm:text-4xl md:text-[48px] font-bold text-[#113829] tracking-tight leading-[1.12]">
                <FoldText
                  text="Student stays, direct from owners."
                  foldStyle="paper"
                  splitBy="char"
                  hinge="top"
                  trigger="mount"
                  foldAngle={92}
                  duration={0.65}
                  stagger={0.028}
                  staggerFrom="start"
                  ease="power3.out"
                  hoverRefold={true}
                  refoldRadius={140}
                  refoldAngle={45}
                  perspective={700}
                  creaseShading={0.55}
                  fontSize="clamp(2rem, 3.8vw, 3rem)"
                  fontWeight={700}
                  color="#113829"
                  style={{ lineHeight: 1.12, letterSpacing: "-0.02em" }}
                />
              </h1>
              <p className="text-base sm:text-lg text-[#202520]/80 max-w-xl leading-relaxed font-normal">
                Search checked PGs, hostels, and shared flats near your college with transparent monthly bills.
              </p>
            </div>

            {/* Two Clear Role Options: Tenant / Student vs Property Owner */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-w-2xl pt-1">
              <button
                type="button"
                onClick={() => setEntryRole("student")}
                className={`text-left p-3.5 rounded-2xl border transition-all cursor-pointer flex items-start gap-3 ${
                  entryRole === "student"
                    ? "bg-[#113829] text-white border-[#113829] shadow-md"
                    : "bg-white/95 text-[#202520] border-[#E5E7EB] hover:border-[#113829]/40"
                }`}
              >
                <div
                  className={`h-9 w-9 rounded-xl flex items-center justify-center shrink-0 ${
                    entryRole === "student"
                      ? "bg-white/15 text-[#F4A261]"
                      : "bg-[#E7F0E8] text-[#164E3B]"
                  }`}
                >
                  <GraduationCap className="h-5 w-5" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-bold">Tenant / Student</span>
                    <span
                      className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${
                        entryRole === "student"
                          ? "bg-white/15 text-emerald-100"
                          : "bg-[#F7F6F1] text-[#6B7280]"
                      }`}
                    >
                      Find Stay
                    </span>
                  </div>
                  <p
                    className={`text-xs mt-0.5 ${
                      entryRole === "student" ? "text-emerald-100/85" : "text-[#6B7280]"
                    }`}
                  >
                    Search verified PGs, rooms &amp; shared flats
                  </p>
                </div>
              </button>

              <button
                type="button"
                onClick={() => setEntryRole("owner")}
                className={`text-left p-3.5 rounded-2xl border transition-all cursor-pointer flex items-start gap-3 ${
                  entryRole === "owner"
                    ? "bg-[#113829] text-white border-[#113829] shadow-md"
                    : "bg-white/95 text-[#202520] border-[#E5E7EB] hover:border-[#113829]/40"
                }`}
              >
                <div
                  className={`h-9 w-9 rounded-xl flex items-center justify-center shrink-0 ${
                    entryRole === "owner"
                      ? "bg-white/15 text-[#F4A261]"
                      : "bg-[#E7F0E8] text-[#164E3B]"
                  }`}
                >
                  <Building2 className="h-5 w-5" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-bold">Property Owner</span>
                    <span
                      className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${
                        entryRole === "owner"
                          ? "bg-white/15 text-emerald-100"
                          : "bg-[#F7F6F1] text-[#6B7280]"
                      }`}
                    >
                      Rent Out
                    </span>
                  </div>
                  <p
                    className={`text-xs mt-0.5 ${
                      entryRole === "owner" ? "text-emerald-100/85" : "text-[#6B7280]"
                    }`}
                  >
                    List your house, PG, or room for rent free
                  </p>
                </div>
              </button>
            </div>

            {entryRole === "owner" ? (
              <div className="rounded-2xl border border-[#C8DEC9] bg-white/95 backdrop-blur-md p-5 max-w-2xl shadow-md space-y-4">
                <div className="space-y-1">
                  <h2 className="text-base font-bold text-[#113829]">
                    Put Your House, PG, or Room on Rent
                  </h2>
                  <p className="text-xs text-[#6B7280]">
                    Reach verified students &amp; working tenants directly with zero brokerage commission. Manage beds, visits, and rent from your Owner Portal.
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2.5">
                  <Button
                    asChild
                    className="bg-[#113829] hover:bg-[#0D2C20] text-white font-semibold text-xs h-10 px-5 rounded-xl"
                  >
                    <Link href="/owner">
                      <span>List Your Property Free</span>
                      <ArrowRight className="ml-1.5 h-3.5 w-3.5" />
                    </Link>
                  </Button>
                  <Button
                    variant="outline"
                    asChild
                    className="border-[#E5E7EB] bg-[#FAF9F5] hover:bg-[#E7F0E8] text-[#113829] font-semibold text-xs h-10 px-4 rounded-xl"
                  >
                    <Link href="/auth/register?role=owner">Owner Sign Up / Login</Link>
                  </Button>
                </div>
              </div>
            ) : (
              <>
                {/* Quick-Select City Pills */}
                <div className="flex flex-wrap items-center gap-1.5 pt-1">
                  {HERO_CITY_PILLS.map((cityPill) => {
                    const isActive = selectedCity === cityPill.id;
                    return (
                      <button
                        key={cityPill.id}
                        type="button"
                        onClick={() => handleCityPillClick(cityPill.id)}
                        className={`inline-flex items-center px-3 py-1.5 rounded-xl text-xs font-medium transition-all cursor-pointer ${
                          isActive
                            ? "bg-[#113829] text-white shadow-xs"
                            : "bg-white/95 backdrop-blur-xs text-[#202520] border border-[#E5E7EB] hover:border-[#113829]/40 hover:text-[#113829]"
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
                      aria-label="Select city or state"
                      className="w-full bg-transparent text-xs font-medium text-[#113829] focus:outline-none cursor-pointer"
                    >
                      <option value="all">All India (36 States)</option>
                      <optgroup label="Major Student Cities">
                        {MAJOR_INDIAN_HUB_OPTIONS.map((c) => (
                          <option key={c.id} value={c.id}>
                            {c.label}
                          </option>
                        ))}
                      </optgroup>
                      <optgroup label="All 28 States &amp; 8 Union Territories">
                        {INDIA_STATES_AND_DISTRICTS.map((s) => (
                          <option key={s.code} value={s.state.toLowerCase()}>
                            {s.state}
                          </option>
                        ))}
                      </optgroup>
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
                        className="w-full bg-transparent text-xs font-semibold text-[#113829] focus:outline-none placeholder:text-[#6B7280] placeholder:font-normal"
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
                                const normalizedCity = targetCity === "bengaluru" ? "bangalore" : targetCity;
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
                                <span className="font-bold text-[#113829] block truncate">{loc.name}</span>
                                <span className="text-[10px] text-[#6B7280]">{loc.subtitle || `${loc.city}, ${loc.state}`}</span>
                              </div>
                            </div>
                            {loc.city && (
                              <span className="text-[10px] font-bold text-[#113829] bg-[#E7F0E8] px-2 py-0.5 rounded shrink-0">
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

                {/* Student / Tenant Quick Actions */}
                <div className="flex flex-wrap items-center gap-3 text-xs">
                  <Link
                    href="/properties"
                    className="font-semibold text-[#113829] hover:underline inline-flex items-center gap-1"
                  >
                    <span>Browse all stays</span>
                    <ArrowRight className="h-3 w-3" />
                  </Link>
                  <span className="text-[#E5E7EB]">|</span>
                  <Link
                    href="/auth/login?role=student"
                    className="font-semibold text-[#164E3B] hover:underline"
                  >
                    Student Login / Sign Up
                  </Link>
                </div>
              </>
            )}

            {/* Clean Single-Line Verification Strip */}
            <div className="flex flex-wrap items-center justify-between gap-3 pt-1 max-w-2xl text-xs">
              <span className="inline-flex items-center gap-1.5 font-medium text-[#113829]">
                <ShieldCheck className="h-4 w-4 text-[#164E3B] shrink-0" />
                <span>Checked listings · Direct owner contact · No brokerage</span>
              </span>

              <button
                type="button"
                onClick={() => setIsIndiaPickerOpen(true)}
                className="inline-flex items-center gap-1 font-semibold text-[#113829] hover:underline cursor-pointer shrink-0"
              >
                <MapPin className="h-3.5 w-3.5" />
                <span>All 36 States &amp; UTs</span>
              </button>
            </div>
          </div>

          {/* Right Column: Live Roommate & PG Match Card */}
          <div ref={cardRef} className="lg:col-span-5 will-change-transform">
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
