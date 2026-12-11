"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { gsap } from "gsap";
import {
  GraduationCap,
  Building2,
  ArrowRight,
  ShieldCheck,
  CheckCircle2,
  MapPin,
} from "lucide-react";
import FoldText from "@/components/ui/fold-text";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { setStoredViewRole } from "@/lib/view-role";

export function EntryGateway() {
  const router = useRouter();
  const sectionRef = React.useRef<HTMLElement>(null);
  const bgTiltRef = React.useRef<HTMLDivElement>(null);
  const bgImgRef = React.useRef<HTMLImageElement>(null);
  const orbOneRef = React.useRef<HTMLDivElement>(null);
  const orbTwoRef = React.useRef<HTMLDivElement>(null);
  const chipOneRef = React.useRef<HTMLDivElement>(null);
  const chipTwoRef = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    setStoredViewRole(null);

    const sectionEl = sectionRef.current;
    const tiltEl = bgTiltRef.current;
    const imgEl = bgImgRef.current;
    if (!sectionEl || !imgEl || typeof window === "undefined") return;

    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (motionQuery.matches) return;

    const ctx = gsap.context(() => {
      // Slow continuous architectural 3D breathing motion in background
      gsap.fromTo(
        imgEl,
        {
          transformPerspective: 1200,
          scale: 1.1,
          rotateX: 1.5,
          rotateY: -4,
          x: -12,
          y: -10,
        },
        {
          scale: 1.18,
          rotateX: -1.5,
          rotateY: 4,
          x: 16,
          y: 12,
          duration: 11,
          ease: "sine.inOut",
          repeat: -1,
          yoyo: true,
        }
      );

      if (orbOneRef.current) {
        gsap.to(orbOneRef.current, {
          x: 42,
          y: -28,
          scale: 1.12,
          duration: 7,
          ease: "sine.inOut",
          repeat: -1,
          yoyo: true,
        });
      }

      if (orbTwoRef.current) {
        gsap.to(orbTwoRef.current, {
          x: -36,
          y: 30,
          scale: 1.15,
          duration: 8.5,
          ease: "sine.inOut",
          repeat: -1,
          yoyo: true,
        });
      }

      if (chipOneRef.current) {
        gsap.to(chipOneRef.current, {
          y: -14,
          x: 8,
          rotation: -1.5,
          duration: 4.5,
          ease: "sine.inOut",
          repeat: -1,
          yoyo: true,
        });
      }

      if (chipTwoRef.current) {
        gsap.to(chipTwoRef.current, {
          y: 14,
          x: -8,
          rotation: 1.5,
          duration: 5.2,
          ease: "sine.inOut",
          repeat: -1,
          yoyo: true,
        });
      }
    }, sectionRef);

    // Responsive 3D pointer tilt on the architectural backdrop
    let cleanupPointer = () => {};
    if (tiltEl) {
      gsap.set(tiltEl, { transformPerspective: 1200, transformOrigin: "50% 50%" });
      const rx = gsap.quickTo(tiltEl, "rotateX", { duration: 0.6, ease: "power2.out" });
      const ry = gsap.quickTo(tiltEl, "rotateY", { duration: 0.6, ease: "power2.out" });
      const px = gsap.quickTo(tiltEl, "x", { duration: 0.6, ease: "power2.out" });
      const py = gsap.quickTo(tiltEl, "y", { duration: 0.6, ease: "power2.out" });

      const onMove = (e: MouseEvent) => {
        const rect = sectionEl.getBoundingClientRect();
        const nx = (e.clientX - rect.left) / Math.max(rect.width, 1) - 0.5;
        const ny = (e.clientY - rect.top) / Math.max(rect.height, 1) - 0.5;
        ry(nx * 7);
        rx(-ny * 5);
        px(-nx * 20);
        py(-ny * 14);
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

  const chooseRole = (role: "student" | "owner", href: string) => {
    setStoredViewRole(role);
    router.push(href);
  };

  return (
    <section
      ref={sectionRef}
      className="relative min-h-[calc(100vh-4rem)] flex items-center justify-center bg-[#F7F6F1] py-12 px-4 overflow-hidden"
    >
      {/* Multi-Layer Animated 3D Architectural Backdrop */}
      <div
        className="absolute inset-0 z-0 pointer-events-none select-none overflow-hidden"
        aria-hidden="true"
        style={{ perspective: "1200px" }}
      >
        <div ref={bgTiltRef} className="w-full h-full will-change-transform">
          <img
            ref={bgImgRef}
            src="https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=2000&q=85"
            alt=""
            className="w-full h-full object-cover opacity-30 will-change-transform"
          />
        </div>

        {/* Soft ambient depth orbs */}
        <div
          ref={orbOneRef}
          className="absolute -top-24 -left-24 h-80 w-80 rounded-full bg-[#164E3B]/12 blur-3xl will-change-transform"
        />
        <div
          ref={orbTwoRef}
          className="absolute -bottom-24 -right-24 h-96 w-96 rounded-full bg-[#F4A261]/18 blur-3xl will-change-transform"
        />

        {/* Subtle floating ambient glass pills (desktop) */}
        <div
          ref={chipOneRef}
          className="hidden lg:flex items-center gap-2 absolute top-14 left-12 px-3.5 py-2 rounded-2xl bg-white/80 backdrop-blur-md border border-[#E5E7EB] shadow-sm text-xs font-medium text-[#113829] will-change-transform"
        >
          <MapPin className="h-3.5 w-3.5 text-[#164E3B]" />
          <span>36 States &amp; Union Territories</span>
        </div>

        <div
          ref={chipTwoRef}
          className="hidden lg:flex items-center gap-2 absolute bottom-14 right-12 px-3.5 py-2 rounded-2xl bg-white/80 backdrop-blur-md border border-[#E5E7EB] shadow-sm text-xs font-medium text-[#113829] will-change-transform"
        >
          <ShieldCheck className="h-3.5 w-3.5 text-[#164E3B]" />
          <span>Direct Owner Verified · Zero Brokerage</span>
        </div>

        <div className="absolute inset-0 bg-gradient-to-b from-[#F7F6F1]/82 via-[#F7F6F1]/75 to-[#F7F6F1]/92" />
      </div>

      {/* Foreground 2-Option Portal Selector */}
      <div className="container-app relative z-10 max-w-4xl mx-auto space-y-8">
        <div className="text-center space-y-3 max-w-2xl mx-auto">
          <div className="inline-flex items-center gap-1.5 rounded-full bg-[#E7F0E8]/95 border border-[#C8DEC9] px-3 py-1 text-xs font-semibold text-[#164E3B] shadow-2xs">
            <ShieldCheck className="h-3.5 w-3.5" />
            <span>Zero Brokerage Housing Across India</span>
          </div>

          <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-[#113829]">
            <FoldText
              text="How would you like to continue?"
              foldStyle="paper"
              splitBy="word"
              hinge="top"
              trigger="mount"
              foldAngle={85}
              duration={0.6}
              stagger={0.05}
              ease="power3.out"
              fontSize="clamp(1.75rem, 3.2vw, 2.35rem)"
              fontWeight={700}
              color="#113829"
              style={{ lineHeight: 1.15, letterSpacing: "-0.02em" }}
            />
          </h1>

          <p className="text-sm sm:text-base text-[#202520]/75">
            Select your account experience to continue on StayConnect.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Option 1: Student / Tenant */}
          <Card className="p-6 sm:p-8 rounded-2xl border border-[#E5E7EB] bg-white/95 backdrop-blur-md shadow-md hover:border-[#164E3B] hover:shadow-xl transition-all flex flex-col justify-between space-y-6">
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="h-12 w-12 rounded-2xl bg-[#E7F0E8] text-[#164E3B] flex items-center justify-center">
                  <GraduationCap className="h-6 w-6" />
                </div>
                <span className="text-xs font-semibold px-3 py-1 rounded-full bg-[#F7F6F1] border border-[#E5E7EB] text-[#164E3B]">
                  For Tenants &amp; Students
                </span>
              </div>

              <div className="space-y-1.5">
                <h2 className="text-xl font-bold text-[#202520]">
                  Continue as Student / Tenant
                </h2>
                <p className="text-xs sm:text-sm text-[#6B7280] leading-relaxed">
                  Find checked PGs, hostels, shared flats, and compatible roommates with direct owner contact.
                </p>
              </div>

              <ul className="space-y-2 text-xs text-[#202520]">
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-[#164E3B] shrink-0" />
                  <span>Search stays across all 36 States &amp; UTs</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-[#164E3B] shrink-0" />
                  <span>Transparent monthly rent, food &amp; electricity bills</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-[#164E3B] shrink-0" />
                  <span>Schedule visits or reserve beds with zero brokerage</span>
                </li>
              </ul>
            </div>

            <div className="space-y-2.5 pt-2">
              <Button
                type="button"
                onClick={() => chooseRole("student", "/student")}
                className="w-full h-11 rounded-xl bg-[#164E3B] hover:bg-[#103C2E] text-white text-sm font-semibold cursor-pointer"
              >
                <span>Continue as Student / Tenant</span>
                <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
              <div className="text-center text-xs text-[#6B7280]">
                Already have a student account?{" "}
                <Link
                  href="/auth/login?role=student"
                  onClick={() => setStoredViewRole("student")}
                  className="font-semibold text-[#164E3B] hover:underline"
                >
                  Student Login
                </Link>
              </div>
            </div>
          </Card>

          {/* Option 2: Property Owner */}
          <Card className="p-6 sm:p-8 rounded-2xl border border-[#E5E7EB] bg-white/95 backdrop-blur-md shadow-md hover:border-[#164E3B] hover:shadow-xl transition-all flex flex-col justify-between space-y-6">
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="h-12 w-12 rounded-2xl bg-[#113829] text-[#F4A261] flex items-center justify-center">
                  <Building2 className="h-6 w-6" />
                </div>
                <span className="text-xs font-semibold px-3 py-1 rounded-full bg-[#FAF9F5] border border-[#E5E7EB] text-[#113829]">
                  Put House on Rent
                </span>
              </div>

              <div className="space-y-1.5">
                <h2 className="text-xl font-bold text-[#202520]">
                  Continue as Property Owner
                </h2>
                <p className="text-xs sm:text-sm text-[#6B7280] leading-relaxed">
                  List your house, PG, hostel, or spare room for free and connect directly with verified tenants.
                </p>
              </div>

              <ul className="space-y-2 text-xs text-[#202520]">
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-[#164E3B] shrink-0" />
                  <span>List properties for free with zero commission</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-[#164E3B] shrink-0" />
                  <span>Manage bed availability, rent tiers &amp; visit requests</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-[#164E3B] shrink-0" />
                  <span>Receive direct verified student inquiries &amp; bookings</span>
                </li>
              </ul>
            </div>

            <div className="space-y-2.5 pt-2">
              <Button
                type="button"
                onClick={() => chooseRole("owner", "/owner")}
                className="w-full h-11 rounded-xl bg-[#113829] hover:bg-[#0D2C20] text-white text-sm font-semibold cursor-pointer"
              >
                <span>Continue as Property Owner</span>
                <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
              <div className="text-center text-xs text-[#6B7280]">
                New property owner?{" "}
                <Link
                  href="/auth/register?role=owner"
                  onClick={() => setStoredViewRole("owner")}
                  className="font-semibold text-[#164E3B] hover:underline"
                >
                  Owner Sign Up / Login
                </Link>
              </div>
            </div>
          </Card>
        </div>
      </div>
    </section>
  );
}
