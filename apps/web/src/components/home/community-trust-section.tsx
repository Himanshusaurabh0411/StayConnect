"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ShieldCheck,
  Star,
  CheckCircle2,
  Lock,
  HeartHandshake,
  Users,
  Award,
  Sparkles,
  ArrowRight,
  BadgeCheck,
} from "lucide-react";
import { Button } from "@/components/ui/button";

interface Testimonial {
  id: string;
  name: string;
  role: string;
  collegeOrCompany: string;
  city: string;
  rating: number;
  avatarUrl: string;
  stayName: string;
  quote: string;
  verifiedStay: boolean;
}

const TESTIMONIALS: Testimonial[] = [
  {
    id: "t1",
    name: "Aarav Sharma",
    role: "B.Tech Student",
    collegeOrCompany: "MANIT Bhopal",
    city: "Bhopal",
    rating: 5,
    avatarUrl:
      "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80",
    stayName: "Shivaji Nagar Green PG",
    quote:
      "Saved ₹18,000 on broker commission on day one. The food, 200 Mbps Wi-Fi, and sub-metered electricity were exactly as listed with zero surprise charges.",
    verifiedStay: true,
  },
  {
    id: "t2",
    name: "Pooja Hegde",
    role: "Software Engineer",
    collegeOrCompany: "Tech Park Koramangala",
    city: "Bangalore",
    rating: 5,
    avatarUrl:
      "https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=200&q=80",
    stayName: "Indiranagar Coliving Studio",
    quote:
      "Finding a safe, verified studio with power backup and an ergonomic work desk without having to deal with local brokers was seamless. Met amazing flatmates through the community matching!",
    verifiedStay: true,
  },
  {
    id: "t3",
    name: "Rohan Varma",
    role: "Postgraduate Scholar",
    collegeOrCompany: "Delhi University North Campus",
    city: "Delhi",
    rating: 5,
    avatarUrl:
      "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=200&q=80",
    stayName: "Kamla Nagar Scholar Hostel",
    quote:
      "The Aadhaar KYC verification and transparent deposit rules gave my parents complete peace of mind. The owner refunded my deposit within 24 hours of checkout.",
    verifiedStay: true,
  },
];

const TRUST_METRICS = [
  {
    label: "Zero Brokerage Paid",
    value: "₹4.8 Cr+",
    description: "Saved by students and young professionals across India",
  },
  {
    label: "Independently Verified",
    value: "18,500+",
    description: "Colony homes, student PGs, and managed coliving studios",
  },
  {
    label: "Resident Satisfaction",
    value: "4.89 / 5",
    description: "Average community score based on verified reviews",
  },
  {
    label: "Fast Landlord Response",
    value: "< 18 mins",
    description: "Average direct WhatsApp / callback response duration",
  },
];

const TRUST_PILLARS = [
  {
    icon: ShieldCheck,
    title: "100% Zero Brokerage Guarantee",
    description:
      "Connect directly with genuine property owners and resident managers. Never pay a single rupee in commission or hidden brokerage fees.",
  },
  {
    icon: Lock,
    title: "Verified Rent & Deposit Safety",
    description:
      "Every security deposit clause, notice period, and sub-meter tariff is clearly published in advance with zero surprise deductions.",
  },
  {
    icon: Users,
    title: "Aadhaar KYC & Compatibility Matching",
    description:
      "Live with verified peers. Review study habits, work timings, and food preferences before moving in together.",
  },
  {
    icon: HeartHandshake,
    title: "Physical Property Inspection",
    description:
      "Every listing features authentic, unedited colony photographs, verified geyser capacities, and tested Wi-Fi speed certificates.",
  },
];

