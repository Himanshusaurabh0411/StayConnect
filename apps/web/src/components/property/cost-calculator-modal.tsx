"use client";

import * as React from "react";
import { createPortal } from "react-dom";
import {
  Calculator,
  X,
  ShieldCheck,
  TrendingDown,
  Sparkles,
} from "lucide-react";
import { TrueCostCalculator } from "./cost-calculator";
import { formatINR } from "@/lib/utils";

interface CostCalculatorModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialRent?: number;
  initialDeposit?: number;
}

export function CostCalculatorModal({
  isOpen,
  onClose,
  initialRent = 9500,
  initialDeposit = 18000,
}: CostCalculatorModalProps) {
  const [mounted, setMounted] = React.useState(false);
  const [rent, setRent] = React.useState<number>(initialRent);
  const [deposit, setDeposit] = React.useState<number>(initialDeposit);

  React.useEffect(() => {
    setMounted(true);
  }, []);

  // Close on Escape key
  React.useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    if (isOpen) {
      document.body.style.overflow = "hidden";
      window.addEventListener("keydown", handleKeyDown);
    } else {
      document.body.style.overflow = "unset";
    }
    return () => {
      document.body.style.overflow = "unset";
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen, onClose]);

  if (!isOpen || !mounted) return null;

  const modalContent = (
    <div className="fixed inset-0 z-[9999] overflow-y-auto bg-black/80 backdrop-blur-sm animate-in fade-in duration-200">
      {/* Backdrop */}
      <div
        className="fixed inset-0 -z-10"
        onClick={onClose}
        aria-hidden="true"
      />

      <div className="min-h-full w-full flex items-end sm:items-center justify-center p-0 sm:p-6 py-4 sm:py-8">
        {/* Modal Dialog Container / Mobile Bottom Sheet */}
        <div
          className="relative w-full max-w-xl rounded-t-3xl sm:rounded-2xl border border-[#E2E8F0] bg-white shadow-2xl overflow-hidden z-10 animate-in slide-in-from-bottom-4 sm:zoom-in-95 duration-200 flex flex-col max-h-[92vh] my-auto"
          onClick={(e) => e.stopPropagation()}
        >
        {/* Top Bar with Title and Close Button */}
        <div className="flex items-center justify-between p-4 sm:p-5 border-b border-[#E2E8F0] bg-[#FAF9F6]">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#0F172A] text-white shadow-2xs shrink-0">
              <Calculator className="h-4 w-4 text-[#EA580C]" />
            </div>
            <div>
              <h2 className="text-base font-extrabold text-[#0F172A] tracking-[-0.02em]">
                True Cost Calculator™
              </h2>
              <p className="text-xs text-[#64748B]">
                Forecast your all-in monthly rent &amp; day-1 move-in expenses
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="flex h-8 w-8 items-center justify-center rounded-lg text-[#64748B] hover:text-[#0F172A] hover:bg-slate-200/60 transition-colors cursor-pointer"
            aria-label="Close Calculator"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="p-4 sm:p-6 overflow-y-auto space-y-5">
          {/* Base Rent Slider */}
          <div className="p-4 rounded-xl bg-[#FAF9F6] border border-[#E2E8F0] space-y-2.5">
            <div className="flex items-center justify-between text-xs">
              <span className="font-bold uppercase tracking-wider text-[#0F172A]">
                Target Base Rent:
              </span>
              <span className="text-base font-black text-[#0F172A] tabular-nums font-mono-numbers">
                {formatINR(rent)}
                <span className="text-xs font-normal text-[#64748B]"> / mo</span>
              </span>
            </div>

            <input
              type="range"
              min={5000}
              max={35000}
              step={500}
              value={rent}
              onChange={(e) => {
                const newRent = Number(e.target.value);
                setRent(newRent);
                setDeposit(newRent * 2);
              }}
              className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-[#EA580C]"
            />

            <div className="flex justify-between text-[10px] text-[#64748B] font-mono-numbers font-medium">
              <span>₹5,000</span>
              <span>₹20,000</span>
              <span>₹35,000</span>
            </div>
          </div>

          {/* Full Interactive Calculator Component */}
          <TrueCostCalculator
            baseRent={rent}
            securityDeposit={deposit}
            foodOptionMonthly={2200}
            hasFood={true}
            className="border-0 shadow-none p-0"
          />
        </div>
      </div>
    </div>
  </div>
  );

  return createPortal(modalContent, document.body);
}
