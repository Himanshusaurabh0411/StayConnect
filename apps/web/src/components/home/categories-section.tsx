"use client";

import * as React from "react";
import Link from "next/link";
import Image from "next/image";
import {
  GraduationCap,
  Sparkles,
  Building,
  Users,
  ArrowUpRight,
  ShieldCheck,
  CheckCircle2,
  Check,
  Zap,
  Lock,
} from "lucide-react";
import { RevealOnScroll } from "@/components/ui/reveal-on-scroll";

export function CategoriesSection() {
  return (
    <section className="section bg-[#F7F6F1] border-b border-[#E5E7EB] py-14 md:py-20">
      <div className="container-app">
        {/* Section Header */}
        <RevealOnScroll direction="up">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-8 sm:mb-10 gap-4">
            <div>
              <div className="inline-flex items-center gap-1.5 text-xs font-bold text-[#164E3B] bg-[#E7F0E8] border border-[#C8DEC9] px-3 py-1 rounded-full mb-2.5 shadow-2xs">
                <ShieldCheck className="h-3.5 w-3.5 text-[#164E3B]" />
                <span>EXPLORE BY LIFESTYLE</span>
              </div>
              <h2 className="text-2xl sm:text-3xl md:text-4xl font-black text-[#202520] tracking-tight">
                Choose how you want to live.
              </h2>
              <p className="text-sm sm:text-base text-[#6B7280] max-w-2xl mt-1 leading-relaxed">
                From full-service student hostels with 3 daily meals to private studios, shared flats, and zero-deposit options.
              </p>
            </div>
            <Link
              href="/properties"
              className="text-xs font-bold text-[#164E3B] hover:text-[#103C2E] flex items-center gap-1.5 transition-colors group self-start sm:self-auto cursor-pointer"
            >
              <span>Explore all verified stays</span>
              <ArrowUpRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </Link>
          </div>
        </RevealOnScroll>

        {/* ── Asymmetric Bento Grid (4-column desktop, 2-column tablet, 1-column mobile) ── */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 lg:gap-5">
          {/* 1. Large Feature Tile (2x2 span): Student PGs & Campus Hostels */}
          <RevealOnScroll
            className="md:col-span-2 lg:col-span-2 lg:row-span-2"
            staggerIndex={0}
          >
            <Link
              href="/properties?type=pg"
              className="group relative flex flex-col justify-between h-full min-h-[420px] rounded-3xl border border-[#E5E7EB] bg-white overflow-hidden shadow-2xs hover:border-[#164E3B]/60 hover:shadow-[0_12px_40px_-10px_rgba(22,78,59,0.22)] transition-all duration-300 ease-spring cursor-pointer"
            >
              {/* Background Image Container with GPU-accelerated Spring Scale */}
              <div className="absolute inset-0 z-0 overflow-hidden">
                <Image
                  src="https://images.unsplash.com/photo-1555854877-bab0e564b8d5?auto=format&fit=crop&w=1200&q=80"
                  alt="Student PGs & Campus Hostels"
                  fill
                  sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 50vw"
                  className="object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
                />
                {/* Dark Gradient Overlay for Contrast */}
                <div className="absolute inset-0 bg-gradient-to-t from-[#103C2E] via-[#103C2E]/75 to-transparent z-10" />
              </div>

              {/* Top Badges & Live Verified Count */}
              <div className="relative z-20 p-5 sm:p-6 flex items-start justify-between gap-3">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center gap-1.5 rounded-xl bg-white/95 backdrop-blur-md px-3 py-1 text-xs font-bold text-[#202520] shadow-xs">
                    <GraduationCap className="h-4 w-4 text-[#164E3B]" />
                    <span>Campus Hostels &amp; PGs</span>
                  </span>
                  <span className="inline-flex items-center rounded-xl bg-[#F4A261] px-2.5 py-1 text-xs font-extrabold text-[#202520] shadow-xs">
                    Meals + Wi-Fi Included
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="inline-flex items-center rounded-lg bg-black/60 backdrop-blur-md border border-white/20 px-2.5 py-1 text-[11px] font-mono font-bold text-white tabular-nums">
                    140+ Verified
                  </span>
                  <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/20 backdrop-blur-md text-white border border-white/30 group-hover:bg-[#164E3B] transition-colors">
                    <ArrowUpRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1 group-hover:-translate-y-1" />
                  </div>
                </div>
              </div>

              {/* Bottom Content Area */}
              <div className="relative z-20 p-5 sm:p-6 space-y-3">
                <h3 className="text-2xl sm:text-3xl font-black text-white tracking-tight group-hover:text-emerald-200 transition-colors">
                  Student PGs &amp; Campus Hostels
                </h3>
                <p className="text-xs sm:text-sm text-gray-200 line-clamp-2 max-w-lg leading-relaxed">
                  Fully-managed accommodation with 3 daily home-style meals, 200 Mbps Wi-Fi, biometric security, and daily housekeeping near major Indian universities.
                </p>
                <div className="flex flex-wrap items-center gap-2 pt-1">
                  {["3 Daily Meals", "Wi-Fi & Laundry", "Biometric Gate", "Study Desk"].map((h) => (
                    <span
                      key={h}
                      className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-100 bg-white/15 backdrop-blur-md px-2.5 py-0.5 rounded-lg border border-white/10"
                    >
                      <Check className="h-3 w-3 text-emerald-300" />
                      <span>{h}</span>
                    </span>
                  ))}
                </div>
              </div>
            </Link>
          </RevealOnScroll>

          {/* 2. Wide Tile (2x1 span): Fully Furnished Co-Living Studios */}
          <RevealOnScroll
            className="md:col-span-2 lg:col-span-2"
            staggerIndex={1}
          >
            <Link
              href="/properties?type=coliving"
              className="group relative flex flex-col justify-between h-full min-h-[220px] rounded-3xl border border-[#E5E7EB] bg-white overflow-hidden shadow-2xs hover:border-[#164E3B]/60 hover:shadow-[0_12px_40px_-10px_rgba(22,78,59,0.22)] transition-all duration-300 ease-spring cursor-pointer"
            >
              <div className="absolute inset-0 z-0 overflow-hidden">
                <Image
                  src="https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?auto=format&fit=crop&w=900&q=80"
                  alt="Fully Furnished Co-Living Studios"
                  fill
                  sizes="(max-width: 768px) 100vw, 50vw"
                  className="object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#103C2E] via-[#103C2E]/75 to-transparent z-10" />
              </div>

              <div className="relative z-20 p-5 flex items-start justify-between gap-3">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center gap-1.5 rounded-xl bg-white/95 backdrop-blur-md px-3 py-1 text-xs font-bold text-[#202520] shadow-xs">
                    <Sparkles className="h-3.5 w-3.5 text-[#164E3B]" />
                    <span>Co-Living Studios</span>
                  </span>
                  <span className="inline-flex items-center rounded-xl bg-[#E7F0E8] border border-[#C8DEC9] px-2.5 py-1 text-xs font-bold text-[#164E3B]">
                    Wi-Fi + Housekeeping Included
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="inline-flex items-center rounded-lg bg-black/60 backdrop-blur-md border border-white/20 px-2 py-0.5 text-[11px] font-mono font-bold text-white">
                    85+ Studios
                  </span>
                  <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-white/20 backdrop-blur-md text-white border border-white/30 group-hover:bg-[#164E3B] transition-colors">
                    <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-1 group-hover:-translate-y-1" />
                  </div>
                </div>
              </div>

              <div className="relative z-20 p-5 space-y-1.5">
                <h3 className="text-xl font-black text-white tracking-tight group-hover:text-emerald-200 transition-colors">
                  Fully Furnished Co-Living Studios
                </h3>
                <p className="text-xs text-gray-200 line-clamp-1">
                  Coworking lounges, high-speed fiber, gym access, and vibrant community weekend mixers.
                </p>
              </div>
            </Link>
          </RevealOnScroll>

          {/* 3. Standard Tile (1x1 span): Private Single Rooms */}
          <RevealOnScroll
            className="md:col-span-1 lg:col-span-1"
            staggerIndex={2}
          >
            <Link
              href="/properties?type=pg&room=single"
              className="group relative flex flex-col justify-between h-full min-h-[220px] rounded-3xl border border-[#E5E7EB] bg-white overflow-hidden shadow-2xs hover:border-[#164E3B]/60 hover:shadow-[0_12px_40px_-10px_rgba(22,78,59,0.22)] transition-all duration-300 ease-spring cursor-pointer"
            >
              <div className="absolute inset-0 z-0 overflow-hidden">
                <Image
                  src="https://images.unsplash.com/photo-1595526114035-0d45ed16cfbf?auto=format&fit=crop&w=600&q=80"
                  alt="Private Single Rooms"
                  fill
                  sizes="(max-width: 768px) 100vw, 25vw"
                  className="object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#103C2E] via-[#103C2E]/80 to-transparent z-10" />
              </div>

              <div className="relative z-20 p-4 flex items-start justify-between gap-2">
                <span className="inline-flex items-center gap-1 rounded-lg bg-white/95 backdrop-blur-md px-2.5 py-1 text-[11px] font-bold text-[#202520]">
                  <Lock className="h-3 w-3 text-[#164E3B]" />
                  <span>Single Rooms</span>
                </span>
                <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-white/20 backdrop-blur-md text-white border border-white/30 group-hover:bg-[#164E3B] transition-colors">
                  <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-1 group-hover:-translate-y-1" />
                </div>
              </div>

              <div className="relative z-20 p-4 space-y-1">
                <span className="text-[10px] font-extrabold uppercase tracking-wider text-amber-300 block">
                  Zero Roommate Lock-In
                </span>
                <h3 className="text-lg font-black text-white tracking-tight group-hover:text-emerald-200 transition-colors">
                  Private Single Rooms
                </h3>
                <p className="text-[11px] text-gray-200 line-clamp-1">
                  Attached bath &amp; work desk
                </p>
              </div>
            </Link>
          </RevealOnScroll>

          {/* 4. Standard Tile (1x1 span): Shared 2/3-Bed Flats */}
          <RevealOnScroll
            className="md:col-span-1 lg:col-span-1"
            staggerIndex={3}
          >
            <Link
              href="/properties?type=flat"
              className="group relative flex flex-col justify-between h-full min-h-[220px] rounded-3xl border border-[#E5E7EB] bg-white overflow-hidden shadow-2xs hover:border-[#164E3B]/60 hover:shadow-[0_12px_40px_-10px_rgba(22,78,59,0.22)] transition-all duration-300 ease-spring cursor-pointer"
            >
              <div className="absolute inset-0 z-0 overflow-hidden">
                <Image
                  src="https://images.unsplash.com/photo-1568605117036-5fe5e7bab0b7?auto=format&fit=crop&w=600&q=80"
                  alt="Shared 2/3-Bed Flats"
                  fill
                  sizes="(max-width: 768px) 100vw, 25vw"
                  className="object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#103C2E] via-[#103C2E]/80 to-transparent z-10" />
              </div>

              <div className="relative z-20 p-4 flex items-start justify-between gap-2">
                <span className="inline-flex items-center gap-1 rounded-lg bg-white/95 backdrop-blur-md px-2.5 py-1 text-[11px] font-bold text-[#202520]">
                  <Building className="h-3 w-3 text-[#164E3B]" />
                  <span>Gated Flats</span>
                </span>
                <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-white/20 backdrop-blur-md text-white border border-white/30 group-hover:bg-[#164E3B] transition-colors">
                  <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-1 group-hover:-translate-y-1" />
                </div>
              </div>

              <div className="relative z-20 p-4 space-y-1">
                <span className="inline-block text-[10px] font-bold text-[#202520] bg-[#F4A261] px-2 py-0.5 rounded-md">
                  Split ₹6,500/mo
                </span>
                <h3 className="text-lg font-black text-white tracking-tight group-hover:text-emerald-200 transition-colors">
                  Shared 2/3-Bed Flats
                </h3>
                <p className="text-[11px] text-gray-200 line-clamp-1">
                  Zero brokerage, direct owner
                </p>
              </div>
            </Link>
          </RevealOnScroll>

          {/* 5. Accent Full-Width Banner Tile (col-span-full): Zero-Deposit & Flexible Stays */}
          <RevealOnScroll
            className="md:col-span-2 lg:col-span-4"
            staggerIndex={4}
          >
            <Link
              href="/properties?deposit=zero"
              className="group relative flex flex-col sm:flex-row items-stretch sm:items-center justify-between p-6 sm:p-7 rounded-3xl border border-[#C8DEC9] bg-gradient-to-r from-[#164E3B] via-[#103C2E] to-[#164E3B] text-white overflow-hidden shadow-md hover:shadow-xl transition-all duration-300 ease-spring cursor-pointer"
            >
              {/* Subtle Ambient Radial Highlight */}
              <div className="absolute -right-16 -top-16 w-64 h-64 bg-emerald-400/10 rounded-full blur-2xl pointer-events-none" />

              <div className="relative z-10 space-y-2 max-w-2xl">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/20 backdrop-blur-md text-xs font-extrabold text-white border border-white/20">
                    <Zap className="h-3.5 w-3.5 text-amber-300" />
                    <span>Direct Owner Verified</span>
                  </span>
                  <span className="inline-flex items-center rounded-full bg-emerald-400/20 text-emerald-200 px-2.5 py-0.5 text-xs font-bold border border-emerald-400/30">
                    95+ Available Now
                  </span>
                </div>
                <h3 className="text-xl sm:text-2xl font-black text-white tracking-tight">
                  Zero-Deposit &amp; Flexible Monthly Stays
                </h3>
                <p className="text-xs sm:text-sm text-gray-200 leading-relaxed">
                  Move in with just 1st month&apos;s rent. No hefty 6-month lock-in deposits, instant Aadhaar KYC verification, and 24-hour refund clearance guaranteed upon checkout.
                </p>
              </div>

              <div className="relative z-10 mt-4 sm:mt-0 sm:ml-6 shrink-0 flex items-center">
                <span className="inline-flex items-center gap-2 px-5 py-3 rounded-2xl bg-white text-[#164E3B] font-extrabold text-sm shadow-md group-hover:bg-[#E7F0E8] transition-colors">
                  <span>Explore Zero-Deposit Stays</span>
                  <ArrowUpRight className="h-4 w-4 transition-transform group-hover:translate-x-1 group-hover:-translate-y-1" />
                </span>
              </div>
            </Link>
          </RevealOnScroll>
        </div>
      </div>
    </section>
  );
}
