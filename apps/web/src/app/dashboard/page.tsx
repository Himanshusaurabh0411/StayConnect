"use client";

import * as React from "react";
import Link from "next/link";
import {
  Building,
  CalendarCheck,
  TrendingUp,
  LayoutDashboard,
  PlusCircle,
  Home,
  SlidersHorizontal,
  ChevronDown,
  ArrowLeft,
  Sparkles,
  ShieldCheck,
  Bell,
} from "lucide-react";
import {
  HostDashboardProvider,
  useHostDashboard,
  OwnerProperty,
  DashboardTimeframe,
} from "@/context/host-dashboard-context";
import { Suspense } from "react";
import { AuthPortal } from "@/components/auth/auth-portal";
import { Loader2, Lock } from "lucide-react";
import { DashboardSidebar, DashboardTab } from "@/components/dashboard/dashboard-sidebar";
import { DashboardKpis } from "@/components/dashboard/dashboard-kpis";
import { OccupancyFunnelAnalytics } from "@/components/dashboard/occupancy-funnel-analytics";
import { VisitRequestsQueue } from "@/components/dashboard/visit-requests-queue";
import { ListingManagement } from "@/components/dashboard/listing-management";
import { EditListingDrawer } from "@/components/dashboard/edit-listing-drawer";
import { SubmeterBillingCalculator } from "@/components/dashboard/submeter-billing-calculator";
import { Button } from "@/components/ui/button";

function DashboardContent() {
  const {
    properties,
    selectedPropertyId,
    setSelectedPropertyId,
    timeframe,
    setTimeframe,
    kpis,
  } = useHostDashboard();

  const [activeTab, setActiveTab] = React.useState<DashboardTab>("overview");
  const [drawerOpen, setDrawerOpen] = React.useState(false);
  const [editingProperty, setEditingProperty] = React.useState<OwnerProperty | null>(null);

  const handleOpenAdd = () => {
    setEditingProperty(null);
    setDrawerOpen(true);
  };

  const handleOpenEdit = (property: OwnerProperty) => {
    setEditingProperty(property);
    setDrawerOpen(true);
  };

  return (
    <div className="min-h-screen bg-[#F7F6F1] flex flex-col md:flex-row">
      {/* ── 1. Sidebar Component ── */}
      <DashboardSidebar
        activeTab={activeTab}
        onTabChange={(tab) => setActiveTab(tab)}
        onOpenAddListing={handleOpenAdd}
      />

      {/* ── 2. Main Dashboard Viewport ── */}
      <main className="flex-1 min-w-0 pb-20">
        {/* Top Control Bar: Property Selector + Timeframe Pills + Global Actions */}
        <header className="sticky top-16 md:top-0 z-20 bg-white/95 backdrop-blur-md border-b border-[#E5E7EB] px-4 sm:px-8 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-2xs">
          {/* Left: Property Dropdown Filter */}
          <div className="flex items-center gap-2">
            <label htmlFor="dashboard-prop-select" className="text-xs font-extrabold text-[#6B7280] uppercase tracking-wider">
              Viewing:
            </label>
            <div className="relative">
              <select
                id="dashboard-prop-select"
                value={selectedPropertyId}
                onChange={(e) => setSelectedPropertyId(e.target.value)}
                className="bg-[#FAF9F6] border border-[#E5E7EB] rounded-xl px-3 py-1.5 text-xs font-extrabold text-[#202520] focus:ring-2 focus:ring-[#164E3B] cursor-pointer pr-8"
              >
                <option value="all">All Properties ({properties.length} Active)</option>
                {properties.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name} ({p.locality})
                  </option>
                ))}
              </select>
              <ChevronDown className="h-3.5 w-3.5 text-[#6B7280] absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            </div>
          </div>

          {/* Right: Timeframe Pill Toggles (`7D`, `30D`, `Quarter`) & Quick Add */}
          <div className="flex items-center gap-2 self-end sm:self-auto">
            <div className="inline-flex rounded-xl bg-[#FAF9F6] p-1 border border-[#E5E7EB]">
              {(["7D", "30D", "quarter"] as DashboardTimeframe[]).map((tf) => (
                <button
                  key={tf}
                  type="button"
                  onClick={() => setTimeframe(tf)}
                  className={`px-3 py-1 text-xs font-bold rounded-lg transition-colors cursor-pointer ${
                    timeframe === tf
                      ? "bg-[#164E3B] text-white shadow-2xs"
                      : "text-[#6B7280] hover:text-[#202520]"
                  }`}
                >
                  {tf === "quarter" ? "Quarter" : tf}
                </button>
              ))}
            </div>

            <Button
              type="button"
              size="sm"
              onClick={handleOpenAdd}
              className="bg-[#164E3B] hover:bg-[#103C2E] text-white font-bold text-xs h-8 px-3 rounded-xl shadow-xs hidden sm:inline-flex"
            >
              <PlusCircle className="h-3.5 w-3.5 mr-1 text-emerald-300" />
              <span>+ Add Stay</span>
            </Button>
          </div>
        </header>

        {/* Dynamic Tab Content with Decision-Driving Layout */}
        <div className="px-4 sm:px-8 py-6 space-y-6 max-w-7xl mx-auto">
          {activeTab === "overview" && (
            <>
              {/* 1. Top-Row Actionable 4 KPI Cards */}
              <section aria-label="Key Performance Indicators">
                <DashboardKpis onReviewPendingVisits={() => setActiveTab("visits")} />
              </section>

              {/* 2. Middle Section: Occupancy by Room Type + Lead Funnel Analytics */}
              <section aria-label="Occupancy and Conversion Funnel Analytics">
                <OccupancyFunnelAnalytics />
              </section>

              {/* 3. Actionable Visit Requests Queue snippet */}
              <section aria-label="Visit Requests Queue">
                <VisitRequestsQueue />
              </section>

              {/* 4. Host Utility & Sub-Meter Electricity ERP */}
              <section aria-label="Utility and Submeter Billing">
                <SubmeterBillingCalculator />
              </section>
            </>
          )}

          {activeTab === "listings" && (
            <section aria-label="My Property Listings">
              <ListingManagement
                onEditProperty={handleOpenEdit}
                onOpenAddListing={handleOpenAdd}
              />
            </section>
          )}

          {activeTab === "visits" && (
            <section aria-label="Tenant Visit Requests Queue">
              <VisitRequestsQueue />
            </section>
          )}

          {activeTab === "occupancy" && (
            <section aria-label="Detailed Occupancy Breakdown" className="space-y-6">
              <DashboardKpis onReviewPendingVisits={() => setActiveTab("visits")} />
              <OccupancyFunnelAnalytics />
              <SubmeterBillingCalculator />
            </section>
          )}
        </div>

        {/* ── Slide-Over Edit & "+ Add New Property" Drawer ── */}
        <EditListingDrawer
          isOpen={drawerOpen}
          onClose={() => setDrawerOpen(false)}
          editingProperty={editingProperty}
        />
      </main>
    </div>
  );
}

