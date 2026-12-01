"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import { MapPin, ArrowRight, ShieldCheck, Users } from "lucide-react";

export function HeroMotionVisual() {
  return (
    <div className="relative w-full max-w-md mx-auto lg:ml-auto">
      <div className="rounded-2xl bg-white border border-[#E5E7EB] shadow-[0_18px_45px_-18px_rgba(32,37,32,0.18)] overflow-hidden">
        {/* Main Editorial Photo */}
        <div className="relative aspect-[4/3] w-full bg-[#F7F6F1]">
          <Image
            src="https://images.unsplash.com/photo-1555854877-bab0e564b8d5?auto=format&fit=crop&w=900&q=85"
            alt="Sunlit furnished student room in Bhopal"
            fill
            sizes="(max-width: 1024px) 100vw, 440px"
            className="object-cover"
            priority
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/65 via-black/15 to-transparent" />

          {/* Subtle single location tag */}
          <div className="absolute top-3.5 left-3.5 inline-flex items-center gap-1.5 rounded-full bg-white/95 backdrop-blur-xs px-3 py-1 text-xs font-semibold text-[#202520] shadow-xs">
            <MapPin className="h-3.5 w-3.5 text-[#164E3B]" />
            <span>Kolar Road, Bhopal</span>
          </div>

          {/* Caption inside photo */}
          <div className="absolute bottom-3.5 inset-x-4 text-white">
            <div className="flex items-end justify-between gap-3">
              <div>
                <p className="text-xs text-white/80 font-medium">6 min walk to MANIT Gate</p>
                <h3 className="text-lg font-bold tracking-tight leading-snug">
                  Sunrise Haven PG
                </h3>
              </div>
              <div className="text-right shrink-0">
                <span className="text-lg font-extrabold tabular-nums">₹6,500</span>
                <span className="text-xs text-white/80">/mo</span>
              </div>
            </div>
          </div>
        </div>

        {/* Clean, grounded summary strip */}
        <div className="p-4 space-y-3.5 bg-white">
          <div className="flex items-center justify-between text-xs text-[#6B7280]">
            <span>Includes 3 meals, Wi-Fi &amp; housekeeping</span>
            <span className="inline-flex items-center gap-1 font-semibold text-[#164E3B]">
              <ShieldCheck className="h-3.5 w-3.5" />
              Checked
            </span>
          </div>

          {/* Real-feeling roommate peek */}
          <Link
            href="/roommates"
            className="flex items-center justify-between gap-3 p-2.5 rounded-xl bg-[#FAF9F6] border border-[#E5E7EB] hover:border-[#164E3B]/40 transition-colors group"
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="relative h-9 w-9 rounded-full overflow-hidden shrink-0">
                <Image
                  src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=120&q=80"
                  alt="Ananya Iyer"
                  fill
                  sizes="36px"
                  className="object-cover"
                />
              </div>
              <div className="min-w-0">
                <p className="text-xs font-bold text-[#202520] truncate">
                  Ananya I. <span className="font-normal text-[#6B7280]">• MANIT CS</span>
                </p>
                <p className="text-[11px] text-[#6B7280] truncate">
                  Looking for a quiet 2-sharing roommate
                </p>
              </div>
            </div>
            <span className="inline-flex items-center gap-1 text-[11px] font-bold text-[#164E3B] shrink-0 group-hover:translate-x-0.5 transition-transform">
              <Users className="h-3.5 w-3.5" />
              <ArrowRight className="h-3 w-3" />
            </span>
          </Link>
        </div>
      </div>
    </div>
  );
}
