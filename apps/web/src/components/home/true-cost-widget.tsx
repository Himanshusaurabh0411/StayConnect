"use client";

import * as React from "react";
import Link from "next/link";
import {
  Calculator,
  ShieldCheck,
  AlertTriangle,
  CheckCircle2,
  XCircle,
  ArrowRight,
  TrendingDown,
  Sparkles,
  HelpCircle,
} from "lucide-react";
import { formatINR } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { CostCalculatorModal } from "@/components/property/cost-calculator-modal";

const PRESET_RENTS = [8000, 10000, 12000, 15000, 20000];

export function TrueCostWidget() {
  const [rent, setRent] = React.useState<number>(10000);
  const [isCalculatorOpen, setIsCalculatorOpen] = React.useState<boolean>(false);

  // Broker costs calculations
  // 1 month rent brokerage divided over 10 months stay
  const brokerFeeMonthly = Math.round(rent / 10);
  // Inflated electricity marked up at commercial rate (₹12-14/unit)
  const brokerElectricity = 1800;
  // Hidden maintenance/cleaning surcharges
  const brokerMaintenance = 1200;
  // Broker total monthly outflow
  const brokerTotal = rent + brokerFeeMonthly + brokerElectricity + brokerMaintenance;

  // StayConnect Direct Stay calculations
  // Direct owner - 0 brokerage
  const stayConnectBrokerage = 0;
  // Domestic meter electricity pass-through
  const stayConnectElectricity = 600;
  // Maintenance included in upfront rent
  const stayConnectMaintenance = 0;
  // StayConnect total monthly outflow
  const stayConnectTotal = rent + stayConnectBrokerage + stayConnectElectricity + stayConnectMaintenance;

  const monthlySavings = brokerTotal - stayConnectTotal;
  const annualSavings = monthlySavings * 12;
  const inflationPercentage = Math.round(((brokerTotal - rent) / rent) * 100);

  return (
    <section className="section bg-white border-b border-[#E5E7EB] py-16">
      <div className="container-app">
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-10 space-y-3">
          <div className="inline-flex items-center gap-2 rounded-full bg-[#E7F0E8] border border-[#C8DEC9] px-3 py-1 text-xs font-bold text-[#164E3B]">
            <Calculator className="h-3.5 w-3.5 text-[#164E3B]" />
            <span>TRUE COST TRANSPARENCY ENGINE</span>
          </div>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-[#202520] tracking-tight leading-tight">
            Why a &ldquo;₹10,000 PG&rdquo; actually costs you <br />
            <span className="text-rose-600 line-through">₹14,000+</span> with brokers.
          </h2>
          <p className="text-sm sm:text-base text-[#6B7280] leading-relaxed">
            Brokers and unverified PG owners quote artificially low rent stickers, then add hidden electricity tariffs,
            mandatory maintenance surcharges, and a 1-month brokerage fee. Here is the unvarnished breakdown:
          </p>
        </div>

        {/* Interactive Rent Simulator Bar */}
        <div className="max-w-2xl mx-auto mb-10 bg-[#F7F6F1] p-5 sm:p-6 rounded-2xl border border-[#E5E7EB] shadow-2xs space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <span className="text-xs font-bold uppercase tracking-wider text-[#0F172A]">
              Select Quoted Sticker Rent:
            </span>
            <div className="flex flex-wrap items-center gap-1.5">
              {PRESET_RENTS.map((amt) => (
                <button
                  key={amt}
                  type="button"
                  onClick={() => setRent(amt)}
                  className={`px-3 py-1.5 text-xs font-bold rounded-xl border transition-all duration-200 active-press cursor-pointer tabular-nums font-mono-numbers ${
                    rent === amt
                      ? "bg-[#164E3B] text-white border-[#164E3B] shadow-xs scale-[1.02]"
                      : "bg-white text-[#475569] border-[#E2E8F0] hover:border-slate-400"
                  }`}
                >
                  {formatINR(amt)}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <input
              type="range"
              min={6000}
              max={30000}
              step={500}
              value={rent}
              onChange={(e) => setRent(Number(e.target.value))}
              className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-[#EA580C]"
            />
            <div className="flex justify-between text-[11px] font-mono-numbers font-semibold text-[#64748B]">
              <span>₹6,000</span>
              <span className="font-bold text-[#0F172A] text-xs">Current Base Rent: {formatINR(rent)}/mo</span>
              <span>₹30,000</span>
            </div>
          </div>
        </div>

        {/* Side-by-Side Comparison Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-4xl mx-auto">
          {/* Card A: Typical Offline Broker PG (Danger) */}
          <div className="rounded-2xl border border-rose-200 bg-rose-50/30 p-6 sm:p-7 flex flex-col justify-between space-y-6">
            <div className="space-y-4">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <span className="inline-flex items-center gap-1 text-[11px] font-extrabold uppercase tracking-wider text-rose-700 bg-rose-100 border border-rose-200 px-2.5 py-0.5 rounded-md">
                    <AlertTriangle className="h-3 w-3" />
                    Traditional Broker PG
                  </span>
                  <h3 className="text-lg font-extrabold text-[#0F172A] mt-2">
                    Hidden Markups &amp; Fees
                  </h3>
                </div>
                <span className="text-xs font-bold text-rose-600 bg-rose-100/80 px-2 py-0.5 rounded">
                  +{inflationPercentage}% Cost Inflation
                </span>
              </div>

              {/* Cost Rows */}
              <div className="space-y-2.5 text-xs">
                <div className="flex items-center justify-between pb-2 border-b border-rose-100">
                  <span className="text-[#475569]">Quoted Advertised Rent</span>
                  <span className="font-mono-numbers font-semibold text-[#0F172A]">
                    {formatINR(rent)}
                  </span>
                </div>
                <div className="flex items-center justify-between pb-2 border-b border-rose-100 text-rose-700 font-medium">
                  <span className="flex items-center gap-1.5">
                    <XCircle className="h-3.5 w-3.5 shrink-0" />
                    Broker Commission (1 mo amortized)
                  </span>
                  <span className="font-mono-numbers font-bold">+{formatINR(brokerFeeMonthly)}/mo</span>
                </div>
                <div className="flex items-center justify-between pb-2 border-b border-rose-100 text-rose-700 font-medium">
                  <span className="flex items-center gap-1.5">
                    <XCircle className="h-3.5 w-3.5 shrink-0" />
                    Marked-up Commercial Electricity (₹14/u)
                  </span>
                  <span className="font-mono-numbers font-bold">+{formatINR(brokerElectricity)}/mo</span>
                </div>
                <div className="flex items-center justify-between pb-2 border-b border-rose-100 text-rose-700 font-medium">
                  <span className="flex items-center gap-1.5">
                    <XCircle className="h-3.5 w-3.5 shrink-0" />
                    Maintenance &amp; Generator Surcharge
                  </span>
                  <span className="font-mono-numbers font-bold">+{formatINR(brokerMaintenance)}/mo</span>
                </div>
                <div className="flex items-center justify-between text-[11px] text-[#64748B] pt-1">
                  <span>Security Deposit Risk:</span>
                  <span className="text-rose-600 font-bold">Often 50% non-refunded</span>
                </div>
              </div>
            </div>

            {/* Total Footer */}
            <div className="pt-4 border-t border-rose-200/80 flex items-baseline justify-between">
              <div>
                <span className="text-xs font-bold text-[#64748B] block">Real Monthly Outflow</span>
                <span className="text-2xl font-black text-rose-700 tabular-nums font-mono-numbers">
                  {formatINR(brokerTotal)}
                </span>
                <span className="text-xs text-rose-600 font-semibold"> / mo</span>
              </div>
              <span className="text-[11px] font-bold text-rose-700 bg-rose-100 px-2 py-1 rounded">
                Inflated Bill
              </span>
            </div>
          </div>

          {/* Card B: StayConnect Direct Stays (Success) */}
          <div className="rounded-2xl border-2 border-emerald-500/80 bg-white shadow-md p-6 sm:p-7 flex flex-col justify-between space-y-6 relative overflow-hidden">
            <div className="absolute top-0 right-0 bg-emerald-600 text-white text-[10px] font-extrabold uppercase px-3 py-1 rounded-bl-xl tracking-wider">
              Guaranteed Transparent
            </div>

            <div className="space-y-4">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <span className="inline-flex items-center gap-1 text-[11px] font-extrabold uppercase tracking-wider text-[#059669] bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 rounded-md">
                    <ShieldCheck className="h-3.5 w-3.5" />
                    StayConnect Direct
                  </span>
                  <h3 className="text-lg font-extrabold text-[#0F172A] mt-2">
                    Verified True Cost
                  </h3>
                </div>
              </div>

              {/* Cost Rows */}
              <div className="space-y-2.5 text-xs">
                <div className="flex items-center justify-between pb-2 border-b border-slate-100">
                  <span className="text-[#475569]">Verified Direct Owner Rent</span>
                  <span className="font-mono-numbers font-semibold text-[#0F172A]">
                    {formatINR(rent)}
                  </span>
                </div>
                <div className="flex items-center justify-between pb-2 border-b border-slate-100 text-[#059669] font-medium">
                  <span className="flex items-center gap-1.5">
                    <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
                    Brokerage Charges
                  </span>
                  <span className="font-mono-numbers font-black text-emerald-600">₹0 Forever</span>
                </div>
                <div className="flex items-center justify-between pb-2 border-b border-slate-100 text-[#334155] font-medium">
                  <span className="flex items-center gap-1.5">
                    <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600 shrink-0" />
                    Govt Domestic Meter Electricity
                  </span>
                  <span className="font-mono-numbers font-bold">~{formatINR(stayConnectElectricity)}/mo</span>
                </div>
                <div className="flex items-center justify-between pb-2 border-b border-slate-100 text-[#059669] font-medium">
                  <span className="flex items-center gap-1.5">
                    <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
                    Maintenance &amp; Daily Housekeeping
                  </span>
                  <span className="font-mono-numbers font-black text-emerald-600">Included (₹0)</span>
                </div>
                <div className="flex items-center justify-between text-[11px] text-[#64748B] pt-1">
                  <span>Security Deposit Protection:</span>
                  <span className="text-emerald-700 font-bold">100% Refundable Digital Escrow</span>
                </div>
              </div>
            </div>

            {/* Total Footer */}
            <div className="pt-4 border-t border-slate-100 flex items-baseline justify-between">
              <div>
                <span className="text-xs font-bold text-[#64748B] block">All-in Monthly Outflow</span>
                <span className="text-2xl font-black text-[#059669] tabular-nums font-mono-numbers">
                  {formatINR(stayConnectTotal)}
                </span>
                <span className="text-xs text-[#059669] font-semibold"> / mo</span>
              </div>
              <span className="text-[11px] font-bold text-[#059669] bg-emerald-50 border border-emerald-200 px-2.5 py-1 rounded-md">
                Exact Honest Price
              </span>
            </div>
          </div>
        </div>

        {/* Savings Callout Banner with Animated Ratio Bar */}
        <div className="mt-8 max-w-4xl mx-auto rounded-3xl bg-[#103C2E] p-6 sm:p-7 text-white flex flex-col gap-5 shadow-xl border border-emerald-700/50">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-5">
            <div className="flex items-center gap-4 text-center sm:text-left">
              <div className="relative hidden sm:flex h-12 w-12 rounded-2xl bg-emerald-500/20 text-emerald-300 items-center justify-center shrink-0 border border-emerald-500/30">
                <TrendingDown className="h-6 w-6" />
                <span className="absolute -top-1 -right-1 h-3 w-3 bg-[#F4A261] rounded-full border-2 border-[#103C2E]" />
              </div>
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-emerald-300">
                  Direct Tenant Advantage
                </p>
                <h4 className="text-lg sm:text-xl font-extrabold text-white mt-0.5">
                  You save <span className="text-emerald-300 font-mono font-black">{formatINR(monthlySavings)}/month</span> ({formatINR(annualSavings)}/year) on StayConnect
                </h4>
              </div>
            </div>

            <div className="flex items-center gap-3 shrink-0">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setIsCalculatorOpen(true)}
                className="text-xs font-bold bg-white/10 hover:bg-white/20 text-white border-white/20 active-press"
              >
                Custom Calculator
              </Button>
              <Button
                size="sm"
                asChild
                className="text-xs font-bold bg-[#F4A261] hover:bg-[#E78A42] text-[#202520] shadow-xs active-press"
              >
                <Link href="/properties">
                  Browse Stays
                  <ArrowRight className="ml-1 h-3.5 w-3.5" />
                </Link>
              </Button>
            </div>
          </div>

          {/* Real-time Dynamic Savings Comparison Bar */}
          <div className="pt-3 border-t border-emerald-800/80 space-y-2">
            <div className="flex items-center justify-between text-xs text-emerald-200">
              <span>StayConnect True Outflow ({formatINR(stayConnectTotal)})</span>
              <span className="text-rose-300">Broker Markup (+{formatINR(monthlySavings)})</span>
            </div>
            <div className="h-3 w-full bg-rose-900/60 rounded-full overflow-hidden flex">
              <div
                className="bg-emerald-400 h-full rounded-full transition-all duration-300 ease-spring"
                style={{ width: `${Math.round((stayConnectTotal / brokerTotal) * 100)}%` }}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Interactive Modal Trigger */}
      <CostCalculatorModal
        isOpen={isCalculatorOpen}
        onClose={() => setIsCalculatorOpen(false)}
      />
    </section>
  );
}
