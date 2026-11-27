"use client";

import * as React from "react";
import Link from "next/link";
import {
  LayoutDashboard,
  Building,
  CalendarCheck,
  TrendingUp,
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  ShieldCheck,
  PlusCircle,
  Home,
  SlidersHorizontal,
} from "lucide-react";
import { useHostDashboard } from "@/context/host-dashboard-context";
import { cn } from "@/lib/utils";

export type DashboardTab = "overview" | "listings" | "visits" | "occupancy";

interface DashboardSidebarProps {
  activeTab: DashboardTab;
  onTabChange: (tab: DashboardTab) => void;
  onOpenAddListing: () => void;
}

export function DashboardSidebar({
  activeTab,
  onTabChange,
  onOpenAddListing,
}: DashboardSidebarProps) {
  const { kpis } = useHostDashboard();
  const [isCollapsed, setIsCollapsed] = React.useState(false);

  const navItems = [
    {
      id: "overview" as const,
      label: "Overview",
      icon: LayoutDashboard,
      badge: null,
    },
    {
      id: "listings" as const,
      label: "My Listings",
      icon: Building,
      badge: null,
    },
    {
      id: "visits" as const,
      label: "Visit Requests",
      icon: CalendarCheck,
      badge: kpis.pendingVisitsCount > 0 ? kpis.pendingVisitsCount : null,
    },
    {
      id: "occupancy" as const,
      label: "Occupancy & Revenue",
      icon: TrendingUp,
      badge: null,
    },
  ];

  return (
    <>
      {/* ── Desktop Left Sidebar (Collapsible) ── */}
      <aside
        className={cn(
          "hidden md:flex flex-col bg-white border-r border-[#E5E7EB] transition-all duration-300 ease-spring sticky top-16 h-[calc(100vh-4rem)] z-30 shrink-0 select-none",
          isCollapsed ? "w-20" : "w-64"
        )}
      >
        {/* Header & Back to Marketplace Switcher */}
        <div className="p-4 border-b border-[#E5E7EB] flex items-center justify-between gap-2">
          {!isCollapsed && (
            <div className="min-w-0">
              <span className="text-[10px] font-extrabold uppercase tracking-wider text-[#164E3B] bg-[#E7F0E8] border border-[#C8DEC9] px-2 py-0.5 rounded-full">
                Host Portal
              </span>
              <h2 className="text-sm font-black text-[#202520] truncate mt-1">
                Owner Dashboard
              </h2>
            </div>
          )}

          <button
            type="button"
            onClick={() => setIsCollapsed(!isCollapsed)}
            className="p-1.5 rounded-xl border border-[#E5E7EB] text-[#6B7280] hover:text-[#202520] hover:bg-[#FAF9F6] transition-colors cursor-pointer min-h-[36px] min-w-[36px] flex items-center justify-center ml-auto"
            title={isCollapsed ? "Expand sidebar" : "Collapse sidebar"}
            aria-label={isCollapsed ? "Expand sidebar" : "Collapse sidebar"}
          >
            {isCollapsed ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
          </button>
        </div>

        {/* Quick Add Listing Button */}
        <div className="p-3">
          <button
            type="button"
            onClick={onOpenAddListing}
            className={cn(
              "w-full flex items-center justify-center gap-2 rounded-xl bg-[#164E3B] hover:bg-[#103C2E] text-white text-xs font-bold transition-all shadow-xs cursor-pointer min-h-[42px]",
              isCollapsed ? "p-2" : "px-3 py-2.5"
            )}
            title="Publish New Listing"
          >
            <PlusCircle className="h-4 w-4 text-emerald-300 shrink-0" />
            {!isCollapsed && <span>+ Add New Stay</span>}
          </button>
        </div>

        {/* Nav Items List */}
        <nav className="flex-1 p-3 space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onTabChange(item.id)}
                className={cn(
                  "w-full flex items-center gap-3 rounded-xl text-xs font-bold transition-all cursor-pointer min-h-[44px]",
                  isCollapsed ? "justify-center p-2.5" : "px-3.5 py-2.5",
                  isActive
                    ? "bg-[#E7F0E8] text-[#164E3B] shadow-2xs font-black border border-[#C8DEC9]"
                    : "text-[#6B7280] hover:text-[#202520] hover:bg-[#FAF9F6]"
                )}
                title={item.label}
              >
                <Icon className={cn("h-4 w-4 shrink-0", isActive ? "text-[#164E3B]" : "text-[#6B7280]")} />
                {!isCollapsed && <span className="truncate flex-1 text-left">{item.label}</span>}
                {!isCollapsed && item.badge && (
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-mono font-extrabold bg-[#164E3B] text-white">
                    {item.badge}
                  </span>
                )}
                {isCollapsed && item.badge && (
                  <span className="absolute top-2 right-2 h-2 w-2 rounded-full bg-[#164E3B]" />
                )}
              </button>
            );
          })}
        </nav>

        {/* Footer: Marketplace Switcher & Verification Pill */}
        <div className="p-3 border-t border-[#E5E7EB] space-y-2">
          <Link
            href="/properties"
            className={cn(
              "flex items-center gap-2 rounded-xl text-xs font-semibold text-[#6B7280] hover:text-[#164E3B] hover:bg-[#FAF9F6] transition-colors min-h-[40px]",
              isCollapsed ? "justify-center p-2" : "px-3 py-2"
            )}
            title="Back to Tenant Marketplace"
          >
            <ArrowLeft className="h-4 w-4 shrink-0" />
            {!isCollapsed && <span>Marketplace View</span>}
          </Link>

          {!isCollapsed && (
            <div className="p-2.5 rounded-xl bg-[#FAF9F6] border border-[#E5E7EB] flex items-center gap-2">
              <div className="h-7 w-7 rounded-lg bg-[#E7F0E8] flex items-center justify-center text-[#164E3B] shrink-0">
                <ShieldCheck className="h-4 w-4" />
              </div>
              <div className="min-w-0">
                <div className="text-[11px] font-extrabold text-[#202520] truncate">
                  Verified Landlord
                </div>
                <div className="text-[9px] text-[#6B7280]">KYC Certified 100%</div>
              </div>
            </div>
          )}
        </div>
      </aside>

      {/* ── Mobile Tab Bar (< 768px Viewports, e.g. 375px) ── */}
      <div className="md:hidden sticky top-16 z-30 bg-white/95 backdrop-blur-md border-b border-[#E5E7EB] px-3 py-2 flex items-center justify-between gap-1 overflow-x-auto scrollbar-hide">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onTabChange(item.id)}
              className={cn(
                "flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold whitespace-nowrap shrink-0 transition-colors min-h-[44px]",
                isActive
                  ? "bg-[#164E3B] text-white shadow-2xs"
                  : "bg-[#FAF9F6] text-[#6B7280] hover:text-[#202520]"
              )}
            >
              <Icon className="h-3.5 w-3.5" />
              <span>{item.label}</span>
              {item.badge && (
                <span
                  className={cn(
                    "px-1.5 py-0.2 rounded-full text-[9px] font-mono",
                    isActive ? "bg-white text-[#164E3B]" : "bg-[#164E3B] text-white"
                  )}
                >
                  {item.badge}
                </span>
              )}
            </button>
          );
        })}

        <button
          type="button"
          onClick={onOpenAddListing}
          className="p-2 rounded-xl bg-[#E7F0E8] text-[#164E3B] font-bold text-xs shrink-0 flex items-center gap-1 border border-[#C8DEC9] min-h-[44px]"
        >
          <PlusCircle className="h-4 w-4" />
          <span className="hidden sm:inline">Add</span>
        </button>
      </div>
    </>
  );
}