export default function HostDashboardPage() {
  const [checkingAuth, setCheckingAuth] = React.useState(true);
  const [hostUser, setHostUser] = React.useState<any>(null);

  const verifyHostSession = React.useCallback(async () => {
    setCheckingAuth(true);
    try {
      const res = await fetch("/api/auth/me", { cache: "no-store" });
      const data = await res.json();
      const user = data.authenticated && data.user ? data.user : null;
      setHostUser(user);
    } catch {
      setHostUser(null);
    } finally {
      setCheckingAuth(false);
    }
  }, []);

  React.useEffect(() => {
    verifyHostSession();
    const handler = () => verifyHostSession();
    window.addEventListener("stayconnect_auth_updated", handler);
    return () => window.removeEventListener("stayconnect_auth_updated", handler);
  }, [verifyHostSession]);

  if (checkingAuth) {
    return (
      <div className="min-h-[75vh] bg-[#FAF9F6] flex items-center justify-center">
        <div className="flex items-center gap-2 text-xs font-semibold text-[#6B7280]">
          <Loader2 className="h-4 w-4 animate-spin text-[#164E3B]" />
          <span>Verifying Host Dashboard session...</span>
        </div>
      </div>
    );
  }

  const isAuthorized =
    hostUser &&
    (hostUser.role === "owner" || hostUser.role === "staff" || hostUser.role === "admin");

  if (!isAuthorized) {
    return (
      <div className="min-h-[82vh] bg-[#FAF9F6] py-12 px-4">
        <div className="max-w-md mx-auto space-y-4">
          <div className="flex items-center justify-center gap-1.5 text-xs font-bold text-[#164E3B]">
            <Lock className="h-3.5 w-3.5" />
            <span>Owner Authentication Required for Host Dashboard</span>
          </div>
          <Suspense fallback={<div className="text-xs text-[#6B7280]">Loading authentication...</div>}>
            <AuthPortal
              defaultMode="register"
              defaultRole="owner"
              lockRole={true}
              defaultPhone={hostUser?.phone || ""}
              defaultName={hostUser?.profile?.displayName || ""}
              embeddedTitle={hostUser ? "Activate Host Dashboard Access" : "Host Sign In / Register"}
              embeddedSubtitle="Verify your mobile number via OTP to access property analytics, visits, and sub-meter billing"
              onAuthenticated={() => verifyHostSession()}
            />
          </Suspense>
        </div>
      </div>
    );
  }

  return (
    <HostDashboardProvider>
      <DashboardContent />
    </HostDashboardProvider>
  );
}
