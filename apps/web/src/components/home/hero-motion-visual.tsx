"use client";

import * as React from "react";
import Image from "next/image";
import {
  MapPin,
  ShieldCheck,
  Star,
  Users,
  Clock,
  Sparkles,
  GraduationCap,
  Building,
  Check
} from "lucide-react";
import { ClayHouse3D, ClayBackpack3D } from "@/components/ui/clay-icons-3d";

export function HeroMotionVisual() {
  const containerRef = React.useRef<HTMLDivElement>(null);
  const [mousePos, setMousePos] = React.useState({ x: 0, y: 0 });
  const [isHovered, setIsHovered] = React.useState(false);
  const [reducedMotion, setReducedMotion] = React.useState(false);

  // Check user prefers-reduced-motion media query
  React.useEffect(() => {
    if (typeof window !== "undefined") {
      const media = window.matchMedia("(prefers-reduced-motion: reduce)");
      setReducedMotion(media.matches);
      const listener = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
      media.addEventListener("change", listener);
      return () => media.removeEventListener("change", listener);
    }
  }, []);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (reducedMotion || !containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5; // -0.5 to 0.5
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    setMousePos({ x, y });
    setIsHovered(true);
  };

  const handleMouseLeave = () => {
    setMousePos({ x: 0, y: 0 });
    setIsHovered(false);
  };

  // Dampened parallax multipliers
  const p1 = reducedMotion ? { x: 0, y: 0 } : { x: mousePos.x * 12, y: mousePos.y * 12 };
  const p2 = reducedMotion ? { x: 0, y: 0 } : { x: mousePos.x * 22, y: mousePos.y * 22 };
  const p3 = reducedMotion ? { x: 0, y: 0 } : { x: mousePos.x * -16, y: mousePos.y * -16 };

  return (
    <div
      ref={containerRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className="relative w-full aspect-[4/3] sm:aspect-[16/11] rounded-3xl select-none overflow-visible group"
      style={{ perspective: 1000 }}
    >
      {/* ── Layer 0: Ambient Warm Background Glow ── */}
      <div
        className="absolute -inset-4 bg-gradient-to-tr from-[#164E3B]/10 via-[#F4A261]/15 to-transparent rounded-3xl blur-2xl pointer-events-none transition-opacity duration-300"
        style={{
          transform: `translate3d(${p1.x * 0.4}px, ${p1.y * 0.4}px, 0)`,
        }}
      />

      {/* ── Layer 1: Main Realistic Indian Colony House Card with Smooth Elevation ── */}
      <div
        className="relative h-full w-full rounded-3xl overflow-hidden border-2 border-white/90 shadow-2xl bg-slate-900 transition-transform duration-300 ease-spring"
        style={{
          transform: `translate3d(${p1.x}px, ${p1.y}px, 0) rotateX(${-mousePos.y * 5}deg) rotateY(${mousePos.x * 5}deg)`,
        }}
      >
        <Image
          src="https://images.unsplash.com/photo-1582268611958-ebfd161ef9cf?auto=format&fit=crop&w=1000&q=80"
          alt="Authentic 2-storey Indian student colony home with secure gate and spacious rooms"
          fill
          priority
          sizes="(max-width: 1024px) 100vw, 45vw"
          className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]"
        />

        {/* Soft Ambient Cinematic Vignette */}
        <div className="absolute inset-0 bg-gradient-to-t from-[#103C2E]/90 via-black/20 to-transparent pointer-events-none" />

        {/* ── Layer 1B: Vector Illustration Overlay of Cozy Living Elements ── */}
        <div className="absolute top-3 left-3 flex items-center gap-2 z-10">
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/95 backdrop-blur-md text-[11px] font-extrabold text-[#164E3B] shadow-sm border border-emerald-100">
            <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
            Verified Colony Home
          </span>
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-black/50 backdrop-blur-md text-[10px] font-bold text-white">
            <Building className="h-3 w-3 text-[#F4A261]" />
            G+2 Independent
          </span>
        </div>

        {/* Bottom Property Live Card on Image */}
        <div className="absolute bottom-4 left-4 right-4 text-white z-10 flex items-end justify-between gap-3">
          <div className="space-y-1 max-w-[240px]">
            <span className="text-[10px] font-bold uppercase tracking-widest text-emerald-300">
              Kolar Road, Bhopal
            </span>
            <h4 className="font-extrabold text-sm sm:text-base text-white tracking-tight drop-shadow-xs truncate">
              Sunrise Student Haven PG
            </h4>
            <p className="text-[11px] text-emerald-100 font-medium line-clamp-1">
              ₹6,500/mo • 3 Meals + Attached Bath
            </p>
          </div>
          <div className="text-right shrink-0 bg-white/10 backdrop-blur-md px-2.5 py-1.5 rounded-xl border border-white/20">
            <div className="flex items-center gap-1 text-xs font-black text-amber-300 font-mono">
              <Star className="h-3.5 w-3.5 fill-amber-300 text-amber-300" />
              <span>4.8</span>
            </div>
            <span className="text-[10px] text-white/80">96 reviews</span>
          </div>
        </div>
      </div>

      {/* ── Layer 2: Subtle Connecting Flight Path / Map Line SVG ── */}
      <svg
        className="absolute inset-0 h-full w-full pointer-events-none z-20 overflow-visible"
        style={{
          transform: `translate3d(${p2.x * 0.7}px, ${p2.y * 0.7}px, 0)`,
        }}
        viewBox="0 0 400 300"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        {/* Curved animated dashed connection path */}
        <path
          d="M 60 40 C 130 90, 240 70, 320 220"
          stroke="#164E3B"
          strokeWidth="2.5"
          strokeLinecap="round"
          className="animate-connection-dash opacity-70"
        />
        {/* Pulsing Dot moving along path or anchored */}
        <circle cx="60" cy="40" r="5" fill="#164E3B" />
        <circle cx="60" cy="40" r="10" stroke="#164E3B" strokeWidth="1.5" className="animate-pulse-ring" />

        <circle cx="320" cy="220" r="5" fill="#F4A261" />
        <circle cx="320" cy="220" r="12" stroke="#F4A261" strokeWidth="1.5" className="animate-pulse-ring" />
      </svg>

      {/* ── Layer 3: Floating Location Pin Marker 1 (Campus Anchor - Top Left) ── */}
      <div
        className="absolute -top-5 -left-5 sm:-top-6 sm:-left-6 bg-white rounded-2xl p-3 shadow-xl border border-[#E5E7EB] flex items-center gap-2.5 z-30 animate-float transition-transform duration-300 ease-spring"
        style={{
          transform: `translate3d(${p2.x}px, ${p2.y}px, 0)`,
        }}
      >
        <div className="h-9 w-9 rounded-xl bg-[#E7F0E8] text-[#164E3B] flex items-center justify-center shrink-0 relative">
          <GraduationCap className="h-5 w-5 text-[#164E3B]" />
          <span className="absolute -top-1 -right-1 h-3 w-3 bg-[#F4A261] rounded-full border-2 border-white" />
        </div>
        <div>
          <div className="flex items-center gap-1.5">
            <span className="text-xs font-black text-[#202520]">MANIT Campus Gate</span>
            <span className="text-[10px] font-bold text-[#164E3B] bg-[#E7F0E8] px-1.5 py-0.2 rounded font-mono">
              600m
            </span>
          </div>
          <p className="text-[11px] text-[#6B7280] font-medium flex items-center gap-1">
            <Clock className="h-3 w-3 text-[#164E3B]" />
            <span>7 mins walk • Zero bus fare</span>
          </p>
        </div>
      </div>

      {/* ── Layer 4: Floating Roommate & Compatibility Pin (Bottom Right) ── */}
      <div
        className="absolute -bottom-5 -right-5 sm:-bottom-6 sm:-right-6 bg-white rounded-2xl p-3 shadow-xl border border-[#E5E7EB] flex items-center gap-3 z-30 animate-float-reverse transition-transform duration-300 ease-spring"
        style={{
          transform: `translate3d(${p3.x}px, ${p3.y}px, 0)`,
        }}
      >
        <div className="relative">
          <div className="h-10 w-10 rounded-full overflow-hidden border-2 border-emerald-500 shadow-2xs">
            <Image
              src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=120&q=80"
              alt="Roommate Profile Match"
              width={40}
              height={40}
              className="object-cover"
            />
          </div>
          <span className="absolute -bottom-0.5 -right-0.5 h-3.5 w-3.5 bg-emerald-500 rounded-full border-2 border-white flex items-center justify-center text-[8px] text-white font-bold">
            ✓
          </span>
        </div>
        <div>
          <div className="flex items-center gap-1">
            <p className="text-xs font-extrabold text-[#202520]">Ananya (MANIT CS)</p>
            <span className="text-[9px] font-extrabold text-white bg-[#164E3B] px-1.5 py-0.2 rounded-full">
              98% Match
            </span>
          </div>
          <p className="text-[11px] text-[#6B7280] flex items-center gap-1 mt-0.5">
            <Users className="h-3 w-3 text-[#F4A261]" />
            <span>Non-smoker • Early riser</span>
          </p>
        </div>
      </div>

      {/* ── Layer 5: Mini Floating Clay House Pin Badge (Top Right) ── */}
      <div
        className="absolute top-10 -right-4 sm:-right-6 bg-white/95 backdrop-blur-md rounded-xl p-2 shadow-lg border border-[#E5E7EB] flex items-center gap-2 z-20 animate-float transition-transform duration-300 ease-spring hidden sm:flex"
        style={{
          transform: `translate3d(${p2.x * 0.8}px, ${p2.y * 0.8}px, 0)`,
        }}
      >
        <ClayHouse3D size={28} />
        <div>
          <span className="text-[10px] font-extrabold text-[#202520] block leading-tight">
            Zero Brokerage
          </span>
          <span className="text-[9px] font-bold text-[#164E3B]">
            Save ₹8,000+
          </span>
        </div>
      </div>
    </div>
  );
}
