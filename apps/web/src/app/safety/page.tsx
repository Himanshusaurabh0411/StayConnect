import * as React from "react";
import Link from "next/link";
import {
  ShieldCheck,
  CheckCircle2,
  Lock,
  PhoneCall,
  FileCheck,
  Building,
  AlertTriangle,
  HeartHandshake,
  ArrowRight,
} from "lucide-react";
import { Button } from "@/components/ui/button";

export const metadata = {
  title: "Trust & Safety Framework — StayConnect",
  description: "Learn how StayConnect verifies properties, protects tenant identities, and eliminates brokerage fraud across Indian cities.",
};

export default function SafetyPage() {
  const tiers = [
    {
      level: "Level 1",
      title: "Phone & Identity OTP Verification",
      icon: PhoneCall,
      desc: "Every owner, manager, and prospective tenant verifies their active Indian mobile number (+91) with rate-limited one-time passwords.",
      details: "Prevents spam bots and throwaway accounts.",
    },
    {
      level: "Level 2",
      title: "Government ID Checked",
      icon: FileCheck,
      desc: "Owners submit government-recognized identification (Aadhaar / PAN / Voter ID) verified against official registries.",
      details: "Ensures legal accountability for every property host.",
    },
    {
      level: "Level 3",
      title: "Property Title & Utility Documents",
      icon: Building,
      desc: "Proof of possession is reviewed by our legal team via electricity meter bills, municipal property tax receipts, or registered lease agreements.",
      details: "Eliminates fake listings and rogue unauthorized subletters.",
    },
    {
      level: "Level 4",
      title: "On-Ground Physical Inspection",
      icon: ShieldCheck,
      desc: "A StayConnect field executive visits the property in person to verify room dimensions, Wi-Fi speed, water availability, hygiene, and fire safety.",
      details: "Awarded with our highest verified green badge.",
    },
  ];

  const safetyTips = [
    {
      title: "Meet in Public First",
      desc: "When meeting potential flatmates or owners for the first time, choose daylight hours or public cafes.",
    },
    {
      title: "Inspect Before Paying",
      desc: "Never transfer any token or deposit amount before physically visiting the room and confirming the amenities in person.",
    },
    {
      title: "Sign a Standard Lease Agreement",
      desc: "Insist on a documented rental agreement specifying the security deposit refund terms, electricity tariff, and notice period.",
    },
    {
      title: "Report Suspicious Requests",
      desc: "If any owner asks for brokerage or demands private OTPs, report them immediately using the in-app report button.",
    },
  ];

  return (
    <div className="bg-[#FAF9F6] min-h-screen py-10 md:py-16 border-b border-[#E2E8F0]">
      <div className="container-app space-y-12">
        {/* Page Hero */}
        <div className="max-w-3xl space-y-4">
          <div className="inline-flex items-center gap-1.5 text-xs font-bold text-[#059669] bg-emerald-50 border border-emerald-200/80 px-2.5 py-1 rounded-md">
            <ShieldCheck className="h-4 w-4 text-[#059669]" />
            <span>StayConnect Trust &amp; Safety Standard</span>
          </div>

          <h1 className="text-3xl sm:text-4xl md:text-5xl font-extrabold text-[#0F172A] tracking-[-0.03em] leading-tight">
            How we protect renters, students, <br />
            and homeowners across India.
          </h1>

          <p className="text-base text-[#475569] leading-relaxed">
            Finding a home or roommate should feel reassuring, not stressful. StayConnect replaces unregulated broker networks with a transparent 4-tier verification pipeline, rigorous document reviews, and mutual contact unmasking.
          </p>
        </div>

        {/* 4-Tier Verification Grid */}
        <div className="space-y-6">
          <div>
            <h2 className="text-2xl font-extrabold text-[#0F172A] tracking-[-0.03em]">
              The 4-Tier Verification Standard
            </h2>
            <p className="text-sm text-[#64748B] mt-1">
              Every property badge displays the exact verification level completed by our compliance team.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
            {tiers.map((tier) => {
              const Icon = tier.icon;
              return (
                <div
                  key={tier.level}
                  className="rounded-2xl border border-[#E2E8F0] bg-white p-6 shadow-2xs hover:border-slate-300 hover:shadow-md transition-all flex flex-col justify-between"
                >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#EA580C] bg-orange-50 border border-orange-200/60 px-2 py-0.5 rounded-md">
                        {tier.level}
                      </span>
                      <Icon className="h-5 w-5 text-[#059669]" />
                    </div>

                    <h3 className="font-extrabold text-base text-[#0F172A] tracking-[-0.02em]">
                      {tier.title}
                    </h3>

                    <p className="text-xs text-[#475569] leading-relaxed">
                      {tier.desc}
                    </p>
                  </div>

                  <div className="mt-4 pt-3 border-t border-[#F1F5F9] text-[11px] font-medium text-[#64748B]">
                    ✦ {tier.details}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* DPDP Act 2023 & Contact Privacy */}
        <div className="rounded-2xl border border-[#E2E8F0] bg-white p-6 sm:p-8 shadow-2xs space-y-4">
          <div className="flex items-center gap-2">
            <Lock className="h-5 w-5 text-[#059669]" />
            <h2 className="text-xl font-extrabold text-[#0F172A] tracking-[-0.03em]">
              Double-Blind Privacy &amp; Contact Protection
            </h2>
          </div>

          <p className="text-sm text-[#475569] leading-relaxed max-w-3xl">
            In compliance with India&apos;s Digital Personal Data Protection (DPDP) Act 2023, personal phone numbers, identity papers, and exact property flat numbers remain strictly confidential. Prospective flatmates must mutually approve a connection request before contact details are unmasked.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2 text-xs">
            <div className="p-3 bg-[#F8FAFC] rounded-xl border border-[#E2E8F0]">
              <strong className="block text-[#0F172A] font-bold">Zero Cold Calls</strong>
              <span className="text-[#64748B]">Your number is never shared with third-party real estate brokers.</span>
            </div>
            <div className="p-3 bg-[#F8FAFC] rounded-xl border border-[#E2E8F0]">
              <strong className="block text-[#0F172A] font-bold">Encrypted Storage</strong>
              <span className="text-[#64748B]">All submitted Aadhaar/PAN and electricity bills are encrypted using AES-256.</span>
            </div>
            <div className="p-3 bg-[#F8FAFC] rounded-xl border border-[#E2E8F0]">
              <strong className="block text-[#0F172A] font-bold">Instant Moderation</strong>
              <span className="text-[#64748B]">Reported listings and accounts undergo immediate review within 2 hours.</span>
            </div>
          </div>
        </div>

        {/* Tenant Safe Practices Checklist */}
        <div className="space-y-4">
          <h2 className="text-2xl font-extrabold text-[#0F172A] tracking-[-0.03em]">
            Essential Safety Tips for Students &amp; Tenants
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {safetyTips.map((tip) => (
              <div key={tip.title} className="p-4 rounded-xl border border-[#E2E8F0] bg-white shadow-2xs space-y-1.5">
                <div className="flex items-center gap-2 font-bold text-sm text-[#0F172A]">
                  <CheckCircle2 className="h-4 w-4 text-[#059669] shrink-0" />
                  <span>{tip.title}</span>
                </div>
                <p className="text-xs text-[#475569] leading-relaxed pl-6">
                  {tip.desc}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* CTA Banner */}
        <div className="rounded-2xl bg-[#0F172A] p-6 sm:p-8 text-white flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 shadow-sm">
          <div>
            <h3 className="text-lg font-bold tracking-tight">Encountered an issue or suspicious listing?</h3>
            <p className="text-xs text-slate-300 mt-0.5">Our 24/7 Trust &amp; Safety grievance team investigates all incidents promptly.</p>
          </div>
          <Button asChild className="bg-[#EA580C] hover:bg-[#C2410C] text-white font-bold text-xs shrink-0 shadow-2xs">
            <Link href="mailto:safety@stayconnect.in">
              Contact Grievance Officer
              <ArrowRight className="ml-1.5 h-3.5 w-3.5" />
            </Link>
          </Button>
        </div>
      </div>
    </div>
  );
}
