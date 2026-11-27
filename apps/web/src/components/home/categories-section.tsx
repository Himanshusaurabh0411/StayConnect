"use client";

import * as React from "react";
import Link from "next/link";
import Image from "next/image";
import {
  GraduationCap,
  Sparkles,
  Building,
  Users,
  ArrowRight,
  ShieldCheck,
  CheckCircle2,
} from "lucide-react";

interface BentoCategory {
  id: string;
  title: string;
  tagline: string;
  description: string;
  count: string;
  badge: string;
  highlights: string[];
  imageUrl: string;
  href: string;
  icon: React.ElementType;
}

const BENTO_CATEGORIES: BentoCategory[] = [
  {
    id: "pg-hostels",
    title: "Student PGs & Hostels",
    tagline: "Meals + Wi-Fi Included",
    description:
      "Fully furnished rooms with 3 daily home-style meals, high-speed Wi-Fi, laundry, and daily housekeeping near major campuses.",
    count: "450+ Stays",
    badge: "Most Popular for Students",
    highlights: ["3 Daily Meals", "Wi-Fi & Laundry", "Biometric Access"],
    imageUrl:
      "https://images.unsplash.com/photo-1582268611958-ebfd161ef9cf?auto=format&fit=crop&w=900&q=80",
    href: "/properties?type=pg",
    icon: GraduationCap,
  },
  {
    id: "coliving",
    title: "Managed Co-Living",
    tagline: "Modern Studios & Community",
    description:
      "Premium studio suites for tech and finance professionals featuring coworking spaces, gym access, and vibrant weekend events.",
    count: "180+ Spaces",
    badge: "Curated for Professionals",
    highlights: ["Coworking Lounges", "Fitness Centers", "Flexible 3-Mo Leases"],
    imageUrl:
      "https://images.unsplash.com/photo-1576941089067-2de3c901e126?auto=format&fit=crop&w=900&q=80",
    href: "/properties?type=coliving",
    icon: Sparkles,
  },
  {
    id: "flats",
    title: "Full Flats & Apartments",
    tagline: "1BHK / 2BHK / 3BHK Zero Brokerage",
    description:
      "Direct owner gated society apartments. Rent independently or with friends without paying 1-month broker commissions.",
    count: "320+ Direct Flats",
    badge: "100% Zero Brokerage",
    highlights: ["Direct Owner Lease", "Gated Security", "Parking Included"],
    imageUrl:
      "https://images.unsplash.com/photo-1568605117036-5fe5e7bab0b7?auto=format&fit=crop&w=900&q=80",
    href: "/properties?type=flat",
    icon: Building,
  },
  {
    id: "flatmates",
    title: "Shared Rooms & Flatmates",
    tagline: "Move-in Ready Beds",
    description:
      "Furnished master and twin bedrooms inside established apartments. Split security deposit and live with verified peers.",
    count: "600+ Open Beds",
    badge: "Instant Move-In",
    highlights: ["Verified Profiles", "Split Deposit", "Move In Tomorrow"],
    imageUrl:
      "https://images.unsplash.com/photo-1595526114035-0d45ed16cfbf?auto=format&fit=crop&w=900&q=80",
    href: "/roommates",
    icon: Users,
  },
];

