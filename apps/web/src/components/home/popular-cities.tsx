"use client";

import * as React from "react";
import Link from "next/link";
import Image from "next/image";
import { ArrowRight } from "lucide-react";

const CURATED_CITIES = [
  {
    id: "bhopal",
    name: "Bhopal",
    staysCount: "120+ stays",
    hubs: "Kolar Road, MP Nagar",
    imageUrl: "https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?auto=format&fit=crop&w=600&q=80",
  },
  {
    id: "bangalore",
    name: "Bangalore",
    staysCount: "420+ stays",
    hubs: "Koramangala, HSR",
    imageUrl: "https://images.unsplash.com/photo-1596176530529-78163a4f7af2?auto=format&fit=crop&w=600&q=80",
  },
  {
    id: "mumbai",
    name: "Mumbai",
    staysCount: "350+ stays",
    hubs: "Andheri West, Powai",
    imageUrl: "https://images.unsplash.com/photo-1570168007204-dfb528c6958f?auto=format&fit=crop&w=600&q=80",
  },
  {
    id: "delhi",
    name: "Delhi NCR",
    staysCount: "310+ stays",
    hubs: "North Campus, Hauz Khas",
    imageUrl: "https://images.unsplash.com/photo-1587474260584-136574528ed5?auto=format&fit=crop&w=600&q=80",
  },
  {
    id: "pune",
    name: "Pune",
    staysCount: "190+ stays",
    hubs: "Viman Nagar, Hinjewadi",
    imageUrl: "https://images.unsplash.com/photo-1598971861713-54ad16a7e72e?auto=format&fit=crop&w=600&q=80",
  },
  {
    id: "hyderabad",
    name: "Hyderabad",
    staysCount: "240+ stays",
    hubs: "Madhapur, Gachibowli",
    imageUrl: "https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=600&q=80",
  },
];

export function PopularCities() {
  return (
    <section className="bg-[#FAF9F6] border-b border-[#E5E7EB] py-10 md:py-14">
      <div className="container-app">
        <div className="flex items-end justify-between mb-6 gap-4">
          <div>
            <h2 className="text-xl sm:text-2xl font-extrabold text-[#202520] tracking-tight">
              Popular student cities
            </h2>
            <p className="text-sm text-[#6B7280] mt-0.5">
              Verified stays near major campuses and office hubs.
            </p>
          </div>
          <Link
            href="/properties"
            className="text-xs font-bold text-[#164E3B] hover:underline inline-flex items-center gap-1 shrink-0"
          >
            <span>All cities</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3.5">
          {CURATED_CITIES.map((city) => (
            <Link
              key={city.id}
              href={`/properties?city=${city.id}`}
              className="group rounded-xl border border-[#E5E7EB] bg-white overflow-hidden hover:border-[#164E3B]/50 hover:shadow-md transition-all"
            >
              <div className="relative h-24 w-full bg-slate-100 overflow-hidden">
                <Image
                  src={city.imageUrl}
                  alt={city.name}
                  fill
                  sizes="(max-width: 640px) 50vw, 17vw"
                  className="object-cover transition-transform duration-300 group-hover:scale-105"
                />
              </div>
              <div className="p-2.5">
                <h3 className="text-sm font-bold text-[#202520] group-hover:text-[#164E3B] truncate">
                  {city.name}
                </h3>
                <p className="text-[11px] text-[#6B7280] truncate">{city.staysCount}</p>
                <p className="text-[10px] text-[#6B7280] truncate mt-0.5">{city.hubs}</p>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
