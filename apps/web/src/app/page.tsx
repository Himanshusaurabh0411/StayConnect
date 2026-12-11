import * as React from "react";
import Link from "next/link";
import {
  GraduationCap,
  Building2,
  ArrowRight,
  ShieldCheck,
  CheckCircle2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

export default function EntryGatewayPage() {
  return (
    <section className="relative min-h-[calc(100vh-4rem)] flex items-center justify-center bg-[#F7F6F1] py-12 px-4 overflow-hidden">
      {/* Subtle Architectural Backdrop */}
      <div
        className="absolute inset-0 z-0 pointer-events-none select-none overflow-hidden"
        aria-hidden="true"
      >
        <img
          src="https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=2000&q=80"
          alt=""
          className="w-full h-full object-cover opacity-20"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-[#F7F6F1]/90 via-[#F7F6F1]/85 to-[#F7F6F1]" />
      </div>

      <div className="container-app relative z-10 max-w-4xl mx-auto space-y-8">
        <div className="text-center space-y-3 max-w-2xl mx-auto">
          <div className="inline-flex items-center gap-1.5 rounded-full bg-[#E7F0E8] border border-[#C8DEC9] px-3 py-1 text-xs font-semibold text-[#164E3B]">
            <ShieldCheck className="h-3.5 w-3.5" />
            <span>Zero Brokerage Housing Across India</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-[#113829]">
            How would you like to continue?
          </h1>
          <p className="text-sm sm:text-base text-[#6B7280]">
            Choose your portal below to explore verified student stays or put your house on rent.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Option 1: Student / Tenant */}
          <Card className="p-6 sm:p-8 rounded-2xl border border-[#E5E7EB] bg-white/95 backdrop-blur-sm shadow-md hover:border-[#164E3B] hover:shadow-lg transition-all flex flex-col justify-between space-y-6">
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="h-12 w-12 rounded-2xl bg-[#E7F0E8] text-[#164E3B] flex items-center justify-center">
                  <GraduationCap className="h-6 w-6" />
                </div>
                <span className="text-xs font-semibold px-3 py-1 rounded-full bg-[#F7F6F1] border border-[#E5E7EB] text-[#164E3B]">
                  For Tenants &amp; Students
                </span>
              </div>

              <div className="space-y-1.5">
                <h2 className="text-xl font-bold text-[#202520]">
                  Continue as Student / Tenant
                </h2>
                <p className="text-xs sm:text-sm text-[#6B7280] leading-relaxed">
                  Find checked PGs, hostels, shared flats, and compatible roommates with direct owner contact.
                </p>
              </div>

              <ul className="space-y-2 text-xs text-[#202520]">
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-[#164E3B] shrink-0" />
                  <span>Search stays across all 36 States &amp; UTs</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-[#164E3B] shrink-0" />
                  <span>See transparent monthly rent, food &amp; electricity cost</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-[#164E3B] shrink-0" />
                  <span>Schedule visits or reserve beds directly with zero brokerage</span>
                </li>
              </ul>
            </div>

            <div className="space-y-2.5 pt-2">
              <Button
                asChild
                className="w-full h-11 rounded-xl bg-[#164E3B] hover:bg-[#103C2E] text-white text-sm font-semibold"
              >
                <Link href="/student">
                  <span>Continue as Student / Tenant</span>
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Link>
              </Button>
              <div className="text-center text-xs text-[#6B7280]">
                Already have an account?{" "}
                <Link href="/auth/login?role=student" className="font-semibold text-[#164E3B] hover:underline">
                  Student Login
                </Link>
              </div>
            </div>
          </Card>

          {/* Option 2: Property Owner */}
          <Card className="p-6 sm:p-8 rounded-2xl border border-[#E5E7EB] bg-white/95 backdrop-blur-sm shadow-md hover:border-[#164E3B] hover:shadow-lg transition-all flex flex-col justify-between space-y-6">
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="h-12 w-12 rounded-2xl bg-[#113829] text-[#F4A261] flex items-center justify-center">
                  <Building2 className="h-6 w-6" />
                </div>
                <span className="text-xs font-semibold px-3 py-1 rounded-full bg-[#FAF9F5] border border-[#E5E7EB] text-[#113829]">
                  Put House on Rent
                </span>
              </div>

              <div className="space-y-1.5">
                <h2 className="text-xl font-bold text-[#202520]">
                  Continue as Property Owner
                </h2>
                <p className="text-xs sm:text-sm text-[#6B7280] leading-relaxed">
                  List your house, PG, hostel, or spare room for free and connect directly with verified tenants.
                </p>
              </div>

              <ul className="space-y-2 text-xs text-[#202520]">
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-[#164E3B] shrink-0" />
                  <span>List properties for free with zero commission</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-[#164E3B] shrink-0" />
                  <span>Manage bed availability, rent tiers &amp; visit requests</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-[#164E3B] shrink-0" />
                  <span>Receive direct verified student inquiries &amp; token bookings</span>
                </li>
              </ul>
            </div>

            <div className="space-y-2.5 pt-2">
              <Button
                asChild
                className="w-full h-11 rounded-xl bg-[#113829] hover:bg-[#0D2C20] text-white text-sm font-semibold"
              >
                <Link href="/owner">
                  <span>Continue as Property Owner</span>
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Link>
              </Button>
              <div className="text-center text-xs text-[#6B7280]">
                New host?{" "}
                <Link href="/auth/register?role=owner" className="font-semibold text-[#164E3B] hover:underline">
                  Owner Sign Up / Login
                </Link>
              </div>
            </div>
          </Card>
        </div>
      </div>
    </section>
  );
}
