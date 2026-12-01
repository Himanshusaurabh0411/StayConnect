"use client";

import * as React from "react";
import Link from "next/link";
import Image from "next/image";
import { ArrowRight, MapPin } from "lucide-react";
import { Button } from "@/components/ui/button";
import { DEMO_ROOMMATES } from "@/data/demo-data";
import { formatINR } from "@/lib/utils";
import type { FoodType } from "@/data/types";

function formatDietLabel(food: FoodType | string): string {
  switch (food) {
    case "both":
      return "Veg & Non-Veg";
    case "veg":
      return "Pure Veg";
    case "nonveg":
      return "Non-Veg";
    default:
      return "Any diet";
  }
}

export function RoommateCta() {
  const options = [
    {
      title: "Team up to rent a flat",
      desc: "Find 1–2 students in your budget to lease a 2BHK or 3BHK together.",
      href: "/roommates?intent=flatmates_to_rent",
    },
    {
      title: "Fill a spare room",
      desc: "Already have a flat? List the vacant room without broker listings.",
      href: "/roommates?intent=roommate_for_my_flat",
    },
    {
      title: "Take an existing shared room",
      desc: "Move straight into a furnished apartment with Wi-Fi already set up.",
      href: "/roommates?intent=room_in_shared_flat",
    },
  ];

  return (
    <section className="bg-white border-b border-[#E5E7EB] py-10 md:py-14">
      <div className="container-app">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Column */}
          <div className="lg:col-span-6 space-y-5">
            <div>
              <h2 className="text-xl sm:text-2xl font-extrabold text-[#202520] tracking-tight">
                Looking for a compatible roommate?
              </h2>
              <p className="text-sm text-[#6B7280] mt-1 max-w-lg">
                Filter by college or workplace, food habits, sleep schedule, and monthly budget. Phone numbers stay private until you both connect.
              </p>
            </div>

            <div className="divide-y divide-[#E5E7EB] border border-[#E5E7EB] rounded-2xl bg-[#FAF9F6] overflow-hidden">
              {options.map((opt) => (
                <Link
                  key={opt.title}
                  href={opt.href}
                  className="flex items-center justify-between gap-4 p-4 hover:bg-white transition-colors group"
                >
                  <div>
                    <h3 className="text-sm font-bold text-[#202520] group-hover:text-[#164E3B]">
                      {opt.title}
                    </h3>
                    <p className="text-xs text-[#6B7280] mt-0.5">{opt.desc}</p>
                  </div>
                  <ArrowRight className="h-4 w-4 text-[#6B7280] group-hover:text-[#164E3B] group-hover:translate-x-0.5 transition-all shrink-0" />
                </Link>
              ))}
            </div>
          </div>

          {/* Right Column: Clean Flatmate Cards */}
          <div className="lg:col-span-6 space-y-3">
            <div className="flex items-center justify-between text-xs">
              <span className="font-bold text-[#202520]">Recent roommate profiles</span>
              <Link href="/roommates" className="font-bold text-[#164E3B] hover:underline">
                Browse all →
              </Link>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-3">
              {DEMO_ROOMMATES.slice(0, 2).map((rm) => (
                <div
                  key={rm.id}
                  className="rounded-2xl border border-[#E5E7EB] bg-[#FAF9F6] p-4 space-y-2.5"
                >
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="relative h-10 w-10 shrink-0 rounded-full overflow-hidden bg-slate-200">
                        {rm.avatarUrl ? (
                          <Image
                            src={rm.avatarUrl}
                            alt={rm.displayName}
                            fill
                            sizes="40px"
                            className="object-cover"
                          />
                        ) : (
                          <div className="h-full w-full bg-[#E7F0E8] text-[#164E3B] font-bold flex items-center justify-center text-sm">
                            {rm.displayName[0]}
                          </div>
                        )}
                      </div>
                      <div className="min-w-0">
                        <h4 className="font-bold text-sm text-[#202520] truncate">
                          {rm.displayName}, {rm.age}
                        </h4>
                        <p className="text-xs text-[#6B7280] truncate">
                          {rm.occupationDetail} • {rm.city}
                        </p>
                      </div>
                    </div>

                    <span className="text-xs font-bold text-[#164E3B] shrink-0 tabular-nums">
                      {formatINR(rm.monthlyBudgetMin)}–{formatINR(rm.monthlyBudgetMax)}
                    </span>
                  </div>

                  <p className="text-xs text-[#202520] line-clamp-2 leading-relaxed">
                    &ldquo;{rm.introduction}&rdquo;
                  </p>

                  <div className="flex items-center justify-between gap-2 pt-2 border-t border-[#E5E7EB] text-[11px] text-[#6B7280]">
                    <span className="inline-flex items-center gap-1 truncate">
                      <MapPin className="h-3 w-3 text-[#164E3B] shrink-0" />
                      {rm.preferredLocalities.slice(0, 2).join(", ")} • {formatDietLabel(rm.foodPreference)}
                    </span>
                    <Button
                      size="sm"
                      variant="outline"
                      asChild
                      className="h-7 px-2.5 text-xs font-bold bg-white border-[#E5E7EB] text-[#202520] hover:border-[#164E3B]"
                    >
                      <Link href="/roommates">Connect</Link>
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