export function CategoriesSection() {
  return (
    <section className="section bg-[#F7F6F1] border-b border-[#E5E7EB] py-14">
      <div className="container-app">
        {/* Section Header */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-8 gap-4">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-bold text-[#164E3B] bg-[#E7F0E8] border border-[#C8DEC9] px-2.5 py-0.5 rounded-full mb-2">
              <ShieldCheck className="h-3.5 w-3.5 text-[#164E3B]" />
              <span>CURATED LIVING FORMATS</span>
            </div>
            <h2 className="section-heading text-[#202520]">
              Choose how you want to live
            </h2>
            <p className="section-subheading text-[#6B7280] max-w-2xl">
              From full-service student hostels with daily meals to zero-brokerage apartments and roommate matching.
            </p>
          </div>
          <Link
            href="/properties"
            className="text-xs font-bold text-[#164E3B] hover:text-[#103C2E] flex items-center gap-1 transition-colors group"
          >
            <span>Explore all verified stays</span>
            <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
          </Link>
        </div>

        {/* 4 Distinct Bento Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5 lg:gap-6">
          {BENTO_CATEGORIES.map((cat) => {
            const Icon = cat.icon;
            return (
              <Link
                key={cat.id}
                href={cat.href}
                className="group relative rounded-3xl border border-[#E5E7EB] bg-white overflow-hidden shadow-2xs hover:border-[#164E3B]/60 hover:shadow-2xl card-hover-system hover:-translate-y-1.5 active-press transition-all duration-240 ease-spring flex flex-col justify-between min-h-[350px]"
              >
                {/* Background Image Container with Spring Scale */}
                <div className="absolute inset-0 z-0 overflow-hidden">
                  <Image
                    src={cat.imageUrl}
                    alt={cat.title}
                    fill
                    sizes="(max-width: 768px) 100vw, 50vw"
                    className="object-cover transition-transform duration-500 ease-spring group-hover:scale-105"
                  />
                  {/* Subtle dark gradient overlay to ensure crystal clear contrast */}
                  <div className="absolute inset-0 bg-gradient-to-t from-[#103C2E] via-[#103C2E]/80 to-[#103C2E]/35 z-10" />
                </div>

                {/* Top Badges & Listing Count */}
                <div className="relative z-20 p-5 sm:p-6 flex items-start justify-between gap-3">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="inline-flex items-center gap-1.5 rounded-lg bg-white/95 backdrop-blur-md px-2.5 py-1 text-xs font-bold text-[#202520] shadow-xs">
                      <Icon className="h-3.5 w-3.5 text-[#164E3B]" />
                      <span>{cat.badge}</span>
                    </span>
                    <span className="inline-flex items-center rounded-lg bg-[#F4A261] px-2.5 py-1 text-xs font-bold text-[#202520] shadow-xs">
                      {cat.tagline}
                    </span>
                  </div>

                  <span className="inline-flex items-center rounded-md bg-black/50 backdrop-blur-md border border-white/20 px-2.5 py-1 text-[11px] font-extrabold text-white tabular-nums font-mono">
                    {cat.count}
                  </span>
                </div>

                {/* Bottom Content Area */}
                <div className="relative z-20 p-5 sm:p-6 space-y-3.5">
                  <div>
                    <h3 className="text-xl sm:text-2xl font-extrabold text-white tracking-tight group-hover:text-emerald-200 transition-colors">
                      {cat.title}
                    </h3>
                    <p className="text-xs sm:text-sm text-emerald-50/90 mt-1.5 leading-relaxed line-clamp-2">
                      {cat.description}
                    </p>
                  </div>

                  {/* Feature Highlights Strip */}
                  <div className="flex flex-wrap items-center gap-2 pt-1">
                    {cat.highlights.map((feat) => (
                      <span
                        key={feat}
                        className="inline-flex items-center gap-1 rounded-md bg-white/15 backdrop-blur-md border border-white/15 px-2 py-0.5 text-[11px] font-medium text-white"
                      >
                        <CheckCircle2 className="h-3 w-3 text-emerald-300 shrink-0" />
                        <span>{feat}</span>
                      </span>
                    ))}
                  </div>

                  {/* Explore Button */}
                  <div className="pt-2 flex items-center justify-between border-t border-white/15 text-xs font-bold text-white group-hover:text-emerald-200 transition-colors">
                    <span>Browse available properties</span>
                    <span className="inline-flex items-center gap-1 text-[#F4A261] group-hover:text-emerald-200 group-hover:translate-x-1 transition-all">
                      <span>View Listings</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </span>
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
}
