"use client";

import * as React from "react";
import {
  Users,
  CalendarCheck,
  IndianRupee,
  Eye,
  TrendingUp,
  ArrowUpRight,
  Bed,
  CheckCircle2,
  AlertCircle,
  Bookmark,
} from "lucide-react";
import { useHostDashboard } from "@/context/host-dashboard-context";
import { formatINR } from "@/lib/utils";

interface DashboardKpisProps {
  onReviewPendingVisits?: () => void;
}

export function DashboardKpis({ onReviewPendingVisits }: DashboardKpisProps) {
  const { kpis, timeframe } = useHostDashboard();

  const timeframeLabel =
    timeframe === "7D" ? "vs last 7 days" : timeframe === "30D" ? "vs last month" : "vs last quarter";

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      {/* ── KPI 1: Active Occupancy Rate ── */}
      <div className="p-5 rounded-2xl bg-white border border-[#E5E7EB] shadow-2xs hover:shadow-card-hover transition-all duration-200 ease-spring flex flex-col justify-between space-y-3">
        <div className="flex items-start justify-between gap-2">
          <span className="text-xs font-extrabold text-[#6B7280] uppercase tracking-wider">
            Active Occupancy
          </span>
          <span className="inline-flex items-center gap-0.5 text-[11px] font-extrabold text-[#164E3B] bg-[#E7F0E8] border border-[#C8DEC9] px-2 py-0.5 rounded-full">
            <ArrowUpRight className="h-3 w-3" />
            <span>{kpis.occupancyDelta}</span>
          </span>
        </div>

        <div>
          <div className="flex items-baseline gap-2">
            <span className="text-3xl sm:text-4xl font-black text-[#202520] font-mono tracking-tight">
              {kpis.occupancyRate}%
            </span>
            <span className="text-xs text-[#6B7280] font-medium">
              ({kpis.occupiedBeds} / {kpis.totalBeds} beds)
            </span>
          </div>

          {/* Progress track */}
          <div className="w-full bg-[#FAF9F6] h-2 rounded-full overflow-hidden mt-3 border border-[#E5E7EB]">
            <div
              className="bg-[#164E3B] h-full rounded-full transition-all duration-500"
              style={{ width: `${Math.min(100, kpis.occupancyRate)}%` }}
            />
          </div>
        </div>

        <div className="pt-2 border-t border-[#E5E7EB] flex items-center justify-between text-[11px]">
          <span className="text-[#6B7280]">Available for Move-in:</span>
          <span className="font-extrabold text-[#164E3B] font-mono">
            {kpis.vacantBeds} {kpis.vacantBeds === 1 ? "bed" : "beds"} vacant
          </span>
        </div>
      </div>

      {/* ── KPI 2: Pending Visit Requests ── */}
      <div className="p-5 rounded-2xl bg-white border border-[#E5E7EB] shadow-2xs hover:shadow-card-hover transition-all duration-200 ease-spring flex flex-col justify-between space-y-3">
        <div className="flex items-start justify-between gap-2">
          <span className="text-xs font-extrabold text-[#6B7280] uppercase tracking-wider">
            Pending Tours
          </span>
          {kpis.pendingVisitsCount > 0 ? (
            <span className="inline-flex items-center gap-1 text-[11px] font-extrabold text-amber-800 bg-amber-50 border border-amber-200 px-2 py-0.5 rounded-full">
              <AlertCircle className="h-3 w-3" />
              <span>Action Needed</span>
            </span>
          ) : (
            <span className="inline-flex items-center gap-1 text-[11px] font-extrabold text-[#164E3B] bg-[#E7F0E8] border border-[#C8DEC9] px-2 py-0.5 rounded-full">
              <CheckCircle2 className="h-3 w-3" />
              <span>All Clear</span>
            </span>
          )}
        </div>

        <div>
          <div className="flex items-baseline gap-2">
            <span className="text-3xl sm:text-4xl font-black text-[#202520] font-mono tracking-tight">
              {kpis.pendingVisitsCount}
            </span>
            <span className="text-xs text-[#6B7280]">unconfirmed tours</span>
          </div>

          <p className="text-xs text-[#6B7280] mt-2 line-clamp-1">
            {kpis.pendingVisitsCount > 0
              ? "Tenants waiting for address & timing pass"
              : "No unreviewed tenant requests"}
          </p>
        </div>

        <div className="pt-2 border-t border-[#E5E7EB] flex items-center justify-between text-[11px]">
          <span className="text-[#6B7280]">Response SLA:</span>
          {onReviewPendingVisits ? (
            <button
              type="button"
              onClick={onReviewPendingVisits}
              className="font-extrabold text-[#164E3B] hover:underline cursor-pointer flex items-center gap-1"
            >
              <span>Review Now</span>
              <ArrowUpRight className="h-3 w-3" />
            </button>
          ) : (
            <span className="font-extrabold text-[#164E3B]">&lt; 30 mins</span>
          )}
        </div>
      </div>

      {/* ── KPI 3: Monthly Projected Revenue ── */}
      <div className="p-5 rounded-2xl bg-white border border-[#E5E7EB] shadow-2xs hover:shadow-card-hover transition-all duration-200 ease-spring flex flex-col justify-between space-y-3">
        <div className="flex items-start justify-between gap-2">
          <span className="text-xs font-extrabold text-[#6B7280] uppercase tracking-wider">
            Projected Monthly Rent
          </span>
          <span className="inline-flex items-center gap-0.5 text-[11px] font-extrabold text-[#164E3B] bg-[#E7F0E8] border border-[#C8DEC9] px-2 py-0.5 rounded-full">
            <ArrowUpRight className="h-3 w-3" />
            <span>{kpis.revenueDelta}</span>
          </span>
        </div>

        <div>
          <div className="flex items-baseline gap-2">
            <span className="text-2xl sm:text-3xl font-black text-[#164E3B] font-mono tracking-tight">
              {formatINR(kpis.projectedMonthlyRevenue)}
            </span>
          </div>
          <p className="text-[11px] text-[#6B7280] mt-2">
            Based on {kpis.occupiedBeds} occupied rooms • Zero brokerage deducted
          </p>
        </div>

        <div className="pt-2 border-t border-[#E5E7EB] flex items-center justify-between text-[11px]">
          <span className="text-[#6B7280]">{timeframeLabel}</span>
          <span className="font-mono font-extrabold text-[#202520]">100% Direct</span>
        </div>
      </div>

      {/* ── KPI 4: Listing Views & Shortlists ── */}
      <div className="p-5 rounded-2xl bg-white border border-[#E5E7EB] shadow-2xs hover:shadow-card-hover transition-all duration-200 ease-spring flex flex-col justify-between space-y-3">
        <div className="flex items-start justify-between gap-2">
          <span className="text-xs font-extrabold text-[#6B7280] uppercase tracking-wider">
            Views &amp; Shortlists
          </span>
          <span className="inline-flex items-center gap-1 text-[11px] font-bold text-[#6B7280]">
            <Eye className="h-3 w-3 text-[#164E3B]" />
            <span>{timeframe}</span>
          </span>
        </div>

        <div>
          <div className="flex items-baseline gap-3">
            <div className="flex items-baseline gap-1">
              <span className="text-2xl sm:text-3xl font-black text-[#202520] font-mono">
                {kpis.totalViews.toLocaleString("en-IN")}
              </span>
              <span className="text-[10px] text-[#6B7280]">views</span>
            </div>
            <div className="text-slate-300">•</div>
            <div className="flex items-baseline gap-1">
              <span className="text-2xl sm:text-3xl font-black text-[#F4A261] font-mono">
                {kpis.totalShortlists}
              </span>
              <span className="text-[10px] text-[#6B7280]">saves</span>
            </div>
          </div>

          <p className="text-[11px] text-[#6B7280] mt-2">
            High organic tenant intent from campus &amp; tech hub searches
          </p>
        </div>

        <div className="pt-2 border-t border-[#E5E7EB] flex items-center justify-between text-[11px]">
          <span className="text-[#6B7280]">Save-to-Tour Ratio:</span>
          <span className="font-mono font-extrabold text-[#164E3B]">
            {kpis.totalShortlists > 0
              ? `${Math.round((kpis.pendingVisitsCount / kpis.totalShortlists) * 100)}%`
              : "0%"}
          </span>
        </div>
      </div>
    </div>
  );
}
