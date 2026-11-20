"use client";

import * as React from "react";
import {
  Calculator,
  ShieldCheck,
  Zap,
  Utensils,
  Calendar,
  Clock,
  Sparkles,
  TrendingDown,
  Info,
  CheckCircle2,
  Receipt,
  Coins,
} from "lucide-react";
import { formatINR } from "@/lib/utils";

export interface OccupancyTierOption {
  id: string;
  name: string;
  sharingType: string;
  rent: number;
  deposit: number;
}

interface TrueCostCalculatorProps {
  baseRent?: number;
  securityDeposit?: number;
  electricityEstimate?: number;
  foodOptionMonthly?: number;
  maintenanceFee?: number;
  hasFood?: boolean;
  occupancyTiers?: OccupancyTierOption[];
  selectedTierId?: string;
  onSelectTier?: (tier: OccupancyTierOption) => void;
  className?: string;
}

export function TrueCostCalculator({
  baseRent = 8500,
  securityDeposit = 15000,
  electricityEstimate = 600,
  foodOptionMonthly = 2200,
  maintenanceFee = 0,
  hasFood = true,
  occupancyTiers,
  selectedTierId,
  onSelectTier,
  className = "",
}: TrueCostCalculatorProps) {
  // 1. Dynamic Inputs
  const [internalRent, setInternalRent] = React.useState<number>(baseRent);
  const [internalDeposit, setInternalDeposit] = React.useState<number>(securityDeposit);

  // Sync internal state when props change
  React.useEffect(() => {
    setInternalRent(baseRent);
  }, [baseRent]);

  React.useEffect(() => {
    setInternalDeposit(securityDeposit);
  }, [securityDeposit]);

  // AC Usage options: "non_ac", "moderate", "heavy"
  const [acUsage, setAcUsage] = React.useState<"non_ac" | "moderate" | "heavy">("moderate");

  // Meal Plan: "included" vs "opt_out"
  const [includeFood, setIncludeFood] = React.useState<boolean>(hasFood);

  // Planned Stay Duration: 3, 6, 11 months
  const [stayDuration, setStayDuration] = React.useState<number>(6);

  // Active Output Tab: "monthly" vs "day1"
  const [activeTab, setActiveTab] = React.useState<"monthly" | "day1">("monthly");

  // Calculation Logic
  // Sub-meter @ ₹10/unit
  // non_ac: 60 units (fan, lights, laptop, mobile) = ₹600
  // moderate: 60 units + 100 units AC (4 hrs/night) = 160 units = ₹1,600
  // heavy: 60 units + 220 units AC (8+ hrs/day) = 280 units = ₹2,800
  const electricityMap = {
    non_ac: { units: 60, cost: 600, label: "Fan & Base (60 kWh)" },
    moderate: { units: 160, cost: 1600, label: "Moderate AC 4h/night (160 kWh)" },
    heavy: { units: 280, cost: 2800, label: "Heavy AC 8h+/day (280 kWh)" },
  };

  const currentElectricity = electricityMap[acUsage].cost;
  const currentFood = includeFood ? foodOptionMonthly : 0;
  const totalMonthlyBurn = internalRent + currentElectricity + currentFood + maintenanceFee;

  // Day-1 Move-in Cash Required: 1st Month Rent + Refundable Deposit + ₹0 Onboarding
  const day1TotalCash = internalRent + internalDeposit;

  // Traditional Broker Comparison:
  // 1 month rent brokerage + ₹1,500 agreement markup
  const brokerUpfrontSavings = internalRent;

  return (
    <div
      id="calculator"
      className={`rounded-2xl border border-[#E2E8F0] bg-white shadow-sm overflow-hidden flex flex-col justify-between ${className}`}
    >
      {/* Header */}
      <div className="bg-[#FAF9F6] p-4 sm:p-5 border-b border-[#E2E8F0]">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#0F172A] text-white shadow-2xs shrink-0">
              <Calculator className="h-4 w-4 text-[#EA580C]" />
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <h3 className="text-sm sm:text-base font-extrabold text-[#0F172A] tracking-[-0.02em]">
                  True Cost Calculator™
                </h3>
              </div>
              <p className="text-[11px] text-[#64748B]">
                100% Transparent all-in monthly &amp; upfront forecast
              </p>
            </div>
          </div>
          <span className="inline-flex items-center gap-1 rounded-md bg-emerald-50 px-2 py-0.5 text-[10px] font-extrabold text-[#059669] border border-emerald-200">
            <ShieldCheck className="h-3 w-3 text-[#059669]" />
            Zero Brokerage
          </span>
        </div>
      </div>

      {/* Interactive Controls Section */}
      <div className="p-4 sm:p-5 space-y-4 border-b border-[#E2E8F0]/80">
        {/* 1. Occupancy Tier Selector (if provided) */}
        {occupancyTiers && occupancyTiers.length > 0 && (
          <div className="space-y-1.5">
            <label className="text-[11px] font-bold uppercase tracking-wider text-[#0F172A] block">
              Sharing &amp; Room Format:
            </label>
            <div className="grid grid-cols-3 gap-1.5">
              {occupancyTiers.map((tier) => {
                const isSelected = selectedTierId
                  ? selectedTierId === tier.id
                  : internalRent === tier.rent;
                return (
                  <button
                    key={tier.id}
                    type="button"
                    onClick={() => {
                      setInternalRent(tier.rent);
                      setInternalDeposit(tier.deposit);
                      if (onSelectTier) onSelectTier(tier);
                    }}
                    className={`p-2 rounded-xl text-center border transition-all text-xs flex flex-col justify-between ${
                      isSelected
                        ? "border-[#EA580C] bg-orange-50 text-[#0F172A] font-bold shadow-2xs"
                        : "border-[#E2E8F0] bg-[#FAF9F6] text-[#64748B] hover:text-[#0F172A] hover:bg-white"
                    }`}
                  >
                    <span className="text-[10px] uppercase truncate block">{tier.sharingType}</span>
                    <span className="font-extrabold font-mono tabular-nums text-xs mt-0.5">
                      {formatINR(tier.rent)}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* 2. AC Usage Selector */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between">
            <label className="text-[11px] font-bold uppercase tracking-wider text-[#0F172A] flex items-center gap-1">
              <Zap className="h-3 w-3 text-[#EA580C]" />
              <span>Electricity &amp; AC Usage:</span>
            </label>
            <span className="text-[10px] text-[#64748B] font-mono">
              @ ₹10/unit Sub-meter
            </span>
          </div>

          <div className="grid grid-cols-3 gap-1.5">
            {[
              { id: "non_ac", label: "Non-AC / Fan", cost: 600 },
              { id: "moderate", label: "Moderate AC (4h)", cost: 1600 },
              { id: "heavy", label: "Heavy AC (8h+)", cost: 2800 },
            ].map((option) => (
              <button
                key={option.id}
                type="button"
                onClick={() => setAcUsage(option.id as any)}
                className={`p-2 rounded-xl text-center border transition-all text-xs flex flex-col justify-between ${
                  acUsage === option.id
                    ? "border-[#EA580C] bg-orange-50 text-[#0F172A] font-bold shadow-2xs"
                    : "border-[#E2E8F0] bg-[#FAF9F6] text-[#64748B] hover:text-[#0F172A] hover:bg-white"
                }`}
              >
                <span className="text-[10px] truncate block">{option.label}</span>
                <span className="font-extrabold font-mono tabular-nums text-xs mt-0.5">
                  +{formatINR(option.cost)}
                </span>
              </button>
            ))}
          </div>
        </div>

        {/* 3. Meal Plan Option */}
        <div className="space-y-1.5">
          <label className="text-[11px] font-bold uppercase tracking-wider text-[#0F172A] flex items-center gap-1">
            <Utensils className="h-3 w-3 text-[#EA580C]" />
            <span>Food &amp; Mess Plan:</span>
          </label>

          <div className="grid grid-cols-2 gap-1.5 text-xs">
            <button
              type="button"
              onClick={() => setIncludeFood(true)}
              className={`p-2 rounded-xl text-left border transition-all flex items-center justify-between ${
                includeFood
                  ? "border-emerald-500 bg-emerald-50 text-[#0F172A] font-bold shadow-2xs"
                  : "border-[#E2E8F0] bg-[#FAF9F6] text-[#64748B] hover:text-[#0F172A] hover:bg-white"
              }`}
            >
              <div>
                <span className="block text-xs">Include 3 Meals</span>
                <span className="text-[10px] text-emerald-700 font-medium">Daily Mess</span>
              </div>
              <span className="font-mono font-bold text-xs tabular-nums text-emerald-700">
                +{formatINR(foodOptionMonthly)}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setIncludeFood(false)}
              className={`p-2 rounded-xl text-left border transition-all flex items-center justify-between ${
                !includeFood
                  ? "border-[#0F172A] bg-slate-100 text-[#0F172A] font-bold shadow-2xs"
                  : "border-[#E2E8F0] bg-[#FAF9F6] text-[#64748B] hover:text-[#0F172A] hover:bg-white"
              }`}
            >
              <div>
                <span className="block text-xs">Self-Cook / Out</span>
                <span className="text-[10px] text-[#64748B] font-medium">Opt Out</span>
              </div>
              <span className="font-mono font-bold text-xs tabular-nums text-[#64748B]">
                ₹0
              </span>
            </button>
          </div>
        </div>

        {/* 4. Planned Stay Duration Slider */}
        <div className="space-y-1.5 pt-1">
          <div className="flex items-center justify-between text-xs">
            <label className="text-[11px] font-bold uppercase tracking-wider text-[#0F172A] flex items-center gap-1">
              <Calendar className="h-3 w-3 text-[#EA580C]" />
              <span>Tenancy Duration:</span>
            </label>
            <span className="font-bold text-[#EA580C] font-mono">
              {stayDuration} Months Stay
            </span>
          </div>

          <div className="grid grid-cols-3 gap-1.5">
            {[3, 6, 11].map((mo) => (
              <button
                key={mo}
                type="button"
                onClick={() => setStayDuration(mo)}
                className={`py-1.5 px-2 rounded-lg text-xs font-bold border transition-all tabular-nums font-mono ${
                  stayDuration === mo
                    ? "bg-[#0F172A] text-white border-[#0F172A] shadow-2xs"
                    : "bg-[#FAF9F6] text-[#64748B] border-[#E2E8F0] hover:text-[#0F172A]"
                }`}
              >
                {mo} Months
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Dual Breakdown Output: 2 Tabs */}
      <div className="p-4 sm:p-5 space-y-4">
        {/* Tab Switcher Buttons */}
        <div className="flex items-center p-1 bg-slate-100 rounded-xl">
          <button
            type="button"
            onClick={() => setActiveTab("monthly")}
            className={`flex-1 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-1.5 ${
              activeTab === "monthly"
                ? "bg-white text-[#0F172A] shadow-2xs"
                : "text-[#64748B] hover:text-[#0F172A]"
            }`}
          >
            <Receipt className="h-3.5 w-3.5" />
            <span>True Monthly Burn</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("day1")}
            className={`flex-1 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-1.5 ${
              activeTab === "day1"
                ? "bg-white text-[#0F172A] shadow-2xs"
                : "text-[#64748B] hover:text-[#0F172A]"
            }`}
          >
            <Coins className="h-3.5 w-3.5" />
            <span>Day-1 Move-In Cash</span>
          </button>
        </div>

        {/* Tab 1: True Monthly Burn */}
        {activeTab === "monthly" && (
          <div className="space-y-2.5 text-xs animate-in fade-in">
            <div className="flex items-center justify-between pb-1.5 border-b border-[#F1F5F9]">
              <span className="text-[#475569]">Base Room Rent</span>
              <span className="font-mono font-bold text-[#0F172A] tabular-nums">
                {formatINR(internalRent)}
              </span>
            </div>

            <div className="flex items-center justify-between pb-1.5 border-b border-[#F1F5F9]">
              <span className="text-[#475569] flex items-center gap-1">
                <span>Maintenance &amp; High-Speed Wi-Fi</span>
                <span className="text-[10px] text-emerald-600 font-semibold bg-emerald-50 px-1 rounded">
                  Included
                </span>
              </span>
              <span className="font-mono font-semibold text-emerald-600 tabular-nums">
                ₹0
              </span>
            </div>

            <div className="flex items-center justify-between pb-1.5 border-b border-[#F1F5F9]">
              <span className="text-[#475569]">
                Estimated Electricity ({electricityMap[acUsage].units} kWh @ ₹10)
              </span>
              <span className="font-mono font-semibold text-[#0F172A] tabular-nums">
                +{formatINR(currentElectricity)}
              </span>
            </div>

            <div className="flex items-center justify-between pb-1.5 border-b border-[#F1F5F9]">
              <span className="text-[#475569]">
                3 Daily Home Meals (Mess)
              </span>
              <span className="font-mono font-semibold tabular-nums text-[#0F172A]">
                {includeFood ? `+${formatINR(foodOptionMonthly)}` : "₹0 (Opted Out)"}
              </span>
            </div>

            <div className="flex items-center justify-between pb-1.5 border-b border-[#F1F5F9]">
              <span className="text-[#475569]">Water &amp; Daily Housekeeping</span>
              <span className="font-mono font-semibold text-emerald-600 tabular-nums">
                ₹0 (Free)
              </span>
            </div>

            {/* Total Effective Monthly Cost */}
            <div className="pt-2 flex items-baseline justify-between">
              <div>
                <span className="text-xs font-bold text-[#64748B] block">
                  Total Effective Monthly Cost
                </span>
                <span className="text-xs text-[#059669] font-medium">
                  Zero hidden meter tariffs
                </span>
              </div>
              <div className="text-right">
                <span className="text-2xl font-black text-[#0F172A] font-mono tabular-nums">
                  {formatINR(totalMonthlyBurn)}
                </span>
                <span className="text-xs font-semibold text-[#475569]"> / mo</span>
              </div>
            </div>
          </div>
        )}

        {/* Tab 2: Day-1 Move-In Cost */}
        {activeTab === "day1" && (
          <div className="space-y-2.5 text-xs animate-in fade-in">
            <div className="flex items-center justify-between pb-1.5 border-b border-[#F1F5F9]">
              <span className="text-[#475569]">First Month Rent</span>
              <span className="font-mono font-bold text-[#0F172A] tabular-nums">
                {formatINR(internalRent)}
              </span>
            </div>

            <div className="flex items-center justify-between pb-1.5 border-b border-[#F1F5F9]">
              <div>
                <span className="text-[#475569] block">Refundable Security Deposit</span>
                <span className="text-[10px] text-emerald-600 font-semibold">
                  100% Refundable via Escrow
                </span>
              </div>
              <span className="font-mono font-bold text-[#0F172A] tabular-nums">
                {formatINR(internalDeposit)}
              </span>
            </div>

            <div className="flex items-center justify-between pb-1.5 border-b border-[#F1F5F9]">
              <span className="text-[#475569]">Brokerage / Finder Fee</span>
              <span className="font-mono font-black text-emerald-600 tabular-nums">
                ₹0 Forever
              </span>
            </div>

            <div className="flex items-center justify-between pb-1.5 border-b border-[#F1F5F9]">
              <span className="text-[#475569]">Onboarding &amp; Agreement Fee</span>
              <span className="font-mono font-semibold text-emerald-600 tabular-nums">
                ₹0 (Free)
              </span>
            </div>

            {/* Total Upfront Cash Required */}
            <div className="pt-2 flex items-baseline justify-between">
              <div>
                <span className="text-xs font-bold text-[#64748B] block">
                  Total Day-1 Cash Needed
                </span>
                <span className="text-[10px] text-emerald-600 font-bold">
                  Includes 100% refundable deposit
                </span>
              </div>
              <div className="text-right">
                <span className="text-2xl font-black text-[#059669] font-mono tabular-nums">
                  {formatINR(day1TotalCash)}
                </span>
              </div>
            </div>

            {/* Refund Policy Note */}
            <div className="p-3 bg-emerald-50 rounded-xl border border-emerald-200/80 text-[11px] text-emerald-900 leading-snug">
              <strong className="block text-[#059669] font-bold mb-0.5">
                ✓ Guaranteed Deposit Protection:
              </strong>
              Your deposit of <span className="font-mono font-bold">{formatINR(internalDeposit)}</span> is returned within 7 days of vacating with zero painting deductions or arbitrary move-out cuts.
            </div>
          </div>
        )}

        {/* 3. Vs. Traditional Broker Savings Callout */}
        <div className="rounded-xl bg-gradient-to-r from-emerald-500/10 via-emerald-500/15 to-emerald-500/10 border border-emerald-500/30 p-3.5 space-y-1">
          <div className="flex items-center gap-2 text-emerald-800">
            <TrendingDown className="h-4 w-4 text-[#059669] shrink-0" />
            <span className="text-xs font-extrabold text-[#059669]">
              You save {formatINR(brokerUpfrontSavings)} in upfront brokerage on StayConnect
            </span>
          </div>
          <p className="text-[11px] text-emerald-900 leading-relaxed pl-6">
            Local brokers in this locality charge 1 month rent ({formatINR(internalRent)}) plus agreement fees.
            StayConnect owners are direct and 100% zero brokerage.
          </p>
        </div>
      </div>
    </div>
  );
}
