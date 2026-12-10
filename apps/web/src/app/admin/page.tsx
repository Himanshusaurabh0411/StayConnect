"use client";

import * as React from "react";
import { Suspense } from "react";
import Link from "next/link";
import {
  ShieldCheck,
  Building2,
  AlertTriangle,
  Star,
  Check,
  X,
  FileCheck,
  Users,
  Clock,
  Search,
  RefreshCw,
  LogOut,
  Lock,
  Loader2,
  PauseCircle,
  PlayCircle,
  Archive,
  Trash2,
  ExternalLink,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { AuthPortal } from "@/components/auth/auth-portal";
import { triggerToast } from "@/components/ui/toast-provider";
import { formatINR } from "@/lib/utils";

interface AuthUser {
  id: string;
  phone: string;
  email?: string | null;
  role: string;
  profile?: {
    displayName?: string | null;
  } | null;
}

interface AdminMetrics {
  totalProperties: number;
  verifiedProperties: number;
  totalUsers: number;
  totalBookings: number;
  pendingKyc: number;
  pendingReports: number;
  estimatedBrokerageSavedINR: number;
}

interface AdminProperty {
  id: string;
  name: string;
  slug: string;
  type: string;
  locality: string;
  city: string;
  state: string;
  monthlyRentMin: number;
  totalBeds: number;
  availableBeds: number;
  isVerified: boolean;
  verificationLevel: number;
  isActive: boolean;
  isPaused: boolean;
  owner?: {
    id: string;
    phone: string;
    email?: string | null;
    profile?: { displayName?: string | null } | null;
  };
  _count?: {
    bookings: number;
    visits: number;
    reviews: number;
    reports: number;
  };
}

interface AdminVerification {
  id: string;
  type: string;
  status: string;
  maskedDocRef?: string | null;
  documentRef?: string | null;
  auditToken?: string | null;
  reviewerNotes?: string | null;
  createdAt: string;
  user?: {
    id: string;
    phone: string;
    role: string;
    profile?: { displayName?: string | null } | null;
  } | null;
  property?: {
    id: string;
    name: string;
    city: string;
    locality: string;
    verificationLevel: number;
  } | null;
}

interface AdminReport {
  id: string;
  targetType: string;
  category: string;
  description: string;
  status: string;
  resolutionNotes?: string | null;
  createdAt: string;
  property?: {
    id: string;
    name: string;
    city: string;
    isPaused: boolean;
  } | null;
  reporter?: {
    phone: string;
    profile?: { displayName?: string | null } | null;
  } | null;
  reportedUser?: {
    phone: string;
    profile?: { displayName?: string | null } | null;
  } | null;
}

interface AdminUserRow {
  id: string;
  phone: string;
  email?: string | null;
  role: "student" | "owner" | "staff" | "admin";
  isPhoneVerified: boolean;
  isActive: boolean;
  lastLoginAt?: string | null;
  createdAt: string;
  profile?: {
    displayName?: string | null;
    city?: string | null;
    occupation?: string | null;
  } | null;
  _count?: {
    properties: number;
    bookings: number;
  };
}

interface AdminReview {
  id: string;
  reviewerName: string;
  stayDurationMonths: number;
  overallRating: number;
  comment: string;
  isVerifiedResident: boolean;
  createdAt: string;
  property?: {
    id: string;
    name: string;
    city: string;
    locality: string;
    slug: string;
  } | null;
}

interface AdminAuditLog {
  id: string;
  action: string;
  entityType: string;
  entityId: string;
  metadataJson: string;
  createdAt: string;
  actor?: {
    id: string;
    phone: string;
    role: string;
  } | null;
}

type AdminTab = "properties" | "verifications" | "reports" | "users" | "audit";

function formatShortDate(iso?: string | null) {
  if (!iso) return "—";
  try {
    return new Date(iso).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  } catch {
    return "—";
  }
}

function AdminDashboardContent() {
  const [authUser, setAuthUser] = React.useState<AuthUser | null>(null);
  const [checkingAuth, setCheckingAuth] = React.useState(true);
  const [loadingData, setLoadingData] = React.useState(false);

  const [activeTab, setActiveTab] = React.useState<AdminTab>("properties");

  const [metrics, setMetrics] = React.useState<AdminMetrics | null>(null);
  const [properties, setProperties] = React.useState<AdminProperty[]>([]);
  const [verifications, setVerifications] = React.useState<AdminVerification[]>([]);
  const [reports, setReports] = React.useState<AdminReport[]>([]);
  const [users, setUsers] = React.useState<AdminUserRow[]>([]);
  const [reviews, setReviews] = React.useState<AdminReview[]>([]);
  const [auditLogs, setAuditLogs] = React.useState<AdminAuditLog[]>([]);

  const [propertyQuery, setPropertyQuery] = React.useState("");
  const [propertyFilter, setPropertyFilter] = React.useState<"all" | "verified" | "unverified" | "paused" | "archived">("all");
  const [propPage, setPropPage] = React.useState(1);
  const [propTotal, setPropTotal] = React.useState(0);
  const [propTotalPages, setPropTotalPages] = React.useState(1);
  const [userQuery, setUserQuery] = React.useState("");
  const [userRoleFilter, setUserRoleFilter] = React.useState<"all" | "student" | "owner" | "staff" | "admin">("all");
  const [userPage, setUserPage] = React.useState(1);
  const [userTotal, setUserTotal] = React.useState(0);
  const [userTotalPages, setUserTotalPages] = React.useState(1);
  const [kycFilter, setKycFilter] = React.useState<"pending" | "all">("pending");
  const [reportFilter, setReportFilter] = React.useState<"pending" | "all">("pending");
  const [busyId, setBusyId] = React.useState<string | null>(null);

  const loadSession = React.useCallback(async () => {
    setCheckingAuth(true);
    try {
      const res = await fetch("/api/auth/me", { cache: "no-store" });
      if (!res.ok) {
        setAuthUser(null);
        return;
      }
      const data = await res.json();
      setAuthUser(data.authenticated && data.user ? data.user : null);
    } catch {
      setAuthUser(null);
    } finally {
      setCheckingAuth(false);
    }
  }, []);

  const loadAdminWorkspace = React.useCallback(async () => {
    setLoadingData(true);
    try {
      const propParams = new URLSearchParams({
        page: String(propPage),
        limit: "25",
        filter: propertyFilter,
        ...(propertyQuery.trim() ? { q: propertyQuery.trim() } : {}),
      });
      const userParams = new URLSearchParams({
        page: String(userPage),
        limit: "25",
        role: userRoleFilter,
        ...(userQuery.trim() ? { q: userQuery.trim() } : {}),
      });

      const [analyticsRes, propsRes, verRes, repRes, usersRes, revRes] = await Promise.all([
        fetch("/api/admin/analytics", { cache: "no-store" }),
        fetch(`/api/admin/properties?${propParams.toString()}`, { cache: "no-store" }),
        fetch("/api/admin/verifications?status=all", { cache: "no-store" }),
        fetch("/api/admin/reports?status=all", { cache: "no-store" }),
        fetch(`/api/admin/users?${userParams.toString()}`, { cache: "no-store" }),
        fetch("/api/admin/reviews", { cache: "no-store" }),
      ]);

      if (analyticsRes.ok) {
        const aData = await analyticsRes.json();
        setMetrics(aData.metrics || null);
        setAuditLogs(Array.isArray(aData.recentAuditLogs) ? aData.recentAuditLogs : []);
      }
      if (propsRes.ok) {
        const pData = await propsRes.json();
        setProperties(Array.isArray(pData.properties) ? pData.properties : []);
        setPropTotal(typeof pData.total === "number" ? pData.total : 0);
        setPropTotalPages(typeof pData.totalPages === "number" ? pData.totalPages : 1);
      }
      if (verRes.ok) {
        const vData = await verRes.json();
        setVerifications(Array.isArray(vData.verifications) ? vData.verifications : []);
      }
      if (repRes.ok) {
        const rData = await repRes.json();
        setReports(Array.isArray(rData.reports) ? rData.reports : []);
      }
      if (usersRes.ok) {
        const uData = await usersRes.json();
        setUsers(Array.isArray(uData.users) ? uData.users : []);
        setUserTotal(typeof uData.total === "number" ? uData.total : 0);
        setUserTotalPages(typeof uData.totalPages === "number" ? uData.totalPages : 1);
      }
      if (revRes.ok) {
        const rvData = await revRes.json();
        setReviews(Array.isArray(rvData.reviews) ? rvData.reviews : []);
      }
    } catch {
      triggerToast("Could not load admin workspace data", "error");
    } finally {
      setLoadingData(false);
    }
  }, [propPage, propertyFilter, propertyQuery, userPage, userRoleFilter, userQuery]);

  React.useEffect(() => {
    loadSession();
    const onAuthUpdate = () => loadSession();
    window.addEventListener("stayconnect_auth_updated", onAuthUpdate);
    return () => window.removeEventListener("stayconnect_auth_updated", onAuthUpdate);
  }, [loadSession]);

  React.useEffect(() => {
    if (authUser?.role === "admin") {
      loadAdminWorkspace();
    }
  }, [authUser, loadAdminWorkspace]);

  const handleSignOut = async () => {
    try {
      await fetch("/api/auth/logout", { method: "POST" });
      setAuthUser(null);
      window.dispatchEvent(new Event("stayconnect_auth_updated"));
      triggerToast("Signed out", "info");
    } catch {}
  };

  const handlePropertyUpdate = async (
    id: string,
    patch: { isVerified?: boolean; verificationLevel?: number; isPaused?: boolean; isActive?: boolean },
    label: string
  ) => {
    setBusyId(id);
    try {
      const res = await fetch("/api/admin/properties", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, ...patch }),
      });
      const data = await res.json();
      if (!res.ok) {
        triggerToast(data.error || "Property update failed", "error");
        return;
      }
      triggerToast(label, "success");
      await loadAdminWorkspace();
    } catch {
      triggerToast("Network error while updating property", "error");
    } finally {
      setBusyId(null);
    }
  };

  const handleKycDecision = async (id: string, decision: "verified" | "rejected") => {
    setBusyId(id);
    try {
      const res = await fetch("/api/admin/verifications", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id,
          decision,
          verificationLevel: decision === "verified" ? 3 : undefined,
          reviewerNotes:
            decision === "verified" ? "Approved in Admin Portal" : "Rejected in Admin Portal",
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        triggerToast(data.error || "Failed to update verification", "error");
        return;
      }
      triggerToast(`KYC marked ${decision}`, "success");
      await loadAdminWorkspace();
    } catch {
      triggerToast("Network error during KYC update", "error");
    } finally {
      setBusyId(null);
    }
  };

  const handleReportResolve = async (
    id: string,
    status: "resolved" | "dismissed",
    pauseProperty = false
  ) => {
    setBusyId(id);
    try {
      const res = await fetch("/api/admin/reports", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id,
          status,
          pauseProperty,
          resolutionNotes: pauseProperty
            ? "Resolved and listing paused by Admin"
            : `Marked ${status} by Admin`,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        triggerToast(data.error || "Failed to update report", "error");
        return;
      }
      triggerToast(pauseProperty ? "Report resolved & property paused" : `Report ${status}`, "success");
      await loadAdminWorkspace();
    } catch {
      triggerToast("Network error resolving report", "error");
    } finally {
      setBusyId(null);
    }
  };

  const handleUserUpdate = async (
    id: string,
    patch: { role?: "student" | "owner" | "staff" | "admin"; isActive?: boolean },
    msg: string
  ) => {
    setBusyId(id);
    try {
      const res = await fetch("/api/admin/users", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, ...patch }),
      });
      const data = await res.json();
      if (!res.ok) {
        triggerToast(data.error || "Failed to update user", "error");
        return;
      }
      triggerToast(msg, "success");
      await loadAdminWorkspace();
    } catch {
      triggerToast("Network error updating user", "error");
    } finally {
      setBusyId(null);
    }
  };

  const handleToggleReviewVerified = async (id: string, nextVal: boolean) => {
    setBusyId(id);
    try {
      const res = await fetch("/api/admin/reviews", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, isVerifiedResident: nextVal }),
      });
      if (!res.ok) {
        triggerToast("Failed to update review", "error");
        return;
      }
      triggerToast(nextVal ? "Marked verified stay review" : "Unmarked verified badge", "success");
      await loadAdminWorkspace();
    } catch {
      triggerToast("Network error updating review", "error");
    } finally {
      setBusyId(null);
    }
  };

  const handleDeleteReview = async (id: string) => {
    setBusyId(id);
    try {
      const res = await fetch(`/api/admin/reviews?id=${encodeURIComponent(id)}`, {
        method: "DELETE",
      });
      if (!res.ok) {
        triggerToast("Failed to delete review", "error");
        return;
      }
      triggerToast("Review removed", "success");
      await loadAdminWorkspace();
    } catch {
      triggerToast("Network error deleting review", "error");
    } finally {
      setBusyId(null);
    }
  };

  if (checkingAuth) {
    return (
      <div className="bg-[#F7F6F1] min-h-screen py-16 flex flex-col items-center justify-center gap-3 text-sm text-[#6B7280]">
        <Loader2 className="h-6 w-6 animate-spin text-[#164E3B]" />
        <span>Checking administrator session...</span>
      </div>
    );
  }

  if (!authUser) {
    return (
      <div className="bg-[#F7F6F1] min-h-screen py-12 px-4">
        <div className="max-w-md mx-auto space-y-4">
          <AuthPortal
            embeddedTitle="Admin Portal"
            embeddedSubtitle="Sign in with an administrator account to access moderation tools"
            defaultRole="owner"
            onAuthenticated={(user) => {
              setAuthUser(user);
              if (user?.role !== "admin") {
                triggerToast("Signed in account does not have admin privileges", "error");
              }
            }}
          />
          <div className="rounded-xl border border-[#C8DEC9] bg-[#E7F0E8]/70 px-4 py-3 text-xs text-[#113829] text-center">
            Sandbox Admin mobile: <span className="font-semibold">+91 99999 00000</span> (use OTP login)
          </div>
        </div>
      </div>
    );
  }

  if (authUser.role !== "admin") {
    return (
      <div className="bg-[#F7F6F1] min-h-screen py-16 px-4">
        <Card className="max-w-md mx-auto p-6 rounded-2xl border border-[#E5E7EB] bg-white space-y-4 text-center">
          <div className="mx-auto h-11 w-11 rounded-full bg-amber-50 border border-amber-200 flex items-center justify-center text-amber-700">
            <Lock className="h-5 w-5" />
          </div>
          <div className="space-y-1">
            <h1 className="text-lg font-bold text-[#202520]">Administrator Access Required</h1>
            <p className="text-xs text-[#6B7280]">
              Signed in as <span className="font-semibold text-[#202520]">{authUser.phone}</span> ({authUser.role}). Only <span className="font-semibold">admin</span> accounts can access platform moderation.
            </p>
          </div>
          <div className="flex flex-col sm:flex-row gap-2 pt-2">
            <Button
              type="button"
              onClick={handleSignOut}
              className="flex-1 bg-[#164E3B] hover:bg-[#103C2E] text-white text-xs font-semibold rounded-xl"
            >
              Sign Out &amp; Switch Account
            </Button>
            <Button
              variant="outline"
              asChild
              className="flex-1 border-[#E5E7EB] text-xs font-semibold rounded-xl"
            >
              <Link href="/properties">Back to Stays</Link>
            </Button>
          </div>
        </Card>
      </div>
    );
  }

  const filteredProperties = properties.filter((p) => {
    if (propertyFilter === "verified" && !p.isVerified) return false;
    if (propertyFilter === "unverified" && p.isVerified) return false;
    if (propertyFilter === "paused" && !p.isPaused) return false;
    if (propertyFilter === "archived" && p.isActive) return false;
    if (propertyQuery.trim()) {
      const q = propertyQuery.trim().toLowerCase();
      const hay = `${p.name} ${p.locality} ${p.city} ${p.state} ${p.owner?.phone || ""} ${p.owner?.profile?.displayName || ""}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });

  const filteredUsers = users.filter((u) => {
    if (userRoleFilter !== "all" && u.role !== userRoleFilter) return false;
    if (userQuery.trim()) {
      const q = userQuery.trim().toLowerCase();
      const hay = `${u.phone} ${u.email || ""} ${u.role} ${u.profile?.displayName || ""} ${u.profile?.city || ""}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });

  const filteredVerifications = verifications.filter((v) =>
    kycFilter === "pending" ? v.status === "pending" : true
  );

  const filteredReports = reports.filter((r) =>
    reportFilter === "pending" ? r.status === "pending" : true
  );

  const pendingKycCount = verifications.filter((v) => v.status === "pending").length;
  const pendingReportsCount = reports.filter((r) => r.status === "pending").length;

  return (
    <div className="bg-[#F7F6F1] min-h-screen py-8">
      <div className="container-app space-y-6">
        {/* Top Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-5 sm:p-6 rounded-2xl border border-[#E5E7EB]">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <Badge className="bg-[#E7F0E8] text-[#164E3B] border border-[#C8DEC9] text-[11px] font-semibold">
                <ShieldCheck className="h-3 w-3 mr-1" />
                Admin Portal
              </Badge>
              <span className="text-xs text-[#6B7280]">
                {authUser.profile?.displayName || authUser.phone}
              </span>
            </div>
            <h1 className="text-2xl font-bold tracking-tight text-[#202520]">
              Platform Operations &amp; Moderation
            </h1>
          </div>

          <div className="flex items-center gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={loadAdminWorkspace}
              disabled={loadingData}
              className="border-[#E5E7EB] text-xs font-semibold rounded-xl h-9"
            >
              <RefreshCw className={`h-3.5 w-3.5 mr-1.5 ${loadingData ? "animate-spin" : ""}`} />
              Refresh
            </Button>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={handleSignOut}
              className="border-red-200 text-red-700 hover:bg-red-50 text-xs font-semibold rounded-xl h-9"
            >
              <LogOut className="h-3.5 w-3.5 mr-1.5" />
              Sign Out
            </Button>
          </div>
        </div>

        {/* Live Metrics */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <Card className="p-4 rounded-2xl border border-[#E5E7EB] bg-white">
            <span className="text-xs text-[#6B7280] block">Active Properties</span>
            <div className="text-2xl font-bold text-[#202520] mt-1">
              {metrics?.totalProperties ?? properties.length}
            </div>
            <span className="text-[11px] text-[#164E3B] font-medium">
              {metrics?.verifiedProperties ?? properties.filter((p) => p.isVerified).length} verified stays
            </span>
          </Card>

          <Card className="p-4 rounded-2xl border border-[#E5E7EB] bg-white">
            <span className="text-xs text-[#6B7280] block">Registered Users</span>
            <div className="text-2xl font-bold text-[#202520] mt-1">
              {metrics?.totalUsers ?? users.length}
            </div>
            <span className="text-[11px] text-[#6B7280]">
              {metrics?.totalBookings ?? 0} total bookings
            </span>
          </Card>

          <Card className="p-4 rounded-2xl border border-[#E5E7EB] bg-white">
            <span className="text-xs text-[#6B7280] block">Pending KYC</span>
            <div className="text-2xl font-bold text-amber-700 mt-1">
              {metrics?.pendingKyc ?? pendingKycCount}
            </div>
            <span className="text-[11px] text-[#6B7280]">Awaiting audit review</span>
          </Card>

          <Card className="p-4 rounded-2xl border border-[#E5E7EB] bg-white">
            <span className="text-xs text-[#6B7280] block">Open Reports</span>
            <div className="text-2xl font-bold text-red-700 mt-1">
              {metrics?.pendingReports ?? pendingReportsCount}
            </div>
            <span className="text-[11px] text-[#6B7280]">Safety &amp; fraud queue</span>
          </Card>
        </div>

        {/* Tabs */}
        <div className="flex items-center gap-2 border-b border-[#E5E7EB] pb-2 text-xs font-semibold overflow-x-auto">
          {[
            { id: "properties" as const, label: `Properties (${properties.length})`, icon: Building2 },
            { id: "verifications" as const, label: `KYC Queue (${pendingKycCount})`, icon: FileCheck },
            { id: "reports" as const, label: `Reports (${pendingReportsCount})`, icon: AlertTriangle },
            { id: "users" as const, label: `Users & Roles (${users.length})`, icon: Users },
            { id: "audit" as const, label: `Reviews & Audit (${reviews.length})`, icon: Clock },
          ].map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`px-3.5 py-2 rounded-xl transition-colors flex items-center gap-1.5 whitespace-nowrap cursor-pointer ${
                  active
                    ? "bg-[#164E3B] text-white"
                    : "text-[#6B7280] hover:text-[#202520] hover:bg-white"
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* Tab 1: Properties Moderation */}
        {activeTab === "properties" && (
          <div className="space-y-4">
            <div className="flex flex-col sm:flex-row gap-3 sm:items-center justify-between bg-white p-3.5 rounded-2xl border border-[#E5E7EB]">
              <div className="relative flex-1 max-w-md">
                <Search className="h-4 w-4 text-[#6B7280] absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={propertyQuery}
                  onChange={(e) => setPropertyQuery(e.target.value)}
                  placeholder="Search stay name, city, locality, or owner phone..."
                  className="w-full h-9 pl-9 pr-3 rounded-xl border border-[#E5E7EB] bg-[#FAF9F5] text-xs text-[#202520] focus:outline-none focus:border-[#164E3B]"
                />
              </div>

              <div className="flex flex-wrap items-center gap-1.5">
                {(["all", "verified", "unverified", "paused", "archived"] as const).map((f) => (
                  <button
                    key={f}
                    type="button"
                    onClick={() => setPropertyFilter(f)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-medium capitalize cursor-pointer ${
                      propertyFilter === f
                        ? "bg-[#164E3B] text-white"
                        : "bg-[#FAF9F5] text-[#6B7280] hover:text-[#202520]"
                    }`}
                  >
                    {f}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-3">
              {filteredProperties.map((prop) => {
                const isBusy = busyId === prop.id;
                return (
                  <Card
                    key={prop.id}
                    className="p-4 rounded-2xl border border-[#E5E7EB] bg-white flex flex-col lg:flex-row lg:items-center justify-between gap-4"
                  >
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="text-sm font-bold text-[#202520]">{prop.name}</h3>
                        <Badge
                          className={
                            prop.isVerified
                              ? "bg-[#E7F0E8] text-[#164E3B] text-[10px]"
                              : "bg-amber-50 text-amber-800 text-[10px]"
                          }
                        >
                          {prop.isVerified ? `Verified L${prop.verificationLevel}` : "Unverified"}
                        </Badge>
                        {prop.isPaused && (
                          <Badge className="bg-amber-100 text-amber-900 text-[10px]">Paused</Badge>
                        )}
                        {!prop.isActive && (
                          <Badge className="bg-red-100 text-red-800 text-[10px]">Archived</Badge>
                        )}
                      </div>
                      <p className="text-xs text-[#6B7280]">
                        {prop.locality}, {prop.city}, {prop.state} · {prop.type.toUpperCase()} ·{" "}
                        {formatINR(prop.monthlyRentMin)}/mo · {prop.availableBeds}/{prop.totalBeds} beds
                      </p>
                      <p className="text-[11px] text-[#6B7280]">
                        Owner: {prop.owner?.profile?.displayName || "Host"} ({prop.owner?.phone || "—"}) ·{" "}
                        {prop._count?.bookings ?? 0} bookings · {prop._count?.visits ?? 0} visits
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 shrink-0">
                      <select
                        value={prop.verificationLevel}
                        disabled={isBusy}
                        onChange={(e) =>
                          handlePropertyUpdate(
                            prop.id,
                            { verificationLevel: Number(e.target.value), isVerified: true },
                            `Verification set to Level ${e.target.value}`
                          )
                        }
                        aria-label={`Verification level for ${prop.name}`}
                        className="h-8 rounded-lg border border-[#E5E7EB] bg-[#FAF9F5] px-2 text-xs text-[#202520]"
                      >
                        <option value={1}>Level 1</option>
                        <option value={2}>Level 2</option>
                        <option value={3}>Level 3</option>
                        <option value={4}>Level 4</option>
                      </select>

                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        disabled={isBusy}
                        onClick={() =>
                          handlePropertyUpdate(
                            prop.id,
                            { isVerified: !prop.isVerified },
                            prop.isVerified ? "Marked unverified" : "Property verified"
                          )
                        }
                        className="h-8 text-xs rounded-lg border-[#E5E7EB]"
                      >
                        <Check className="h-3.5 w-3.5 mr-1 text-[#164E3B]" />
                        {prop.isVerified ? "Unverify" : "Verify"}
                      </Button>

                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        disabled={isBusy}
                        onClick={() =>
                          handlePropertyUpdate(
                            prop.id,
                            { isPaused: !prop.isPaused },
                            prop.isPaused ? "Listing resumed" : "Listing paused"
                          )
                        }
                        className="h-8 text-xs rounded-lg border-[#E5E7EB]"
                      >
                        {prop.isPaused ? (
                          <>
                            <PlayCircle className="h-3.5 w-3.5 mr-1 text-[#164E3B]" />
                            Resume
                          </>
                        ) : (
                          <>
                            <PauseCircle className="h-3.5 w-3.5 mr-1 text-amber-700" />
                            Pause
                          </>
                        )}
                      </Button>

                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        disabled={isBusy}
                        onClick={() =>
                          handlePropertyUpdate(
                            prop.id,
                            { isActive: !prop.isActive },
                            prop.isActive ? "Property archived" : "Property restored"
                          )
                        }
                        className="h-8 text-xs rounded-lg border-[#E5E7EB]"
                      >
                        <Archive className="h-3.5 w-3.5 mr-1 text-[#6B7280]" />
                        {prop.isActive ? "Archive" : "Restore"}
                      </Button>

                      <Button variant="outline" size="sm" asChild className="h-8 text-xs rounded-lg border-[#E5E7EB]">
                        <Link href={`/properties/${prop.slug}`}>
                          <ExternalLink className="h-3.5 w-3.5 mr-1" />
                          View
                        </Link>
                      </Button>
                    </div>
                  </Card>
                );
              })}

              {filteredProperties.length === 0 && (
                <div className="p-8 text-center bg-white rounded-2xl border border-dashed border-[#E5E7EB] text-xs text-[#6B7280]">
                  No properties match the current filter.
                </div>
              )}

              {propTotalPages > 1 && (
                <div className="flex items-center justify-between pt-2 text-xs text-[#6B7280]">
                  <span>
                    Page {propPage} of {propTotalPages} ({propTotal} total stays)
                  </span>
                  <div className="flex items-center gap-2">
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      disabled={propPage <= 1 || loadingData}
                      onClick={() => setPropPage((p) => Math.max(1, p - 1))}
                      className="h-8 text-xs rounded-lg border-[#E5E7EB]"
                    >
                      Previous
                    </Button>
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      disabled={propPage >= propTotalPages || loadingData}
                      onClick={() => setPropPage((p) => Math.min(propTotalPages, p + 1))}
                      className="h-8 text-xs rounded-lg border-[#E5E7EB]"
                    >
                      Next
                    </Button>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Tab 2: KYC Queue */}
        {activeTab === "verifications" && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-bold text-[#202520]">KYC &amp; Property Document Audits</h2>
              <div className="flex gap-1.5">
                {(["pending", "all"] as const).map((f) => (
                  <button
                    key={f}
                    type="button"
                    onClick={() => setKycFilter(f)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-medium capitalize cursor-pointer ${
                      kycFilter === f ? "bg-[#164E3B] text-white" : "bg-white border border-[#E5E7EB] text-[#6B7280]"
                    }`}
                  >
                    {f}
                  </button>
                ))}
              </div>
            </div>

            {filteredVerifications.map((item) => (
              <Card
                key={item.id}
                className="p-4 rounded-2xl border border-[#E5E7EB] bg-white flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge className="bg-[#FAF9F5] border border-[#E5E7EB] text-[#202520] text-[10px] uppercase">
                      {item.type}
                    </Badge>
                    <Badge
                      className={
                        item.status === "verified"
                          ? "bg-[#E7F0E8] text-[#164E3B] text-[10px]"
                          : item.status === "rejected"
                          ? "bg-red-100 text-red-800 text-[10px]"
                          : "bg-amber-50 text-amber-800 text-[10px]"
                      }
                    >
                      {item.status}
                    </Badge>
                    <span className="text-[11px] text-[#6B7280]">{formatShortDate(item.createdAt)}</span>
                  </div>
                  <h3 className="text-sm font-bold text-[#202520]">
                    {item.property ? `${item.property.name} (${item.property.city})` : item.user?.profile?.displayName || item.user?.phone || "User KYC"}
                  </h3>
                  <p className="text-xs text-[#6B7280]">
                    Submitted by {item.user?.profile?.displayName || item.user?.phone || "Unknown"} · Ref:{" "}
                    {item.maskedDocRef || item.documentRef || "Protected"}
                  </p>
                  {item.reviewerNotes && (
                    <p className="text-[11px] text-[#6B7280]">Note: {item.reviewerNotes}</p>
                  )}
                </div>

                {item.status === "pending" && (
                  <div className="flex items-center gap-2 shrink-0">
                    <Button
                      size="sm"
                      disabled={busyId === item.id}
                      onClick={() => handleKycDecision(item.id, "verified")}
                      className="bg-[#164E3B] hover:bg-[#103C2E] text-white text-xs rounded-xl h-8"
                    >
                      <Check className="h-3.5 w-3.5 mr-1" />
                      Approve
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      disabled={busyId === item.id}
                      onClick={() => handleKycDecision(item.id, "rejected")}
                      className="border-red-200 text-red-700 hover:bg-red-50 text-xs rounded-xl h-8"
                    >
                      <X className="h-3.5 w-3.5 mr-1" />
                      Reject
                    </Button>
                  </div>
                )}
              </Card>
            ))}

            {filteredVerifications.length === 0 && (
              <div className="p-8 text-center bg-white rounded-2xl border border-dashed border-[#E5E7EB] text-xs text-[#6B7280]">
                No KYC records in this queue.
              </div>
            )}
          </div>
        )}

        {/* Tab 3: Safety & Fraud Reports */}
        {activeTab === "reports" && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-bold text-[#202520]">User &amp; Property Reports</h2>
              <div className="flex gap-1.5">
                {(["pending", "all"] as const).map((f) => (
                  <button
                    key={f}
                    type="button"
                    onClick={() => setReportFilter(f)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-medium capitalize cursor-pointer ${
                      reportFilter === f ? "bg-[#164E3B] text-white" : "bg-white border border-[#E5E7EB] text-[#6B7280]"
                    }`}
                  >
                    {f}
                  </button>
                ))}
              </div>
            </div>

            {filteredReports.map((rep) => (
              <Card key={rep.id} className="p-4 rounded-2xl border border-[#E5E7EB] bg-white space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <Badge className="bg-red-50 text-red-700 border border-red-200 text-[10px]">
                        {rep.category}
                      </Badge>
                      <Badge className="bg-[#FAF9F5] border border-[#E5E7EB] text-[#6B7280] text-[10px] capitalize">
                        {rep.status}
                      </Badge>
                      <span className="text-[11px] text-[#6B7280]">{formatShortDate(rep.createdAt)}</span>
                    </div>
                    <h3 className="text-sm font-bold text-[#202520]">
                      {rep.property?.name || rep.reportedUser?.profile?.displayName || rep.reportedUser?.phone || rep.targetType}
                    </h3>
                    <p className="text-xs text-[#6B7280]">
                      Reported by {rep.reporter?.profile?.displayName || rep.reporter?.phone || "Anonymous"}
                    </p>
                  </div>

                  {rep.status === "pending" && (
                    <div className="flex flex-wrap items-center gap-2 shrink-0">
                      {rep.property && !rep.property.isPaused && (
                        <Button
                          size="sm"
                          disabled={busyId === rep.id}
                          onClick={() => handleReportResolve(rep.id, "resolved", true)}
                          className="bg-red-600 hover:bg-red-700 text-white text-xs rounded-xl h-8"
                        >
                          Resolve &amp; Pause Stay
                        </Button>
                      )}
                      <Button
                        size="sm"
                        disabled={busyId === rep.id}
                        onClick={() => handleReportResolve(rep.id, "resolved", false)}
                        className="bg-[#164E3B] hover:bg-[#103C2E] text-white text-xs rounded-xl h-8"
                      >
                        Resolve
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        disabled={busyId === rep.id}
                        onClick={() => handleReportResolve(rep.id, "dismissed", false)}
                        className="border-[#E5E7EB] text-xs rounded-xl h-8"
                      >
                        Dismiss
                      </Button>
                    </div>
                  )}
                </div>

                <p className="text-xs text-[#202520] bg-[#FAF9F5] p-3 rounded-xl border border-[#E5E7EB]">
                  {rep.description}
                </p>
              </Card>
            ))}

            {filteredReports.length === 0 && (
              <div className="p-8 text-center bg-white rounded-2xl border border-dashed border-[#E5E7EB] text-xs text-[#6B7280]">
                No reports in this queue.
              </div>
            )}
          </div>
        )}

        {/* Tab 4: Users & Roles */}
        {activeTab === "users" && (
          <div className="space-y-4">
            <div className="flex flex-col sm:flex-row gap-3 sm:items-center justify-between bg-white p-3.5 rounded-2xl border border-[#E5E7EB]">
              <div className="relative flex-1 max-w-md">
                <Search className="h-4 w-4 text-[#6B7280] absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={userQuery}
                  onChange={(e) => setUserQuery(e.target.value)}
                  placeholder="Search user name, phone, email, or city..."
                  className="w-full h-9 pl-9 pr-3 rounded-xl border border-[#E5E7EB] bg-[#FAF9F5] text-xs text-[#202520] focus:outline-none focus:border-[#164E3B]"
                />
              </div>

              <div className="flex flex-wrap items-center gap-1.5">
                {(["all", "student", "owner", "staff", "admin"] as const).map((r) => (
                  <button
                    key={r}
                    type="button"
                    onClick={() => setUserRoleFilter(r)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-medium capitalize cursor-pointer ${
                      userRoleFilter === r
                        ? "bg-[#164E3B] text-white"
                        : "bg-[#FAF9F5] text-[#6B7280] hover:text-[#202520]"
                    }`}
                  >
                    {r}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-3">
              {filteredUsers.map((u) => {
                const isSelf = u.id === authUser.id;
                const isBusy = busyId === u.id;
                return (
                  <Card
                    key={u.id}
                    className="p-4 rounded-2xl border border-[#E5E7EB] bg-white flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-sm font-bold text-[#202520]">
                          {u.profile?.displayName || u.phone}
                        </span>
                        <Badge className="bg-[#E7F0E8] text-[#164E3B] text-[10px] uppercase">
                          {u.role}
                        </Badge>
                        {!u.isActive && (
                          <Badge className="bg-red-100 text-red-800 text-[10px]">Suspended</Badge>
                        )}
                        {isSelf && (
                          <Badge className="bg-[#FAF9F5] border border-[#E5E7EB] text-[#6B7280] text-[10px]">
                            You
                          </Badge>
                        )}
                      </div>
                      <p className="text-xs text-[#6B7280]">
                        {u.phone} {u.email ? `· ${u.email}` : ""} {u.profile?.city ? `· ${u.profile.city}` : ""}
                      </p>
                      <p className="text-[11px] text-[#6B7280]">
                        {u._count?.properties ?? 0} properties · {u._count?.bookings ?? 0} bookings · Joined{" "}
                        {formatShortDate(u.createdAt)}
                      </p>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <select
                        value={u.role}
                        disabled={isSelf || isBusy}
                        onChange={(e) =>
                          handleUserUpdate(
                            u.id,
                            { role: e.target.value as "student" | "owner" | "staff" | "admin" },
                            `Role updated to ${e.target.value}`
                          )
                        }
                        aria-label={`Role for ${u.phone}`}
                        className="h-8 rounded-lg border border-[#E5E7EB] bg-[#FAF9F5] px-2 text-xs text-[#202520] disabled:opacity-50"
                      >
                        <option value="student">student</option>
                        <option value="owner">owner</option>
                        <option value="staff">staff</option>
                        <option value="admin">admin</option>
                      </select>

                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        disabled={isSelf || isBusy}
                        onClick={() =>
                          handleUserUpdate(
                            u.id,
                            { isActive: !u.isActive },
                            u.isActive ? "User suspended" : "User activated"
                          )
                        }
                        className={`h-8 text-xs rounded-lg ${
                          u.isActive
                            ? "border-red-200 text-red-700 hover:bg-red-50"
                            : "border-[#C8DEC9] text-[#164E3B] hover:bg-[#E7F0E8]"
                        }`}
                      >
                        {u.isActive ? "Suspend" : "Activate"}
                      </Button>
                    </div>
                  </Card>
                );
              })}

              {filteredUsers.length === 0 && (
                <div className="p-8 text-center bg-white rounded-2xl border border-dashed border-[#E5E7EB] text-xs text-[#6B7280]">
                  No users found.
                </div>
              )}

              {userTotalPages > 1 && (
                <div className="flex items-center justify-between pt-2 text-xs text-[#6B7280]">
                  <span>
                    Page {userPage} of {userTotalPages} ({userTotal} total users)
                  </span>
                  <div className="flex items-center gap-2">
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      disabled={userPage <= 1 || loadingData}
                      onClick={() => setUserPage((p) => Math.max(1, p - 1))}
                      className="h-8 text-xs rounded-lg border-[#E5E7EB]"
                    >
                      Previous
                    </Button>
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      disabled={userPage >= userTotalPages || loadingData}
                      onClick={() => setUserPage((p) => Math.min(userTotalPages, p + 1))}
                      className="h-8 text-xs rounded-lg border-[#E5E7EB]"
                    >
                      Next
                    </Button>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Tab 5: Reviews & Audit Logs */}
        {activeTab === "audit" && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="space-y-3">
              <h2 className="text-sm font-bold text-[#202520]">Resident Reviews ({reviews.length})</h2>
              {reviews.map((rev) => (
                <Card key={rev.id} className="p-4 rounded-2xl border border-[#E5E7EB] bg-white space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-bold text-[#202520]">{rev.reviewerName}</span>
                        <span className="inline-flex items-center gap-1 text-xs font-semibold text-amber-700">
                          <Star className="h-3.5 w-3.5 fill-amber-500 text-amber-500" />
                          {rev.overallRating.toFixed(1)}
                        </span>
                        {rev.isVerifiedResident && (
                          <Badge className="bg-[#E7F0E8] text-[#164E3B] text-[10px]">
                            Verified Stay
                          </Badge>
                        )}
                      </div>
                      {rev.property && (
                        <p className="text-[11px] text-[#6B7280]">
                          {rev.property.name} · {rev.property.city}
                        </p>
                      )}
                    </div>

                    <div className="flex items-center gap-1.5">
                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        disabled={busyId === rev.id}
                        onClick={() => handleToggleReviewVerified(rev.id, !rev.isVerifiedResident)}
                        className="h-7 text-[11px] rounded-lg border-[#E5E7EB]"
                      >
                        {rev.isVerifiedResident ? "Unverify" : "Verify"}
                      </Button>
                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        disabled={busyId === rev.id}
                        onClick={() => handleDeleteReview(rev.id)}
                        className="h-7 px-2 text-red-700 border-red-200 hover:bg-red-50 rounded-lg"
                        aria-label="Delete review"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </Button>
                    </div>
                  </div>
                  <p className="text-xs text-[#6B7280]">{rev.comment}</p>
                </Card>
              ))}
              {reviews.length === 0 && (
                <div className="p-6 text-center bg-white rounded-2xl border border-dashed border-[#E5E7EB] text-xs text-[#6B7280]">
                  No resident reviews yet.
                </div>
              )}
            </div>

            <div className="space-y-3">
              <h2 className="text-sm font-bold text-[#202520]">Recent Audit Trail ({auditLogs.length})</h2>
              <Card className="p-4 rounded-2xl border border-[#E5E7EB] bg-white space-y-2.5">
                {auditLogs.map((log) => (
                  <div
                    key={log.id}
                    className="p-3 rounded-xl bg-[#FAF9F5] border border-[#E5E7EB] flex items-start justify-between gap-2 text-xs"
                  >
                    <div className="space-y-0.5 min-w-0">
                      <div className="font-semibold text-[#202520] truncate">{log.action}</div>
                      <div className="text-[11px] text-[#6B7280]">
                        {log.entityType} · {log.entityId.slice(0, 12)} · Actor:{" "}
                        {log.actor ? `${log.actor.phone} (${log.actor.role})` : "System"}
                      </div>
                    </div>
                    <span className="text-[10px] text-[#6B7280] whitespace-nowrap">
                      {formatShortDate(log.createdAt)}
                    </span>
                  </div>
                ))}
                {auditLogs.length === 0 && (
                  <div className="py-6 text-center text-xs text-[#6B7280]">
                    No audit events logged yet.
                  </div>
                )}
              </Card>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default function AdminPage() {
  return (
    <Suspense
      fallback={
        <div className="bg-[#F7F6F1] min-h-screen py-16 text-center text-xs text-[#6B7280]">
          Loading Admin Portal...
        </div>
      }
    >
      <AdminDashboardContent />
    </Suspense>
  );
}