export function CommunityTrustSection() {
  return (
    <section className="py-16 md:py-24 bg-white border-b border-[#E5E7EB]">
      <div className="container-app space-y-16">
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto space-y-3">
          <div className="inline-flex items-center gap-2 rounded-full bg-[#E7F0E8] border border-[#C8DEC9] px-3.5 py-1 text-xs font-extrabold text-[#164E3B]">
            <ShieldCheck className="h-4 w-4 text-[#164E3B]" />
            <span>THE STAYCONNECT TRUST STANDARD</span>
          </div>
          <h2 className="text-3xl sm:text-4xl md:text-5xl font-black text-[#202520] tracking-tight">
            Built for trust, transparency, and community.
          </h2>
          <p className="text-base sm:text-lg text-[#6B7280] leading-relaxed">
            Finding accommodation in a new Indian city shouldn&apos;t feel stressful. We eliminated brokers, standardized specs, and verified every single stay.
          </p>
        </div>

        {/* 4 Trust Metrics Strip */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
          {TRUST_METRICS.map((metric) => (
            <div
              key={metric.label}
              className="p-5 sm:p-6 rounded-2xl bg-[#FAF9F6] border border-[#E5E7EB] space-y-1.5 shadow-2xs hover:border-[#164E3B]/30 transition-colors"
            >
              <div className="text-2xl sm:text-3xl md:text-4xl font-black text-[#164E3B] font-mono">
                {metric.value}
              </div>
              <div className="text-sm font-extrabold text-[#202520]">
                {metric.label}
              </div>
              <p className="text-xs text-[#6B7280] leading-relaxed">
                {metric.description}
              </p>
            </div>
          ))}
        </div>

        {/* 4 Trust Pillars */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {TRUST_PILLARS.map((pillar) => {
            const Icon = pillar.icon;
            return (
              <div
                key={pillar.title}
                className="p-6 rounded-2xl bg-white border border-[#E5E7EB] space-y-3 shadow-2xs hover:shadow-card-hover hover:-translate-y-1 transition-all duration-200 ease-spring"
              >
                <div className="h-10 w-10 rounded-xl bg-[#E7F0E8] border border-[#C8DEC9] flex items-center justify-center text-[#164E3B]">
                  <Icon className="h-5 w-5" />
                </div>
                <h3 className="text-base font-extrabold text-[#202520] leading-snug">
                  {pillar.title}
                </h3>
                <p className="text-xs sm:text-sm text-[#6B7280] leading-relaxed">
                  {pillar.description}
                </p>
              </div>
            );
          })}
        </div>

        {/* Verified Resident Reviews Carousel / Grid */}
        <div className="space-y-8 pt-4">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <div className="text-xs font-extrabold text-[#164E3B] uppercase tracking-wider">
                Student &amp; Resident Experiences
              </div>
              <h3 className="text-2xl sm:text-3xl font-black text-[#202520] tracking-tight mt-1">
                Real stories from verified residents
              </h3>
            </div>

            <Button
              asChild
              variant="outline"
              className="rounded-xl border-[#E5E7EB] text-xs font-bold hover:bg-[#FAF9F6] h-10 px-4 self-start sm:self-auto"
            >
              <Link href="/properties">
                <span>Explore Verified Stays</span>
                <ArrowRight className="ml-1.5 h-3.5 w-3.5 text-[#164E3B]" />
              </Link>
            </Button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {TESTIMONIALS.map((t) => (
              <div
                key={t.id}
                className="p-6 rounded-2xl bg-[#FAF9F6] border border-[#E5E7EB] flex flex-col justify-between space-y-4 shadow-2xs hover:shadow-card-hover transition-all duration-200 ease-spring"
              >
                <div className="space-y-3">
                  {/* Rating Stars & Stay Badge */}
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-1">
                      {Array.from({ length: t.rating }).map((_, i) => (
                        <Star
                          key={i}
                          className="h-4 w-4 fill-amber-400 text-amber-400"
                        />
                      ))}
                    </div>
                    <span className="inline-flex items-center gap-1 text-[11px] font-bold text-[#164E3B] bg-[#E7F0E8] px-2 py-0.5 rounded-full border border-[#C8DEC9]">
                      <BadgeCheck className="h-3 w-3" />
                      Verified
                    </span>
                  </div>

                  <p className="text-xs sm:text-sm text-[#202520] leading-relaxed italic">
                    &ldquo;{t.quote}&rdquo;
                  </p>
                </div>

                {/* Resident Profile Footer */}
                <div className="pt-3 border-t border-[#E5E7EB] flex items-center gap-3">
                  <div className="relative h-10 w-10 rounded-full overflow-hidden bg-slate-200 shrink-0 border border-[#E5E7EB]">
                    <Image
                      src={t.avatarUrl}
                      alt={t.name}
                      fill
                      sizes="40px"
                      className="object-cover"
                    />
                  </div>
                  <div className="min-w-0">
                    <div className="text-xs font-extrabold text-[#202520] truncate">
                      {t.name}
                    </div>
                    <div className="text-[11px] text-[#6B7280] truncate">
                      {t.role} • {t.collegeOrCompany}
                    </div>
                    <div className="text-[10px] text-[#164E3B] font-semibold truncate mt-0.5">
                      Stay: {t.stayName}
                    </div>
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
