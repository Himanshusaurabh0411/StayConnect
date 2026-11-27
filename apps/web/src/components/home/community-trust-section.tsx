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
  ArrowUpRight,
  BadgeCheck,
  MessageSquare,
  FileText,
  Quote,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { RevealOnScroll } from "@/components/ui/reveal-on-scroll";

interface Testimonial {
  id: string;
  name: string;
  role: string;
  collegeOrCompany: string;
  city: string;
  rating: number;
  highlightPill: string;
  avatarUrl: string;
  stayName: string;
  stayHref: string;
  quote: string;
  verifiedStay: boolean;
}

const TESTIMONIALS: Testimonial[] = [
  {
    id: "t1",
    name: "Aarav Sharma",
    role: "B.Tech CSE Student",
    collegeOrCompany: "MANIT Bhopal",
    city: "Bhopal",
    rating: 5,
    highlightPill: "Fast Wi-Fi & 3 Meals",
    avatarUrl:
      "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80",
    stayName: "Shivaji Nagar Scholar PG",
    stayHref: "/properties?city=bhopal",
    quote:
      "Saved ₹18,000 on broker fees on day one. The home-style food, tested 200 Mbps Wi-Fi, and sub-metered electricity were exactly as advertised with zero surprise charges.",
    verifiedStay: true,
  },
  {
    id: "t2",
    name: "Pooja Hegde",
    role: "Software Engineer",
    collegeOrCompany: "Koramangala Tech Park",
    city: "Bangalore",
    rating: 5,
    highlightPill: "Zero Brokerage",
    avatarUrl:
      "https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=200&q=80",
    stayName: "Indiranagar Coliving Studio",
    stayHref: "/properties?city=bangalore",
    quote:
      "Finding a verified studio with full power backup, an ergonomic desk, and no middleman broker was completely seamless. Met fantastic flatmates through the community match!",
    verifiedStay: true,
  },
  {
    id: "t3",
    name: "Rohan Varma",
    role: "Postgraduate Scholar",
    collegeOrCompany: "Delhi University North Campus",
    city: "Delhi",
    rating: 5,
    highlightPill: "Transparent Deposit Refund",
    avatarUrl:
      "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=200&q=80",
    stayName: "Kamla Nagar Scholar Residency",
    stayHref: "/properties?city=delhi",
    quote:
      "The Aadhaar KYC verification and clear deposit terms gave my parents complete peace of mind. The owner refunded my security deposit within 24 hours of my checkout notice.",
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

// 3-Pillar Trust Bar as specified in prompt
const WHY_STAYCONNECT_PILLARS = [
  {
    icon: ShieldCheck,
    title: "100% Physical Verification",
    badge: "Audited On-Site",
    description:
      "Every single stay is physically inspected by our city ops team. We verify door biometric locks, geyser capacities, sub-meter tariffs, and real Wi-Fi speeds.",
  },
  {
    icon: FileText,
    title: "True Cost Breakdown",
    badge: "Zero Hidden Fees",
    description:
      "No sudden maintenance or surprise electricity surcharges. See your exact monthly rent, deposit terms, notice period, and food schedule upfront.",
  },
  {
    icon: MessageSquare,
    title: "Direct Owner Chat",
    badge: "Instant WhatsApp & Call",
    description:
      "Connect straight with genuine property owners and resident managers. Coordinate visits, schedule video tours, and move in without intermediary brokers.",
  },
];

export function CommunityTrustSection() {
  return (
    <section className="py-16 md:py-24 bg-white border-b border-[#E5E7EB]">
      <div className="container-app space-y-16 sm:space-y-20">
        {/* Section Header */}
        <RevealOnScroll direction="up">
          <div className="text-center max-w-3xl mx-auto space-y-3">
            <div className="inline-flex items-center gap-2 rounded-full bg-[#E7F0E8] border border-[#C8DEC9] px-3.5 py-1 text-xs font-extrabold text-[#164E3B] shadow-2xs">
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
        </RevealOnScroll>

        {/* 4 Trust Metrics Strip */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
          {TRUST_METRICS.map((metric, idx) => (
            <RevealOnScroll key={metric.label} staggerIndex={idx}>
              <div className="p-5 sm:p-6 rounded-2xl bg-[#FAF9F6] border border-[#E5E7EB] space-y-1.5 shadow-2xs hover:border-[#164E3B]/30 hover:shadow-card-hover transition-all duration-300">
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
            </RevealOnScroll>
          ))}
        </div>

        {/* ── Why StayConnect Strip (Crisp 3-Pillar Trust Bar) ── */}
        <div className="space-y-6 pt-4">
          <RevealOnScroll direction="up">
            <div className="text-center max-w-2xl mx-auto space-y-1.5">
              <div className="text-xs font-extrabold text-[#164E3B] uppercase tracking-wider">
                Why Students &amp; Professionals Trust StayConnect
              </div>
              <h3 className="text-2xl sm:text-3xl font-black text-[#202520] tracking-tight">
                The 3 Pillars of Zero Brokerage Living
              </h3>
            </div>
          </RevealOnScroll>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {WHY_STAYCONNECT_PILLARS.map((pillar, idx) => {
              const Icon = pillar.icon;
              return (
                <RevealOnScroll key={pillar.title} staggerIndex={idx}>
                  <div className="relative p-6 sm:p-7 rounded-3xl bg-[#FAF9F6] border border-[#E5E7EB] hover:border-[#164E3B]/50 hover:shadow-md transition-all duration-300 space-y-3.5 h-full flex flex-col justify-between group">
                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <div className="h-11 w-11 rounded-2xl bg-[#E7F0E8] border border-[#C8DEC9] flex items-center justify-center text-[#164E3B] group-hover:bg-[#164E3B] group-hover:text-white transition-colors duration-300">
                          <Icon className="h-5 w-5" />
                        </div>
                        <span className="inline-flex items-center text-[11px] font-bold text-[#164E3B] bg-white border border-[#C8DEC9] px-2.5 py-0.5 rounded-full shadow-2xs">
                          {pillar.badge}
                        </span>
                      </div>
                      <h4 className="text-lg font-black text-[#202520] leading-snug">
                        {pillar.title}
                      </h4>
                      <p className="text-xs sm:text-sm text-[#6B7280] leading-relaxed">
                        {pillar.description}
                      </p>
                    </div>
                  </div>
                </RevealOnScroll>
              );
            })}
          </div>
        </div>

        {/* ── Verified Resident Reviews Section (3-Column Desktop / Snap-Scroll Mobile) ── */}
        <div className="space-y-8 pt-6 border-t border-[#E5E7EB]">
          <RevealOnScroll direction="up">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
              <div>
                <div className="text-xs font-extrabold text-[#164E3B] uppercase tracking-wider">
                  Verified Resident Experiences
                </div>
                <h3 className="text-2xl sm:text-3xl font-black text-[#202520] tracking-tight mt-1">
                  Real stories from verified residents
                </h3>
                <p className="text-xs sm:text-sm text-[#6B7280] mt-1">
                  Every review comes from a tenant who completed an Aadhaar-verified booking.
                </p>
              </div>

              <Button
                asChild
                variant="outline"
                className="rounded-xl border-[#E5E7EB] text-xs font-bold hover:bg-[#FAF9F6] h-10 px-4 self-start sm:self-auto cursor-pointer"
              >
                <Link href="/properties">
                  <span>Explore Verified Stays</span>
                  <ArrowRight className="ml-1.5 h-3.5 w-3.5 text-[#164E3B]" />
                </Link>
              </Button>
            </div>
          </RevealOnScroll>

          {/* 3-Column on Desktop / Horizontal Snap-Scroll on Mobile 375px */}
          <div className="flex md:grid md:grid-cols-3 gap-5 lg:gap-6 overflow-x-auto md:overflow-x-visible snap-x snap-mandatory pb-4 md:pb-0 -mx-4 px-4 sm:mx-0 sm:px-0">
            {TESTIMONIALS.map((t, idx) => (
              <div
                key={t.id}
                className="w-[85vw] sm:w-[340px] md:w-auto shrink-0 snap-center"
              >
                <RevealOnScroll staggerIndex={idx} className="h-full">
                  <div className="relative p-6 rounded-3xl bg-[#FAF9F6] border border-[#E5E7EB] hover:border-[#164E3B]/40 hover:shadow-lg transition-all duration-300 ease-spring flex flex-col justify-between h-full space-y-4 group">
                    {/* Decorative Quotation Watermark */}
                    <div
                      className="absolute top-4 right-5 text-6xl font-serif text-[#164E3B]/8 pointer-events-none select-none font-bold leading-none"
                      aria-hidden="true"
                    >
                      &ldquo;
                    </div>

                    <div className="space-y-3.5 relative z-10">
                      {/* Resident Header with Avatar + Name + Role + Verified Shield */}
                      <div className="flex items-center gap-3">
                        <div className="relative h-11 w-11 rounded-full overflow-hidden bg-slate-200 shrink-0 ring-2 ring-white shadow-2xs">
                          <Image
                            src={t.avatarUrl}
                            alt={t.name}
                            width={44}
                            height={44}
                            className="h-full w-full object-cover"
                          />
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-1.5">
                            <span className="text-sm font-extrabold text-[#202520] truncate">
                              {t.name}
                            </span>
                            <span
                              className="inline-flex items-center gap-1 text-[10px] font-extrabold text-[#164E3B] bg-[#E7F0E8] px-2 py-0.5 rounded-full border border-[#C8DEC9] shrink-0"
                              title="Aadhaar KYC and Move-In Verified"
                            >
                              <ShieldCheck className="h-3 w-3 text-[#164E3B]" />
                              <span>Verified Move-In</span>
                            </span>
                          </div>
                          <div className="text-[11px] text-[#6B7280] truncate">
                            {t.role} • {t.collegeOrCompany}
                          </div>
                        </div>
                      </div>

                      {/* Star Rating + Specific Highlight Pill */}
                      <div className="flex flex-wrap items-center gap-2 pt-1">
                        <div className="flex items-center gap-0.5 text-amber-500">
                          {Array.from({ length: t.rating }).map((_, i) => (
                            <Star
                              key={i}
                              className="h-3.5 w-3.5 fill-amber-400 text-amber-400"
                            />
                          ))}
                        </div>
                        <span className="inline-flex items-center text-[10px] font-bold text-[#164E3B] bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-md">
                          {t.highlightPill}
                        </span>
                      </div>

                      {/* Editorial Quote */}
                      <p className="text-xs sm:text-sm text-[#202520] leading-relaxed relative">
                        &ldquo;{t.quote}&rdquo;
                      </p>
                    </div>

                    {/* Linked Property at the bottom */}
                    <div className="pt-3 border-t border-[#E5E7EB] relative z-10 flex items-center justify-between">
                      <Link
                        href={t.stayHref}
                        className="text-xs font-bold text-[#164E3B] hover:text-[#103C2E] flex items-center gap-1 transition-colors group-hover:underline"
                      >
                        <span>Stayed at {t.stayName}</span>
                        <ArrowUpRight className="h-3.5 w-3.5" />
                      </Link>
                      <span className="text-[11px] text-[#6B7280]">
                        {t.city}
                      </span>
                    </div>
                  </div>
                </RevealOnScroll>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
