"use client";

import * as React from "react";
import Link from "next/link";
import Image from "next/image";
import { MapPin, ArrowRight, Building2, Sparkles } from "lucide-react";

interface CityCurated {
  id: string;
  name: string;
  state: string;
  slug: string;
  staysCount: string;
  tag: string;
  hubs: string[];
  imageUrl: string;
}

const CURATED_CITIES: CityCurated[] = [
  {
    id: "bhopal",
    name: "Bhopal",
    state: "Madhya Pradesh",
    slug: "bhopal",
    staysCount: "120+ Stays",
    tag: "Education Hub",
    hubs: ["Kolar Road", "Bawadia Kalan", "MP Nagar"],
    imageUrl:
      "https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?auto=format&fit=crop&w=600&q=80",
  },
  {
    id: "bangalore",
    name: "Bangalore",
    state: "Karnataka",
    slug: "bangalore",
    staysCount: "420+ Stays",
    tag: "Silicon Valley",
    hubs: ["Koramangala", "HSR Layout", "Indiranagar"],
    imageUrl:
      "https://images.unsplash.com/photo-1596176530529-78163a4f7af2?auto=format&fit=crop&w=600&q=80",
  },
  {
    id: "mumbai",
    name: "Mumbai",
    state: "Maharashtra",
    slug: "mumbai",
    staysCount: "350+ Stays",
    tag: "Financial Capital",
    hubs: ["Andheri West", "Powai", "Bandra"],
    imageUrl:
      "https://images.unsplash.com/photo-1570168007204-dfb528c6958f?auto=format&fit=crop&w=600&q=80",
  },
  {
    id: "delhi",
    name: "Delhi NCR",
    state: "Delhi",
    slug: "delhi",
    staysCount: "310+ Stays",
    tag: "Campus & Metro",
    hubs: ["Hauz Khas", "North Campus", "Noida 62"],
    imageUrl:
      "https://images.unsplash.com/photo-1587474260584-136574528ed5?auto=format&fit=crop&w=600&q=80",
  },
  {
    id: "pune",
    name: "Pune",
    state: "Maharashtra",
    slug: "pune",
    staysCount: "190+ Stays",
    tag: "Student Capital",
    hubs: ["Hinjewadi", "Viman Nagar", "Kothrud"],
    imageUrl:
      "https://images.unsplash.com/photo-1598971861713-54ad16a7e72e?auto=format&fit=crop&w=600&q=80",
  },
  {
    id: "hyderabad",
    name: "Hyderabad",
    state: "Telangana",
    slug: "hyderabad",
    staysCount: "240+ Stays",
    tag: "HITEC City",
    hubs: ["Madhapur", "Gachibowli", "Kondapur"],
    imageUrl:
      "https://images.unsplash.com/photo-1605649487212-47bdab064df8?auto=format&fit=crop&w=600&q=80",
  },
];

export function PopularCities() {
  return (
    <section className="section bg-[#F7F6F1] border-b border-[#E5E7EB] py-14">
      <div className="container-app">
        {/* Section Header */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-8 gap-4">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-bold text-[#164E3B] bg-[#E7F0E8] border border-[#C8DEC9] px-2.5 py-0.5 rounded-full mb-2">
              <MapPin className="h-3.5 w-3.5 text-[#164E3B]" />
              <span>Hyperlocal Discovery</span>
            </div>
            <h2 className="section-heading text-[#202520]">
              Find stays in top Indian student cities
            </h2>
            <p className="section-subheading text-[#6B7280] max-w-2xl">
              Verified student hostels, PGs, and zero-brokerage flats in India&apos;s prime education and tech hubs.
            </p>
          </div>
          <Link
            href="/properties"
            className="text-xs font-bold text-[#164E3B] hover:text-[#103C2E] flex items-center gap-1 transition-colors group"
          >
            <span>View all cities</span>
            <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
          </Link>
        </div>

        {/* 6 Curated Photographic City Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {CURATED_CITIES.map((city) => (
            <Link
              key={city.id}
              href={`/properties?city=${city.slug}`}
              className="group relative rounded-2xl border border-[#E5E7EB] bg-white overflow-hidden shadow-2xs hover:border-[#164E3B]/40 hover:shadow-lg transition-all duration-300 flex flex-col justify-between min-h-[200px]"
            >
              {/* Background City Landmark Photo */}
              <div className="absolute inset-0 z-0 overflow-hidden">
                <Image
                  src={city.imageUrl}
                  alt={`${city.name} accommodation`}
                  fill
                  sizes="(max-width: 768px) 100vw, 33vw"
                  className="object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#103C2E] via-[#103C2E]/70 to-[#103C2E]/25 z-10" />
              </div>

              {/* Top Row: Tag & Stays count */}
              <div className="relative z-20 p-4 sm:p-5 flex items-center justify-between">
                <span className="inline-flex items-center gap-1 rounded-md bg-white/95 backdrop-blur-md px-2 py-0.5 text-[10px] font-extrabold text-[#202520] shadow-xs">
                  <Sparkles className="h-2.5 w-2.5 text-[#164E3B]" />
                  <span>{city.tag}</span>
                </span>
                <span className="inline-flex items-center rounded-md bg-black/50 backdrop-blur-md border border-white/20 px-2 py-0.5 text-[10px] font-extrabold text-white font-mono tabular-nums">
                  {city.staysCount}
                </span>
              </div>

              {/* Bottom Row: City Name & Micro-market Hubs */}
              <div className="relative z-20 p-4 sm:p-5 space-y-2">
                <div>
                  <h3 className="text-xl font-extrabold text-white tracking-tight group-hover:text-emerald-200 transition-colors">
                    {city.name}
                  </h3>
                  <p className="text-xs text-emerald-100 font-medium">
                    {city.state}
                  </p>
                </div>

                {/* Popular Micro-market Pills */}
                <div className="flex flex-wrap items-center gap-1.5 pt-1">
                  {city.hubs.map((hub) => (
                    <span
                      key={hub}
                      className="rounded bg-white/15 backdrop-blur-md border border-white/10 px-2 py-0.5 text-[10px] font-medium text-white"
                    >
                      {hub}
                    </span>
                  ))}
                </div>
              </div>
            </Link>
          ))}
        </div>

        {/* Bottom Helper Bar */}
        <div className="mt-8 text-center text-xs text-[#6B7280]">
          <span>Looking for accommodation near your college or institute? </span>
          <Link href="/properties" className="font-bold text-[#164E3B] hover:underline">
            Search by landmark or university →
          </Link>
        </div>
      </div>
    </section>
  );
}
