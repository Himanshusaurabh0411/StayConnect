"use client";

import * as React from "react";
import Link from "next/link";
import Image from "next/image";
import {
  Users,
  UserPlus,
  Search,
  ArrowRight,
  ShieldCheck,
  HeartHandshake,
  Sparkles,
  MapPin,
  CheckCircle,
  MessageSquare,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { DEMO_ROOMMATES } from "@/data/demo-data";
import { formatINR } from "@/lib/utils";
import type { FoodType, SmokingPreference } from "@/data/types";

// Human-friendly label mappers replacing raw database enum strings
function formatDietLabel(food: FoodType | string): string {
  switch (food) {
    case "both":
      return "Flexitarian / Non-Veg Friendly";
    case "veg":
      return "Pure Veg";
    case "nonveg":
      return "Non-Veg";
    default:
      return "Any Diet";
  }
}

function formatSmokingLabel(smoking: SmokingPreference | string): string {
  switch (smoking) {
    case "no_smoking":
      return "Non-Smoker";
    case "outdoors_only":
      return "Outside Only";
    case "smoking_allowed":
      return "Smoker Friendly";
    default:
      return "Non-Smoker";
  }
}

export function RoommateCta() {
  const options = [
    {
      title: "Find People to Rent a Flat Together",
      desc: "Connect with verified students or IT professionals in your budget to rent a 2BHK/3BHK together.",
      icon: Users,
      href: "/roommates?intent=flatmates_to_rent",
      badge: "Group Renting",
    },
    {
      title: "I Have a Flat and Need a Roommate",
      desc: "Already have an apartment lease? Fill the vacant room with a verified, compatible tenant.",
      icon: UserPlus,
      href: "/roommates?intent=roommate_for_my_flat",
      badge: "List Empty Room",
    },
    {
      title: "I Am Looking for a Room in a Shared Flat",
      desc: "Move into an established shared flat without the hassle of setting up furniture or Wi-Fi.",
      icon: Search,
      href: "/roommates?intent=room_in_shared_flat",
      badge: "Move-in Ready",
    },
  ];

  return (
    <section className="section bg-[#F7F6F1] border-b border-[#E5E7EB] py-14">
      <div className="container-app">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          {/* Left Column: Heading and 3 Action Pathways */}
          <div className="lg:col-span-7 space-y-6">
            <div className="space-y-3">
              <div className="inline-flex items-center gap-1.5 text-xs font-bold text-[#164E3B] uppercase tracking-wider bg-[#E7F0E8] border border-[#C8DEC9] px-3 py-1 rounded-full">
                <HeartHandshake className="h-4 w-4 text-[#164E3B]" />
                <span>Verified Flatmate Match Engine</span>
              </div>
              <h2 className="text-3xl sm:text-4xl font-extrabold text-[#202520] tracking-tight leading-tight">
                Find your people. <br />
                <span className="text-[#164E3B]">Share your space.</span>
              </h2>
              <p className="text-sm sm:text-base text-[#6B7280] leading-relaxed max-w-xl">
                Relocating for college or work? Match with compatible flatmates based on verified occupation,
                budget, sleep schedule, dietary habits, and commute distance.
              </p>
            </div>

            {/* 3 Core Pathway Cards with Spring Feedback */}
            <div className="space-y-3">
              {options.map((opt) => {
                const Icon = opt.icon;
                return (
                  <Link
                    key={opt.title}
                    href={opt.href}
                    className="group block p-4 rounded-2xl border border-[#E5E7EB] bg-white transition-all duration-240 ease-spring hover:border-[#164E3B]/60 hover:shadow-lg card-hover-system hover:-translate-y-1 active-press"
                  >
                    <div className="flex items-start gap-3.5">
                      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#E7F0E8] text-[#164E3B] border border-[#C8DEC9] group-hover:bg-[#164E3B] group-hover:text-white transition-colors duration-200">
                        <Icon className="h-5 w-5" />
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center justify-between gap-2">
                          <h3 className="font-bold text-sm text-[#202520] tracking-tight group-hover:text-[#164E3B] transition-colors">
                            {opt.title}
                          </h3>
                          <span className="text-[10px] bg-[#F7F6F1] text-[#6B7280] font-bold px-2 py-0.5 rounded border border-[#E5E7EB]">
                            {opt.badge}
                          </span>
                        </div>
                        <p className="text-xs text-[#6B7280] mt-1 leading-relaxed">
                          {opt.desc}
                        </p>
                      </div>
                      <ArrowRight className="h-4 w-4 text-slate-500 group-hover:text-[#164E3B] group-hover:translate-x-1.5 transition-all duration-200 ease-spring shrink-0 mt-1" />
                    </div>
                  </Link>
                );
              })}
            </div>

            {/* Privacy Promise Notice */}
            <div className="flex items-center gap-2.5 text-xs text-[#475569] bg-white p-3.5 rounded-xl border border-[#E2E8F0] shadow-2xs">
              <ShieldCheck className="h-4 w-4 text-[#059669] shrink-0" />
              <span>
                <strong className="text-[#0F172A]">Privacy Guaranteed:</strong> Phone numbers and exact addresses remain private until mutual connection acceptance.
              </span>
            </div>
          </div>

          {/* Right Column: High-Fidelity Roommate Match Cards */}
          <div className="lg:col-span-5 space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="relative flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500" />
                </span>
                <h3 className="text-xs font-bold uppercase tracking-wider text-[#0F172A]">
                  Active Verified Matches
                </h3>
              </div>
              <Link
                href="/roommates"
                className="text-xs font-bold text-[#EA580C] hover:underline flex items-center gap-1"
              >
                <span>View all profiles</span>
                <ArrowRight className="h-3 w-3" />
              </Link>
            </div>

            {/* Profile Cards with Spring Hover Lift */}
            <div className="space-y-4">
              {DEMO_ROOMMATES.slice(0, 2).map((rm) => {
                const matchScore = rm.matchScore || 92;
                return (
                  <div
                    key={rm.id}
                    className="rounded-3xl border border-[#E2E8F0] bg-white shadow-xs p-4 sm:p-5 space-y-3.5 hover:border-emerald-300 hover:shadow-xl card-hover-system hover:-translate-y-1.5 transition-all duration-240 ease-spring"
                  >
                    {/* Header: Avatar, Name, Verified Badge, and Match % Ring */}
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-3">
                        {/* Realistic User Portrait */}
                        <div className="relative h-12 w-12 shrink-0 rounded-full overflow-hidden border-2 border-emerald-500/80 shadow-2xs">
                          {rm.avatarUrl ? (
                            <Image
                              src={rm.avatarUrl}
                              alt={rm.displayName}
                              fill
                              sizes="48px"
                              className="object-cover"
                            />
                          ) : (
                            <div className="h-full w-full bg-orange-100 text-[#EA580C] font-black flex items-center justify-center text-sm">
                              {rm.displayName[0]}
                            </div>
                          )}
                          <div className="absolute bottom-0 right-0 h-3 w-3 rounded-full bg-emerald-500 border-2 border-white" />
                        </div>

                        <div>
                          <div className="flex items-center gap-1.5">
                            <h4 className="font-extrabold text-sm text-[#0F172A] tracking-[-0.02em]">
                              {rm.displayName}
                            </h4>
                            <span className="text-xs text-[#64748B] font-medium">
                              ({rm.age} yrs)
                            </span>
                          </div>
                          <p className="text-xs text-[#475569] font-medium mt-0.5">
                            {rm.occupationDetail} • <span className="text-[#0F172A] font-semibold">{rm.city}</span>
                          </p>
                        </div>
                      </div>

                      {/* Visual Compatibility Match % Ring */}
                      <div className="flex items-center gap-2">
                        <div className="relative flex items-center justify-center shrink-0">
                          <svg className="w-11 h-11 transform -rotate-90" viewBox="0 0 36 36">
                            <path
                              className="text-slate-100"
                              strokeWidth="3.2"
                              stroke="currentColor"
                              fill="none"
                              d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                            />
                            <path
                              className="text-[#059669]"
                              strokeDasharray={`${matchScore}, 100`}
                              strokeWidth="3.2"
                              strokeLinecap="round"
                              stroke="currentColor"
                              fill="none"
                              d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                            />
                          </svg>
                          <div className="absolute flex flex-col items-center justify-center text-center">
                            <span className="text-[11px] font-black text-[#059669] font-mono-numbers tabular-nums leading-none">
                              {matchScore}%
                            </span>
                            <span className="text-[7.5px] font-bold text-[#64748B] uppercase tracking-tight">
                              Match
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Clean Curated Lifestyle Badges */}
                    <div className="flex flex-wrap gap-1.5 text-[11px]">
                      <span className="bg-[#F8FAFC] border border-[#E2E8F0] px-2.5 py-1 rounded-md text-[#0F172A] font-bold tabular-nums font-mono-numbers">
                        Budget: {formatINR(rm.monthlyBudgetMin)}–{formatINR(rm.monthlyBudgetMax)}
                      </span>
                      <span className="bg-emerald-50 border border-emerald-200/80 px-2 py-1 rounded-md text-[#059669] font-bold">
                        {formatDietLabel(rm.foodPreference)}
                      </span>
                      <span className="bg-slate-50 border border-[#E2E8F0] px-2 py-1 rounded-md text-[#334155] font-semibold">
                        {formatSmokingLabel(rm.smokingPreference)}
                      </span>
                      <span className="bg-slate-50 border border-[#E2E8F0] px-2 py-1 rounded-md text-[#334155] font-semibold">
                        {rm.lifestyle && (rm.lifestyle as any).earlyRiser ? "🌅 Early Riser" : "🌙 Night Owl"}
                      </span>
                    </div>

                    {/* Bio Quote */}
                    <p className="text-xs text-[#334155] leading-relaxed italic bg-[#FAF9F6] p-2.5 rounded-xl border border-[#E2E8F0]/70">
                      &ldquo;{rm.introduction}&rdquo;
                    </p>

                    {/* Card Footer: Localities & Connect CTA */}
                    <div className="pt-2 border-t border-[#F1F5F9] flex items-center justify-between gap-2">
                      <div className="flex items-center gap-1 text-[11px] text-[#64748B] truncate max-w-[65%]">
                        <MapPin className="h-3 w-3 text-[#EA580C] shrink-0" />
                        <span className="truncate">Near {rm.preferredLocalities.slice(0, 2).join(", ")}</span>
                      </div>
                      <Button
                        size="sm"
                        asChild
                        className="text-xs h-7 px-3 bg-[#0F172A] hover:bg-[#EA580C] text-white font-bold transition-colors shadow-2xs"
                      >
                        <Link href="/roommates">
                          <MessageSquare className="h-3 w-3 mr-1" />
                          <span>Connect</span>
                        </Link>
                      </Button>
                    </div>
                  </div>
                );
              })}
            </div>

            <Button
              size="lg"
              className="w-full bg-[#EA580C] hover:bg-[#C2410C] text-white font-bold text-sm shadow-xs transition-colors"
              asChild
            >
              <Link href="/roommates">
                Explore Full Roommate Network →
              </Link>
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
}
