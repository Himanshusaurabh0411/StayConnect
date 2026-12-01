"use client";

import * as React from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { formatINR } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { CostCalculatorModal } from "@/components/property/cost-calculator-modal";

const PRESET_RENTS = [8000, 10000, 12000, 15000];

export function TrueCostWidget() {
  const [rent, setRent] = React.useState<number>(10000);
  const [isCalculatorOpen, setIsCalculatorOpen] = React.useState<boolean>(false);

  const brokerFeeMonthly = Math.round(rent / 10);
  const brokerElectricity = 1800;
  const brokerMaintenance = 1200;
  const brokerTotal = rent + brokerFeeMonthly + brokerElectricity + brokerMaintenance;

  const stayConnectElectricity = 600;
  const stayConnectTotal = rent + stayConnectElectricity;
  const monthlySavings = brokerTotal - stayConnectTotal;

  return (
    <section className="bg-[#FAF9F6] border-b border-[#E5E7EB] py-10 md:py-14">
      <div className="container-app max-w-4xl">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
          <div>
            <h2 className="text-xl sm:text-2xl font-extrabold text-[#202520] tracking-tight">
              What a {formatINR(rent)} PG actually costs
            </h2>
            <p className="text-sm text-[#6B7280] mt-0.5">
              Compare a typical broker PG against a direct StayConnect listing.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-1.5">
            {PRESET_RENTS.map((amt) => (
              <button
                key={amt}
                type="button"
                onClick={() => setRent(amt)}
                className={`px-2.5 py-1 text-xs font-bold rounded-lg border transition-colors cursor-pointer tabular-nums ${
                  rent === amt
                    ? "bg-[#164E3B] text-white border-[#164E3B]"
                    : "bg-white text-[#6B7280] border-[#E5E7EB] hover:text-[#202520]"
                }`}
              >
                {formatINR(amt)}
              </button>
            ))}
          </div>
        </div>

        {/* Simple Slider */}
        <div className="mb-6 bg-white p-4 rounded-xl border border-[#E5E7EB]">
          <input
            type="range"
            min={6000}
            max={25000}
            step={500}
            value={rent}
            onChange={(e) => setRent(Number(e.target.value))}
            className="w-full h-1.5 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-[#164E3B]"
          />
          <div className="flex justify-between text-[11px] text-[#6B7280] mt-1.5 font-medium">
            <span>₹6,000</span>
            <span className="font-bold text-[#202520]">Base rent: {formatINR(rent)}/mo</span>
            <span>₹25,000</span>
          </div>
        </div>

        {/* Compact Comparison */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="rounded-2xl border border-rose-200 bg-white p-5 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-rose-700">With an offline broker</span>
              <span className="text-lg font-black text-rose-700 tabular-nums">
                {formatINR(brokerTotal)}<span className="text-xs font-normal">/mo</span>
              </span>
            </div>
            <div className="space-y-1.5 text-xs text-[#6B7280] pt-2 border-t border-rose-100">
              <div className="flex justify-between"><span>Quoted rent</span><span className="text-[#202520] font-semibold">{formatINR(rent)}</span></div>
              <div className="flex justify-between"><span>1-month brokerage (split)</span><span className="text-rose-700 font-semibold">+{formatINR(brokerFeeMonthly)}</span></div>
              <div className="flex justify-between"><span>Commercial power rate (₹14/u)</span><span className="text-rose-700 font-semibold">+{formatINR(brokerElectricity)}</span></div>
              <div className="flex justify-between"><span>Maintenance &amp; add-ons</span><span className="text-rose-700 font-semibold">+{formatINR(brokerMaintenance)}</span></div>
            </div>
          </div>

          <div className="rounded-2xl border-2 border-[#164E3B] bg-white p-5 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-[#164E3B]">Direct on StayConnect</span>
              <span className="text-lg font-black text-[#164E3B] tabular-nums">
                {formatINR(stayConnectTotal)}<span className="text-xs font-normal">/mo</span>
              </span>
            </div>
            <div className="space-y-1.5 text-xs text-[#6B7280] pt-2 border-t border-[#E5E7EB]">
              <div className="flex justify-between"><span>Direct owner rent</span><span className="text-[#202520] font-semibold">{formatINR(rent)}</span></div>
              <div className="flex justify-between"><span>Brokerage fee</span><span className="text-[#164E3B] font-bold">₹0</span></div>
              <div className="flex justify-between"><span>Domestic meter power</span><span className="text-[#202520] font-semibold">~{formatINR(stayConnectElectricity)}</span></div>
              <div className="flex justify-between"><span>Housekeeping &amp; upkeep</span><span className="text-[#164E3B] font-bold">Included</span></div>
            </div>
          </div>
        </div>

        {/* Clean Action Strip */}
        <div className="mt-4 flex flex-col sm:flex-row items-center justify-between gap-3 rounded-xl bg-[#164E3B] text-white px-5 py-3.5 text-xs">
          <p className="font-medium">
            You save roughly <strong className="text-[#F4A261]">{formatINR(monthlySavings)} every month</strong> ({formatINR(monthlySavings * 12)}/year).
          </p>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setIsCalculatorOpen(true)}
              className="px-3 py-1.5 rounded-lg bg-white/15 hover:bg-white/25 font-bold cursor-pointer"
            >
              Custom split
            </button>
            <Button
              size="sm"
              asChild
              className="h-8 bg-white text-[#164E3B] hover:bg-[#FAF9F6] font-bold text-xs"
            >
              <Link href="/properties">
                Browse stays
                <ArrowRight className="ml-1 h-3.5 w-3.5" />
              </Link>
            </Button>
          </div>
        </div>
      </div>

      <CostCalculatorModal
        isOpen={isCalculatorOpen}
        onClose={() => setIsCalculatorOpen(false)}
      />
    </section>
  );
}
