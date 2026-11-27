"use client";

import * as React from "react";
import Link from "next/link";
import { ShieldCheck, Heart, MapPin, Home } from "lucide-react";
import { Separator } from "@/components/ui/separator";

export function Footer() {
  return (
    <footer className="border-t border-[#164E3B] bg-[#103C2E] text-white">
      <div className="container-app py-12 lg:py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-8 lg:gap-12">
          {/* Brand Info */}
          <div className="lg:col-span-2 space-y-4">
            <Link href="/" className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#164E3B] text-white shadow-xs">
                <Home className="h-5 w-5 text-white" />
              </div>
              <div className="flex flex-col">
                <span className="text-xl font-extrabold tracking-[-0.025em] text-white leading-none">
                  Stay<span className="text-[#F4A261]">Connect</span>
                </span>
                <span className="text-[10px] font-semibold text-emerald-200/70 tracking-wider uppercase mt-1">
                  Student Accommodation • Zero Brokerage
                </span>
              </div>
            </Link>
            <p className="text-sm text-emerald-100/80 max-w-sm leading-relaxed">
              India&apos;s student-first accommodation &amp; roommate discovery platform.
              Connecting verified property owners directly with students and professionals without middlemen or brokerage.
            </p>
            <div className="flex flex-wrap items-center gap-2.5 text-xs">
              <div className="flex items-center gap-1.5 rounded-lg bg-emerald-950/60 border border-emerald-500/30 px-2.5 py-1 text-emerald-300 font-semibold">
                <ShieldCheck className="h-3.5 w-3.5 text-emerald-400" />
                <span>Zero Brokerage Guarantee</span>
              </div>
              <div className="flex items-center gap-1.5 rounded-lg bg-white/5 border border-white/10 px-2.5 py-1 text-emerald-100/90">
                <MapPin className="h-3.5 w-3.5 text-[#F4A261]" />
                <span>Pan-India Coverage</span>
              </div>
            </div>
          </div>

          {/* Stays in Top Cities */}
          <div className="space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#F4A261]">
              Top Cities
            </h3>
            <ul className="space-y-2 text-sm text-emerald-100/80">
              <li><Link href="/properties?city=bhopal" className="hover:text-white transition-colors">Bhopal Stays</Link></li>
              <li><Link href="/properties?city=bangalore" className="hover:text-white transition-colors">Bangalore Stays</Link></li>
              <li><Link href="/properties?city=mumbai" className="hover:text-white transition-colors">Mumbai Stays</Link></li>
              <li><Link href="/properties?city=delhi" className="hover:text-white transition-colors">Delhi NCR Stays</Link></li>
              <li><Link href="/properties?city=pune" className="hover:text-white transition-colors">Pune Stays</Link></li>
              <li><Link href="/properties?city=hyderabad" className="hover:text-white transition-colors">Hyderabad Stays</Link></li>
            </ul>
          </div>

          {/* Categories */}
          <div className="space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#F4A261]">
              Accommodations
            </h3>
            <ul className="space-y-2 text-sm text-emerald-100/80">
              <li><Link href="/properties?type=pg" className="hover:text-white transition-colors">Boys &amp; Girls PGs</Link></li>
              <li><Link href="/properties?type=hostel" className="hover:text-white transition-colors">Student Hostels</Link></li>
              <li><Link href="/properties?type=flat" className="hover:text-white transition-colors">1BHK &amp; 2BHK Flats</Link></li>
              <li><Link href="/properties?type=coliving" className="hover:text-white transition-colors">Co-living Spaces</Link></li>
              <li><Link href="/roommates" className="hover:text-white transition-colors">Find a Roommate</Link></li>
              <li><Link href="/owner" className="hover:text-white transition-colors">Property Owner Portal</Link></li>
            </ul>
          </div>

          {/* Trust & Safety */}
          <div className="space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#F4A261]">
              Trust &amp; Legal
            </h3>
            <ul className="space-y-2 text-sm text-emerald-100/80">
              <li><Link href="/safety" className="hover:text-white transition-colors">Safety Standards</Link></li>
              <li><Link href="/safety#verification" className="hover:text-white transition-colors">Verification Process</Link></li>
              <li><Link href="/saved" className="hover:text-white transition-colors">Saved Shortlist</Link></li>
              <li><Link href="/properties" className="hover:text-white transition-colors">True Cost Breakdown</Link></li>
            </ul>
          </div>
        </div>

        <div className="mt-12 pt-8 border-t border-emerald-800/40 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-emerald-200/60">
          <p>© 2026 StayConnect Technologies. Ground-level student housing across India.</p>
          <div className="flex items-center gap-1">
            <span>Built for Indian students with</span>
            <Heart className="h-3 w-3 fill-[#F4A261] text-[#F4A261] inline" />
            <span>and zero brokerage.</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
