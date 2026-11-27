"use client";

import * as React from "react";
import {
  Bed,
  Users,
  TrendingUp,
  AlertTriangle,
  CheckCircle2,
  Filter,
  ArrowRight,
  Eye,
  Heart,
  CalendarCheck,
  Check,
  Sparkles,
} from "lucide-react";
import { useHostDashboard } from "@/context/host-dashboard-context";
import { formatINR } from "@/lib/utils";

export function OccupancyFunnelAnalytics() {
  const { filteredProperties, kpis, timeframe } = useHostDashboard();

  // Aggregate room breakdown across filtered properties
  const aggregatedRooms = React.useMemo(() => {
    let singleTotal = 0;
    let singleOcc = 0;
    let singleRent = 0;

    let doubleTotal = 0;
    let doubleOcc = 0;
    let doubleRent = 0;

    let tripleTotal = 0;
    let tripleOcc = 0;
    let tripleRent = 0;

    filteredProperties.forEach((p) => {
      const b = p.roomTypesBreakdown;
      singleTotal += b.single.total;
      singleOcc += b.single.occupied;
      singleRent = Math.max(singleRent, b.single.rent);

      doubleTotal += b.double.total;
      doubleOcc += b.double.occupied;
      doubleRent = Math.max(doubleRent, b.double.rent);

      tripleTotal += b.triple.total;
      tripleOcc += b.triple.occupied;
      tripleRent = Math.max(tripleRent, b.triple.rent);
    });

    return [
      {
        type: "Single Occupancy",
        total: singleTotal,
        occupied: singleOcc,
        vacant: Math.max(0, singleTotal - singleOcc),
        rent: singleRent || 12000,
        rate: singleTotal > 0 ? Math.round((singleOcc / singleTotal) * 100) : 0,
        badge: "Highest Margin",
      },
      {
        type: "Double Sharing",
        total: doubleTotal,
        occupied: doubleOcc,
        vacant: Math.max(0, doubleTotal - doubleOcc),
        rent: doubleRent || 8500,
        rate: doubleTotal > 0 ? Math.round((doubleOcc / doubleTotal) * 100) : 0,
        badge: "Most Popular",
      },
      {
        type: "Triple Sharing",
        total: tripleTotal,
        occupied: tripleOcc,
        vacant: Math.max(0, tripleTotal - tripleOcc),
        rent: tripleRent || 6500,
        rate: tripleTotal > 0 ? Math.round((tripleOcc / tripleTotal) * 100) : 0,
        badge: "Fastest Filling",
      },
    ].filter((r) => r.total > 0);
  }, [filteredProperties]);

  // Conversion Funnel Data
  const funnelSteps = React.useMemo(() => {
    const views = kpis.totalViews;
    const shortlists = kpis.totalShortlists;
    const visits = Math.round(shortlists * 0.42) + kpis.pendingVisitsCount;
    const tokenPaid = Math.round(visits * 0.58);

    const step1To2 = views > 0 ? ((shortlists / views) * 100).toFixed(1) : "0";
    const step2To3 = shortlists > 0 ? ((visits / shortlists) * 100).toFixed(1) : "0";
    const step3To4 = visits > 0 ? ((tokenPaid / visits) * 100).toFixed(1) : "0";

    return [
      {
        id: "views",
        label: "Listing Views",
        value: views,
        icon: Eye,
        convRate: "100%",
        dropoff: null,
        description: "Organic search impressions on StayConnect",
      },
      {
        id: "shortlist",
        label: "Shortlisted",
        value: shortlists,
        icon: Heart,
        convRate: `${step1To2}%`,
        dropoff: `${(100 - parseFloat(step1To2)).toFixed(0)}% drop`,
        description: "Tenants saved stay to compare price & specs",
      },
      {
        id: "tour",
        label: "Visits Scheduled",
        value: visits,
        icon: CalendarCheck,
        convRate: `${step2To3}%`,
        dropoff: `${(100 - parseFloat(step2To3)).toFixed(0)}% drop`,
        description: "In-person & live video tours requested",
      },
      {
        id: "token",
        label: "Move-In Token Paid",
        value: tokenPaid,
        icon: CheckCircle2,
        convRate: `${step3To4}%`,
        dropoff: `${(100 - parseFloat(step3To4)).toFixed(0)}% drop`,
        description: "Direct owner agreement signed & deposit received",
      },
    ];
  }, [kpis]);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      {/* ── Left Column: Occupancy by Room Type (7 Cols) ── */}
      <div className="lg:col-span-7 p-5 sm:p-6 rounded-3xl bg-white border border-[#E5E7EB] shadow-2xs space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-[#E5E7EB] pb-3">
          <div>
            <h3 className="text-sm sm:text-base font-black text-[#202520]">
              Occupancy by Room Tier
            </h3>
            <p className="text-xs text-[#6B7280]">
              Identifies which room categories have immediate vacant capacity
            </p>
          </div>

          <div className="inline-flex items-center gap-2 text-xs font-bold text-[#164E3B] bg-[#E7F0E8] border border-[#C8DEC9] px-2.5 py-1 rounded-xl">
            <Bed className="h-3.5 w-3.5" />
            <span>{kpis.vacantBeds} Total Vacancies</span>
          </div>
        </div>

        {/* Room Type Breakdown Horizontal Bars */}
        <div className="space-y-4">
          {aggregatedRooms.map((room) => {
            const hasVacancies = room.vacant > 0;
            return (
              <div
                key={room.type}
                className="p-4 rounded-2xl bg-[#FAF9F6] border border-[#E5E7EB] space-y-2.5"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="text-xs sm:text-sm font-extrabold text-[#202520]">
                      {room.type}
                    </span>
                    <span className="text-[10px] font-bold text-[#164E3B] bg-white border border-[#C8DEC9] px-2 py-0.5 rounded-full">
                      {room.badge}
                    </span>
                  </div>

                  <div className="text-right">
                    <span className="text-xs font-mono font-black text-[#164E3B]">
                      {formatINR(room.rent)}
                    </span>
                    <span className="text-[10px] text-[#6B7280]"> /bed</span>
                  </div>
                </div>

                {/* Visual Bar representation */}
                <div className="space-y-1">
                  <div className="flex items-center justify-between text-[11px] font-semibold text-[#6B7280]">
                    <span>
                      {room.occupied} / {room.total} beds occupied
                    </span>
                    <span className="font-mono font-bold text-[#202520]">{room.rate}% Filled</span>
                  </div>

                  <div className="w-full bg-slate-200 h-2.5 rounded-full overflow-hidden flex">
                    <div
                      className="bg-[#164E3B] h-full transition-all duration-500 rounded-l-full"
                      style={{ width: `${room.rate}%` }}
                    />
                    <div
                      className="bg-amber-300 h-full transition-all duration-500"
                      style={{ width: `${100 - room.rate}%` }}
                    />
                  </div>
                </div>

                {/* Vacancy Callout */}
                <div className="flex items-center justify-between text-[11px] pt-1">
                  {hasVacancies ? (
                    <span className="text-amber-800 font-bold flex items-center gap-1">
                      <AlertTriangle className="h-3 w-3" />
                      <span>{room.vacant} vacancies available for marketing</span>
                    </span>
                  ) : (
                    <span className="text-[#164E3B] font-bold flex items-center gap-1">
                      <CheckCircle2 className="h-3 w-3" />
                      <span>100% Fully Occupied (Zero vacancy)</span>
                    </span>
                  )}

                  <span className="text-[#6B7280] font-mono">
                    Projected: {formatINR(room.occupied * room.rent)}/mo
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* ── Right Column: Lead-to-Move-In Conversion Funnel (5 Cols) ── */}
      <div className="lg:col-span-5 p-5 sm:p-6 rounded-3xl bg-white border border-[#E5E7EB] shadow-2xs space-y-5 flex flex-col justify-between">
        <div className="border-b border-[#E5E7EB] pb-3">
          <h3 className="text-sm sm:text-base font-black text-[#202520]">
            Lead-to-Move-In Funnel
          </h3>
          <p className="text-xs text-[#6B7280]">
            Track student tenant progression and eliminate drop-offs
          </p>
        </div>

        {/* Funnel Steps */}
        <div className="space-y-3">
          {funnelSteps.map((step, idx) => {
            const Icon = step.icon;
            return (
              <div
                key={step.id}
                className="p-3.5 rounded-2xl bg-[#FAF9F6] border border-[#E5E7EB] space-y-1.5"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="h-7 w-7 rounded-lg bg-white border border-[#E5E7EB] flex items-center justify-center text-[#164E3B] shadow-2xs">
                      <Icon className="h-3.5 w-3.5" />
                    </div>
                    <span className="text-xs font-extrabold text-[#202520]">
                      {step.label}
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    <span className="text-sm font-black text-[#202520] font-mono">
                      {step.value.toLocaleString("en-IN")}
                    </span>
                    {step.dropoff && (
                      <span className="text-[10px] font-bold text-amber-700 bg-amber-50 border border-amber-200 px-1.5 py-0.5 rounded">
                        {step.dropoff}
                      </span>
                    )}
                  </div>
                </div>

                <p className="text-[10px] text-[#6B7280] leading-snug">
                  {step.description}
                </p>
              </div>
            );
          })}
        </div>

        {/* Funnel Takeaway */}
        <div className="p-3.5 rounded-2xl bg-[#E7F0E8] border border-[#C8DEC9] text-xs text-[#164E3B] space-y-1">
          <div className="font-extrabold flex items-center gap-1.5">
            <Sparkles className="h-3.5 w-3.5" />
            <span>Host Performance Insight</span>
          </div>
          <p className="text-[11px] leading-relaxed text-[#164E3B]/90">
            Confirming visit requests within 15 minutes increases token deposit conversion from 42% to 76%.
          </p>
        </div>
      </div>
    </div>
  );
}
