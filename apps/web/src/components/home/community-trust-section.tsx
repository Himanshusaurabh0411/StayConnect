"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import { ShieldCheck, FileText, MessageSquare, Star } from "lucide-react";

const TESTIMONIALS = [
  {
    id: "t1",
    name: "Rishabh Tiwari",
    meta: "B.Tech CSE, Amity University Noida • Sector 126 PG",
    avatarUrl:
      "https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?auto=format&fit=crop&w=160&q=80",
    quote:
      "Found a 2-sharing room right across Amity Gate 2 without paying a broker. Sub-meter power readings and 3-meal timings matched what the warden showed.",
  },
  {
    id: "t2",
    name: "Sneha Bansal",
    meta: "B.Com (Hons), Hansraj College • Kamla Nagar, North Campus",
    avatarUrl:
      "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=160&q=80",
    quote:
      "Booked a physical visit near Vishwavidyalaya Metro straight with the owner. Having the notice period and security deposit in writing helped my parents decide fast.",
  },
  {
    id: "t3",
    name: "Meghna Kulkarni",
    meta: "Data Analyst, Koramangala 4th Block, Bengaluru",
    avatarUrl:
      "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=160&q=80",
    quote:
      "Spoke directly to the owner on WhatsApp, checked UPS backup and Wi-Fi speed in person, and shifted over the weekend without paying brokerage.",
  },
];

const PROMISES = [
  {
    icon: ShieldCheck,
    title: "Visited before listing",
    description: "We check rooms, locks, geysers, and actual Wi-Fi speed on site.",
  },
  {
    icon: FileText,
    title: "Clear bills upfront",
    description: "Rent, deposit, notice period, and electricity rate are shown before booking.",
  },
  {
    icon: MessageSquare,
    title: "Talk straight to owners",
    description: "Call, WhatsApp, or schedule a visit with the owner — zero brokerage.",
  },
];

export function CommunityTrustSection() {
  return (
    <section className="py-10 md:py-14 bg-white border-b border-[#E5E7EB]">
      <div className="container-app space-y-10">
        {/* 3 Straightforward Promises */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5 pb-8 border-b border-[#E5E7EB]">
          {PROMISES.map((item) => {
            const Icon = item.icon;
            return (
              <div key={item.title} className="flex items-start gap-3.5">
                <div className="h-9 w-9 rounded-xl bg-[#E7F0E8] text-[#164E3B] flex items-center justify-center shrink-0 mt-0.5">
                  <Icon className="h-4 w-4" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-[#202520]">{item.title}</h3>
                  <p className="text-xs text-[#6B7280] mt-1 leading-relaxed">
                    {item.description}
                  </p>
                </div>
              </div>
            );
          })}
        </div>

        {/* Concise Resident Stories */}
        <div className="space-y-5">
          <div className="flex items-end justify-between gap-4">
            <div>
              <h2 className="text-xl sm:text-2xl font-extrabold text-[#202520] tracking-tight">
                From students who moved in
              </h2>
              <p className="text-sm text-[#6B7280] mt-0.5">
                Notes from verified bookings across Noida, Delhi, and Bengaluru.
              </p>
            </div>
            <Link href="/safety" className="text-xs font-bold text-[#164E3B] hover:underline shrink-0">
              How we verify →
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {TESTIMONIALS.map((t) => (
              <div
                key={t.id}
                className="p-5 rounded-2xl bg-[#FAF9F6] border border-[#E5E7EB] flex flex-col justify-between gap-4"
              >
                <div className="space-y-3">
                  <div className="flex items-center gap-0.5 text-amber-500">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star key={i} className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                    ))}
                  </div>
                  <p className="text-sm text-[#202520] leading-relaxed">
                    &ldquo;{t.quote}&rdquo;
                  </p>
                </div>

                <div className="flex items-center gap-2.5 pt-3 border-t border-[#E5E7EB]">
                  <div className="relative h-9 w-9 rounded-full overflow-hidden bg-slate-200 shrink-0">
                    <Image
                      src={t.avatarUrl}
                      alt={t.name}
                      width={36}
                      height={36}
                      className="h-full w-full object-cover"
                    />
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-[#202520] truncate">{t.name}</p>
                    <p className="text-[11px] text-[#6B7280] truncate">{t.meta}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
