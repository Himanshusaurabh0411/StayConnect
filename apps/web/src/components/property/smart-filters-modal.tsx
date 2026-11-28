"use client";

import * as React from "react";
import { createPortal } from "react-dom";
import { X, SlidersHorizontal, ArrowRight, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";

interface SmartFiltersModalProps {
  isOpen: boolean;
  onClose: () => void;
  minBudget: number;
  maxBudget: number;
  onBudgetChange: (min: number, max: number) => void;
  selectedType: string;
  onTypeChange: (type: string) => void;
  foodIncluded: boolean;
  onFoodChange: (val: boolean) => void;
  acAvailable: boolean;
  onAcChange: (val: boolean) => void;
  girlsOnly: boolean;
  onGirlsOnlyChange: (val: boolean) => void;
  onReset: () => void;
  totalResultsCount?: number;
}

export function SmartFiltersModal({
  isOpen,
  onClose,
  minBudget,
  maxBudget,
  onBudgetChange,
  selectedType,
  onTypeChange,
  foodIncluded,
  onFoodChange,
  acAvailable,
  onAcChange,
  girlsOnly,
  onGirlsOnlyChange,
  onReset,
  totalResultsCount = 24,
}: SmartFiltersModalProps) {
  const [mounted, setMounted] = React.useState(false);

  React.useEffect(() => {
    setMounted(true);
  }, []);

  if (!isOpen || !mounted) return null;

  const modalContent = (
    <div className="fixed inset-0 z-[9999] overflow-y-auto bg-black/80 backdrop-blur-sm animate-in fade-in duration-200">
      {/* Backdrop */}
      <div
        className="fixed inset-0 -z-10"
        onClick={onClose}
        aria-hidden="true"
      />

      <div className="min-h-full w-full flex items-center justify-center p-4 py-8">
        {/* Modal Dialog Card */}
        <div
          className="relative w-full max-w-md rounded-2xl border border-[#E5E7EB] bg-white p-6 shadow-2xl z-10 animate-in zoom-in-95 duration-200 space-y-6 my-auto"
          onClick={(e) => e.stopPropagation()}
        >
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-[#E5E7EB]">
          <div className="flex items-center gap-2">
            <div className="h-8 w-8 rounded-lg bg-[#E7F0E8] flex items-center justify-center text-[#164E3B]">
              <SlidersHorizontal className="h-4 w-4" />
            </div>
            <h3 className="text-base font-extrabold text-[#202520]">Smart Search Filters</h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-[#6B7280] hover:text-[#202520] hover:bg-[#F7F6F1]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* 1. Budget Range */}
        <div className="space-y-2">
          <div className="flex justify-between items-center text-xs">
            <span className="font-bold text-[#202520]">Budget Range</span>
            <span className="font-mono font-bold text-[#164E3B]">
              ₹{(minBudget / 1000).toFixed(0)}k – ₹{(maxBudget / 1000).toFixed(0)}k / mo
            </span>
          </div>
          <input
            type="range"
            min="3000"
            max="35000"
            step="1000"
            value={maxBudget}
            onChange={(e) => onBudgetChange(minBudget, Number(e.target.value))}
            className="w-full accent-[#164E3B] cursor-pointer"
          />
          <div className="flex justify-between text-[10px] text-[#6B7280] font-mono">
            <span>₹3k</span>
            <span>₹15k (Student Average)</span>
            <span>₹35k+</span>
          </div>
        </div>

        {/* 2. Property Type */}
        <div className="space-y-2">
          <span className="text-xs font-bold text-[#202520] block">Property Type</span>
          <div className="grid grid-cols-3 gap-2">
            {[
              { id: "all", label: "All Stays" },
              { id: "pg", label: "PG" },
              { id: "hostel", label: "Hostel" },
              { id: "flat", label: "Flat" },
            ].map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => onTypeChange(t.id)}
                className={`py-2 px-3 rounded-xl text-xs font-bold transition-all border ${
                  selectedType === t.id
                    ? "bg-[#164E3B] text-white border-[#164E3B] shadow-xs"
                    : "bg-[#F7F6F1] text-[#202520] border-[#E5E7EB] hover:bg-white"
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>
        </div>

        {/* 3. Dealbreaker Toggles */}
        <div className="space-y-3 pt-2 border-t border-[#E5E7EB]">
          {/* Food Included */}
          <label className="flex items-center justify-between cursor-pointer py-1">
            <span className="text-xs font-semibold text-[#202520]">Food / Mess Included</span>
            <input
              type="checkbox"
              checked={foodIncluded}
              onChange={(e) => onFoodChange(e.target.checked)}
              className="h-4 w-4 rounded border-[#E5E7EB] text-[#164E3B] focus:ring-[#164E3B]"
            />
          </label>

          {/* AC Available */}
          <label className="flex items-center justify-between cursor-pointer py-1">
            <span className="text-xs font-semibold text-[#202520]">Air Conditioning (AC)</span>
            <input
              type="checkbox"
              checked={acAvailable}
              onChange={(e) => onAcChange(e.target.checked)}
              className="h-4 w-4 rounded border-[#E5E7EB] text-[#164E3B] focus:ring-[#164E3B]"
            />
          </label>

          {/* Girls Only */}
          <label className="flex items-center justify-between cursor-pointer py-1">
            <span className="text-xs font-semibold text-[#202520]">Girls Only / Women Hostel</span>
            <input
              type="checkbox"
              checked={girlsOnly}
              onChange={(e) => onGirlsOnlyChange(e.target.checked)}
              className="h-4 w-4 rounded border-[#E5E7EB] text-[#164E3B] focus:ring-[#164E3B]"
            />
          </label>
        </div>

        {/* Actions Footer */}
        <div className="pt-3 border-t border-[#E5E7EB] flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={onReset}
            className="inline-flex items-center gap-1 text-xs font-bold text-[#6B7280] hover:text-[#202520] cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Reset All</span>
          </button>

          <Button
            onClick={onClose}
            className="flex-1 bg-[#164E3B] hover:bg-[#103C2E] text-white font-bold text-xs h-10 rounded-xl justify-center"
          >
            <span>Apply Filters ({totalResultsCount} Stays)</span>
            <ArrowRight className="ml-1.5 h-3.5 w-3.5" />
          </Button>
        </div>
      </div>
    </div>
  </div>
  );

  return createPortal(modalContent, document.body);
}
