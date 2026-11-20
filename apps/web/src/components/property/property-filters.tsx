"use client";

import * as React from "react";
import {
  SlidersHorizontal,
  RotateCcw,
  Check,
  ShieldCheck,
  Clock,
  Utensils,
  Zap,
  Bath,
  Lock,
  Building,
} from "lucide-react";
import { formatINR } from "@/lib/utils";

export interface DealbreakerState {
  noCurfew: boolean;
  foodIncluded: boolean;
  zeroLockIn: boolean;
  lowDeposit: boolean;
  acAvailable: boolean;
  attachedBath: boolean;
  verifiedOnly: boolean;
}

interface PropertyFiltersProps {
  stayFormats: string[];
  onStayFormatsChange: (formats: string[]) => void;
  selectedGender: string;
  onGenderChange: (gender: string) => void;
  tenantType: string;
  onTenantTypeChange: (type: string) => void;
  minBudget: number;
  maxBudget: number;
  onBudgetChange: (min: number, max: number) => void;
  occupancies: string[];
  onOccupanciesChange: (occupancies: string[]) => void;
  dealbreakers: DealbreakerState;
  onDealbreakersChange: (updater: (prev: DealbreakerState) => DealbreakerState) => void;
  onReset: () => void;
}

export function PropertyFilters({
  stayFormats,
  onStayFormatsChange,
  selectedGender,
  onGenderChange,
  tenantType,
  onTenantTypeChange,
  minBudget,
  maxBudget,
  onBudgetChange,
  occupancies,
  onOccupanciesChange,
  dealbreakers,
  onDealbreakersChange,
  onReset,
}: PropertyFiltersProps) {
  // Stay Format options
  const formatsList = [
    { id: "pg", label: "PG (Paying Guest)" },
    { id: "hostel", label: "Hostel" },
    { id: "coliving", label: "Co-living" },
    { id: "flat", label: "Full Flat (1/2/3 BHK)" },
    { id: "shared_room", label: "Shared Room" },
  ];

  const toggleFormat = (id: string) => {
    if (stayFormats.includes(id)) {
      onStayFormatsChange(stayFormats.filter((f) => f !== id));
    } else {
      onStayFormatsChange([...stayFormats, id]);
    }
  };

  const toggleOccupancy = (id: string) => {
    if (occupancies.includes(id)) {
      onOccupanciesChange(occupancies.filter((o) => o !== id));
    } else {
      onOccupanciesChange([...occupancies, id]);
    }
  };

  return (
    <div className="rounded-2xl border border-[#E2E8F0] bg-white p-5 shadow-2xs space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between pb-3 border-b border-[#E2E8F0]">
        <div className="flex items-center gap-2">
          <SlidersHorizontal className="h-4 w-4 text-[#0F172A]" />
          <h3 className="font-extrabold text-sm text-[#0F172A] tracking-[-0.02em]">
            Filter Stays
          </h3>
        </div>
        <button
          type="button"
          onClick={onReset}
          className="text-xs text-[#64748B] hover:text-[#EA580C] flex items-center gap-1 font-bold transition-colors cursor-pointer"
        >
          <RotateCcw className="h-3 w-3" />
          <span>Reset</span>
        </button>
      </div>

      {/* 1. Stay Format Multi-Select Pills */}
      <div className="space-y-2">
        <label className="text-xs font-bold uppercase tracking-wider text-[#64748B] block">
          Stay Format
        </label>
        <div className="flex flex-wrap gap-1.5">
          {formatsList.map((f) => {
            const isSelected = stayFormats.includes(f.id);
            return (
              <button
                key={f.id}
                type="button"
                onClick={() => toggleFormat(f.id)}
                className={`px-2.5 py-1.5 rounded-xl text-xs font-bold transition-all border ${
                  isSelected
                    ? "bg-[#0F172A] text-white border-[#0F172A] shadow-2xs"
                    : "bg-slate-50 text-[#475569] border-[#E2E8F0] hover:border-slate-300"
                }`}
              >
                {f.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* 2. Gender / Tenant Type */}
      <div className="space-y-3">
        <div className="space-y-1.5">
          <label className="text-xs font-bold uppercase tracking-wider text-[#64748B] block">
            Gender Preference
          </label>
          <div className="grid grid-cols-3 gap-1.5">
            {[
              { id: "any", label: "Any Gender" },
              { id: "male", label: "Boys Only" },
              { id: "female", label: "Girls Only" },
            ].map((g) => (
              <button
                key={g.id}
                type="button"
                onClick={() => onGenderChange(g.id)}
                className={`py-1.5 px-2 rounded-xl text-xs font-bold transition-all border text-center ${
                  selectedGender === g.id
                    ? "bg-[#0F172A] text-white border-[#0F172A] shadow-2xs"
                    : "bg-slate-50 text-[#475569] border-[#E2E8F0] hover:border-slate-300"
                }`}
              >
                {g.label}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-1.5">
          <label className="text-xs font-bold uppercase tracking-wider text-[#64748B] block">
            Tenant Cohort
          </label>
          <div className="grid grid-cols-3 gap-1.5">
            {[
              { id: "all", label: "Everyone" },
              { id: "students", label: "Students" },
              { id: "professionals", label: "Professionals" },
            ].map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => onTenantTypeChange(t.id)}
                className={`py-1.5 px-2 rounded-xl text-xs font-bold transition-all border text-center ${
                  tenantType === t.id
                    ? "bg-[#EA580C] text-white border-[#EA580C] shadow-2xs"
                    : "bg-slate-50 text-[#475569] border-[#E2E8F0] hover:border-slate-300"
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* 3. Monthly Budget Dual Slider + Quick Preset Buttons */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <label className="text-xs font-bold uppercase tracking-wider text-[#64748B]">
            Monthly Budget
          </label>
          <span className="text-xs font-black font-mono-numbers text-[#0F172A] tabular-nums">
            {formatINR(minBudget)} – {formatINR(maxBudget)}
          </span>
        </div>

        {/* Quick Budget Presets */}
        <div className="grid grid-cols-3 gap-1.5">
          {[
            { label: "Under ₹8k", min: 4000, max: 8000 },
            { label: "₹8k–₹15k", min: 8000, max: 15000 },
            { label: "₹15k+", min: 15000, max: 40000 },
          ].map((preset) => {
            const isActive = minBudget === preset.min && maxBudget === preset.max;
            return (
              <button
                key={preset.label}
                type="button"
                onClick={() => onBudgetChange(preset.min, preset.max)}
                className={`py-1.5 px-1 rounded-xl text-[11px] font-bold border transition-all text-center ${
                  isActive
                    ? "bg-[#0F172A] text-white border-[#0F172A] shadow-2xs"
                    : "bg-slate-50 text-[#475569] border-[#E2E8F0] hover:border-slate-300"
                }`}
              >
                {preset.label}
              </button>
            );
          })}
        </div>

        {/* Max Slider */}
        <div className="space-y-1">
          <input
            type="range"
            min={5000}
            max={40000}
            step={1000}
            value={maxBudget}
            onChange={(e) => onBudgetChange(minBudget, Number(e.target.value))}
            className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-[#EA580C]"
          />
          <div className="flex justify-between text-[10px] text-[#64748B] font-mono-numbers">
            <span>₹5,000</span>
            <span>Max: {formatINR(maxBudget)}/mo</span>
            <span>₹40,000</span>
          </div>
        </div>
      </div>

      {/* 4. Room Occupancy */}
      <div className="space-y-2">
        <label className="text-xs font-bold uppercase tracking-wider text-[#64748B] block">
          Room Occupancy
        </label>
        <div className="grid grid-cols-3 gap-1.5">
          {[
            { id: "single", label: "Single Private" },
            { id: "double", label: "Double Sharing" },
            { id: "triple", label: "Triple Sharing" },
          ].map((occ) => {
            const isSelected = occupancies.includes(occ.id);
            return (
              <button
                key={occ.id}
                type="button"
                onClick={() => toggleOccupancy(occ.id)}
                className={`py-1.5 px-1 rounded-xl text-[11px] font-bold border transition-all text-center ${
                  isSelected
                    ? "bg-[#0F172A] text-white border-[#0F172A] shadow-2xs"
                    : "bg-slate-50 text-[#475569] border-[#E2E8F0] hover:border-slate-300"
                }`}
              >
                {occ.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* 5. Indian Renter Dealbreakers (Checkboxes) */}
      <div className="space-y-2.5 pt-2 border-t border-[#E2E8F0]">
        <label className="text-xs font-bold uppercase tracking-wider text-[#64748B] block">
          Renter Dealbreakers
        </label>

        <div className="space-y-2 text-xs">
          <label className="flex items-center gap-2 text-[#334155] font-semibold cursor-pointer select-none">
            <input
              type="checkbox"
              checked={dealbreakers.verifiedOnly}
              onChange={(e) =>
                onDealbreakersChange((prev) => ({ ...prev, verifiedOnly: e.target.checked }))
              }
              className="h-4 w-4 rounded border-[#E2E8F0] text-[#059669] focus:ring-[#059669]"
            />
            <span className="flex items-center gap-1 text-[#059669] font-bold">
              <ShieldCheck className="h-3.5 w-3.5" />
              4-Tier Ground Verified Only
            </span>
          </label>

          <label className="flex items-center gap-2 text-[#334155] font-medium cursor-pointer select-none">
            <input
              type="checkbox"
              checked={dealbreakers.foodIncluded}
              onChange={(e) =>
                onDealbreakersChange((prev) => ({ ...prev, foodIncluded: e.target.checked }))
              }
              className="h-4 w-4 rounded border-[#E2E8F0] text-[#EA580C] focus:ring-[#EA580C]"
            />
            <span className="flex items-center gap-1">
              <Utensils className="h-3.5 w-3.5 text-[#EA580C]" />
              Food / Mess Included in Rent
            </span>
          </label>

          <label className="flex items-center gap-2 text-[#334155] font-medium cursor-pointer select-none">
            <input
              type="checkbox"
              checked={dealbreakers.noCurfew}
              onChange={(e) =>
                onDealbreakersChange((prev) => ({ ...prev, noCurfew: e.target.checked }))
              }
              className="h-4 w-4 rounded border-[#E2E8F0] text-[#EA580C] focus:ring-[#EA580C]"
            />
            <span className="flex items-center gap-1">
              <Clock className="h-3.5 w-3.5 text-[#EA580C]" />
              No Gate Curfew (24x7 Entry)
            </span>
          </label>

          <label className="flex items-center gap-2 text-[#334155] font-medium cursor-pointer select-none">
            <input
              type="checkbox"
              checked={dealbreakers.zeroLockIn}
              onChange={(e) =>
                onDealbreakersChange((prev) => ({ ...prev, zeroLockIn: e.target.checked }))
              }
              className="h-4 w-4 rounded border-[#E2E8F0] text-[#EA580C] focus:ring-[#EA580C]"
            />
            <span className="flex items-center gap-1">
              <Lock className="h-3.5 w-3.5 text-[#EA580C]" />
              Zero Lock-in Period (1-Mo Minimum)
            </span>
          </label>

          <label className="flex items-center gap-2 text-[#334155] font-medium cursor-pointer select-none">
            <input
              type="checkbox"
              checked={dealbreakers.lowDeposit}
              onChange={(e) =>
                onDealbreakersChange((prev) => ({ ...prev, lowDeposit: e.target.checked }))
              }
              className="h-4 w-4 rounded border-[#E2E8F0] text-[#EA580C] focus:ring-[#EA580C]"
            />
            <span>Deposit &le; 1 Month Rent</span>
          </label>

          <label className="flex items-center gap-2 text-[#334155] font-medium cursor-pointer select-none">
            <input
              type="checkbox"
              checked={dealbreakers.acAvailable}
              onChange={(e) =>
                onDealbreakersChange((prev) => ({ ...prev, acAvailable: e.target.checked }))
              }
              className="h-4 w-4 rounded border-[#E2E8F0] text-[#EA580C] focus:ring-[#EA580C]"
            />
            <span className="flex items-center gap-1">
              <Zap className="h-3.5 w-3.5 text-[#EA580C]" />
              AC Rooms Available
            </span>
          </label>

          <label className="flex items-center gap-2 text-[#334155] font-medium cursor-pointer select-none">
            <input
              type="checkbox"
              checked={dealbreakers.attachedBath}
              onChange={(e) =>
                onDealbreakersChange((prev) => ({ ...prev, attachedBath: e.target.checked }))
              }
              className="h-4 w-4 rounded border-[#E2E8F0] text-[#EA580C] focus:ring-[#EA580C]"
            />
            <span className="flex items-center gap-1">
              <Bath className="h-3.5 w-3.5 text-[#EA580C]" />
              Attached Private Washroom
            </span>
          </label>
        </div>
      </div>
    </div>
  );
}
