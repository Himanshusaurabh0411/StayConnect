"use client";

import * as React from "react";
import Link from "next/link";
import Image from "next/image";
import { ArrowRight } from "lucide-react";

const CATEGORIES = [
  {
    title: "Student PGs & Hostels",
    subtitle: "3 daily meals, Wi-Fi & laundry",
    count: "140+ places",
    href: "/properties?type=pg",
    image: "https://images.unsplash.com/photo-1555854877-bab0e564b8d5?auto=format&fit=crop&w=700&q=80",
  },
  {
    title: "Co-Living Studios",
    subtitle: "Private room, shared lounge & gym",
    count: "85+ places",
    href: "/properties?type=coliving",
    image: "https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?auto=format&fit=crop&w=700&q=80",
  },
  {
    title: "Private Single Rooms",
    subtitle: "Attached bath & quiet study space",
    count: "95+ places",
    href: "/properties?type=pg&room=single",
    image: "https://images.unsplash.com/photo-1595526114035-0d45ed16cfbf?auto=format&fit=crop&w=700&q=80",
  },
  {
    title: "Shared 2 & 3BHK Flats",
    subtitle: "Split rent directly with owners",
    count: "110+ places",
    href: "/properties?type=flat",
    image: "https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?auto=format&fit=crop&w=700&q=80",
  },
];

export function CategoriesSection() {
  return (
    <section className="relative bg-[#faf9f5] border-b border-[#E5E7EB] pt-6 pb-12 md:pt-8 md:pb-16 overflow-hidden">
      {/* Subtle architectural floorplan/blueprint linework continuation from Hero */}
      <div
        className="absolute inset-0 pointer-events-none select-none opacity-[0.045]"
        aria-hidden="true"
        style={{
          backgroundImage: `
            linear-gradient(to right, #113829 1px, transparent 1px),
            linear-gradient(to bottom, #113829 1px, transparent 1px),
            radial-gradient(circle at 24px 24px, #113829 1px, transparent 1px)
          `,
          backgroundSize: "72px 72px, 72px 72px, 36px 36px",
        }}
      />

      <div className="container-app relative z-10">
        <div className="flex items-end justify-between gap-4 mb-6">
          <div>
            <h2 className="text-xl sm:text-2xl font-extrabold text-[#113829] tracking-tight">
              Choose how you want to live.
            </h2>
            <p className="text-sm text-[#6B7280] mt-0.5">
              Hostels with daily meals, private rooms, or shared apartments.
            </p>
          </div>
          <Link
            href="/properties"
            className="text-xs font-bold text-[#113829] hover:underline inline-flex items-center gap-1 shrink-0"
          >
            <span>See all</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {CATEGORIES.map((item) => (
            <Link
              key={item.title}
              href={item.href}
              className="group rounded-2xl border border-[#E5E7EB] bg-white overflow-hidden hover:border-[#113829]/50 hover:shadow-md transition-all"
            >
              <div className="relative h-36 w-full bg-slate-100 overflow-hidden">
                <Image
                  src={item.image}
                  alt={item.title}
                  fill
                  sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                  className="object-cover transition-transform duration-300 group-hover:scale-105"
                />
              </div>
              <div className="p-3.5 bg-white">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-sm font-bold text-[#202520] group-hover:text-[#113829] transition-colors truncate">
                    {item.title}
                  </h3>
                  <span className="text-[11px] font-semibold text-[#6B7280] shrink-0">
                    {item.count}
                  </span>
                </div>
                <p className="text-xs text-[#6B7280] mt-0.5 truncate">
                  {item.subtitle}
                </p>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
