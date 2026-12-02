"use client";

import * as React from "react";
import { Suspense } from "react";
import Link from "next/link";
import {
  Building2,
  PlusCircle,
  ShieldCheck,
  PauseCircle,
  PlayCircle,
  CheckCircle2,
  Clock,
  LogOut,
  Loader2,
  Phone,
  Lock,
  Sparkles,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { AuthPortal } from "@/components/auth/auth-portal";
import { triggerToast } from "@/components/ui/toast-provider";
import { formatINR } from "@/lib/utils";

interface OwnerSessionUser {
  id: string;
  phone: string;
  email?: string | null;
  role: string;
  isPhoneVerified?: boolean;
  organization?: { id: string; name: string; slug: string } | null;
  profile?: {
    displayName?: string | null;
    city?: string | null;
    workplaceName?: string | null;
  } | null;
}

interface HostPropertyItem {
  id: string;
  name: string;
  type: string;
  locality: string;
  city: string;
  monthlyRentMin: number;
  securityDeposit: number;
  totalBeds: number;
  availableBeds: number;
  isPaused: boolean;
  verificationLevel: number;
  _count?: { bookings?: number; visits?: number };
}

interface HostVisitItem {
  id: string;
  visitorName: string;
  visitorPhone: string;
  visitorRole: string;
  visitType: string;
  preferredDate: string;
  timeSlot: string;
  status: string;
  notes?: string | null;
  property?: { id: string; name: string; locality: string; city: string };
}

interface HostBookingItem {
  id: string;
  bookingCode: string;
  guestName: string;
  guestPhone: string;
  status: string;
  tokenAmount: number;
  monthlyRent: number;
  moveInDate: string;
  property?: { id: string; name: string; locality: string; city: string };
}

export default function OwnerDashboardPage() {
  const [authLoading, setAuthLoading] = React.useState(true);
  const [authUser, setAuthUser] = React.useState<OwnerSessionUser | null>(null);
  const [dataLoading, setDataLoading] = React.useState(false);

  const [activeTab, setActiveTab] = React.useState<"properties" | "bookings" | "visits" | "add">("properties");
  const [ownerProperties, setOwnerProperties] = React.useState<HostPropertyItem[]>([]);
  const [visits, setVisits] = React.useState<HostVisitItem[]>([]);
  const [bookings, setBookings] = React.useState<HostBookingItem[]>([]);

  // Quick-add listing form state
  const [submittingProp, setSubmittingProp] = React.useState(false);
  const [formState, setFormState] = React.useState({
    name: "",
    type: "pg",
    city: "Delhi",
    locality: "",
    state: "Delhi",
    pincode: "110007",
    addressLine1: "",
    monthlyRentMin: "9500",
    securityDeposit: "15000",
    totalBeds: "12",
    genderPreference: "any",
    hasFood: true,
    description: "",
  });

  const loadHostData = React.useCallback(async () => {
    setDataLoading(true);
    try {
      const [propRes, visitRes, bookRes] = await Promise.all([
        fetch("/api/properties?hostOnly=true", { cache: "no-store" }),
        fetch("/api/visits", { cache: "no-store" }),
        fetch("/api/bookings", { cache: "no-store" }),
      ]);

      if (propRes.ok) {
        const d = await propRes.json();
        setOwnerProperties(d.properties || []);
      }
      if (visitRes.ok) {
        const v = await visitRes.json();
        setVisits(v.visits || []);
      }
      if (bookRes.ok) {
        const b = await bookRes.json();
        setBookings(b.bookings || []);
      }
    } catch {
      triggerToast("Unable to sync host data right now.", "error");
    } finally {
      setDataLoading(false);
    }
  }, []);

  const checkSession = React.useCallback(async () => {
    setAuthLoading(true);
    try {
      const res = await fetch("/api/auth/me", { cache: "no-store" });
      const data = await res.json();
      const user = data.authenticated && data.user ? (data.user as OwnerSessionUser) : null;
      setAuthUser(user);
      if (user && (user.role === "owner" || user.role === "staff" || user.role === "admin")) {
        await loadHostData();
      }
    } catch {
      setAuthUser(null);
    } finally {
      setAuthLoading(false);
    }
  }, [loadHostData]);

  React.useEffect(() => {
    checkSession();
    const onAuthChanged = () => {
      checkSession();
    };
    window.addEventListener("stayconnect_auth_updated", onAuthChanged);
    return () => window.removeEventListener("stayconnect_auth_updated", onAuthChanged);
  }, [checkSession]);

  const handleSignOut = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    setAuthUser(null);
    setOwnerProperties([]);
    setVisits([]);
    setBookings([]);
    window.dispatchEvent(new Event("stayconnect_auth_updated"));
    triggerToast("Signed out from Owner Portal.", "info");
  };

  const togglePause = async (prop: HostPropertyItem) => {
    const nextPaused = !prop.isPaused;
    setOwnerProperties((prev) =>
      prev.map((p) => (p.id === prop.id ? { ...p, isPaused: nextPaused } : p))
    );
    try {
      const res = await fetch(`/api/properties/${prop.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isPaused: nextPaused }),
      });
      if (!res.ok) throw new Error("Failed");
      triggerToast(nextPaused ? "Listing paused." : "Listing resumed and live!", "success");
    } catch {
      setOwnerProperties((prev) =>
        prev.map((p) => (p.id === prop.id ? { ...p, isPaused: !nextPaused } : p))
      );
      triggerToast("Failed to update listing visibility.", "error");
    }
  };

  const updateVisitStatus = async (visitId: string, status: "confirmed" | "completed" | "cancelled") => {
    try {
      const res = await fetch(`/api/visits/${visitId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        triggerToast(err.error || "Failed to update visit.", "error");
        return;
      }
      setVisits((prev) => prev.map((v) => (v.id === visitId ? { ...v, status } : v)));
      triggerToast(`Visit marked as ${status}.`, "success");
    } catch {
      triggerToast("Network error updating visit.", "error");
    }
  };

  const handleCreateProperty = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmittingProp(true);
    try {
      const rent = Math.max(1000, Number(formState.monthlyRentMin) || 9500);
      const deposit = Math.max(0, Number(formState.securityDeposit) || 0);
      const beds = Math.max(1, Number(formState.totalBeds) || 1);

      const res = await fetch("/api/properties", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: formState.name.trim(),
          type: formState.type,
          city: formState.city.trim(),
          locality: formState.locality.trim(),
          state: formState.state.trim(),
          pincode: formState.pincode.trim(),
          addressLine1:
            formState.addressLine1.trim() || `${formState.locality.trim()}, ${formState.city.trim()}`,
          monthlyRentMin: rent,
          monthlyRentMax: Math.round(rent * 1.25),
          securityDeposit: deposit,
          totalBeds: beds,
          availableBeds: beds,
          genderPreference: formState.genderPreference,
          hasFood: formState.hasFood,
          description:
            formState.description.trim() ||
            `${formState.name.trim()} in ${formState.locality.trim()}, ${formState.city.trim()} with verified zero brokerage direct owner connect.`,
          primaryImageUrl:
            "https://images.unsplash.com/photo-1555854877-bab0e564b8d5?auto=format&fit=crop&w=1000&q=80",
          amenities: formState.hasFood
            ? ["High-Speed Wi-Fi", "Meals Included", "Power Backup", "CCTV"]
            : ["High-Speed Wi-Fi", "Power Backup", "CCTV"],
        }),
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        triggerToast(data.error || "Please check listing fields.", "error");
        return;
      }

      triggerToast("Property published to StayConnect database!", "success");
      setFormState({
        name: "",
        type: "pg",
        city: "Delhi",
        locality: "",
        state: "Delhi",
        pincode: "110007",
        addressLine1: "",
        monthlyRentMin: "9500",
        securityDeposit: "15000",
        totalBeds: "12",
        genderPreference: "any",
        hasFood: true,
        description: "",
      });
      await loadHostData();
      setActiveTab("properties");
    } catch {
      triggerToast("Network error publishing listing.", "error");
    } finally {
      setSubmittingProp(false);
    }
  };

  if (authLoading) {
    return (
      <div className="min-h-[75vh] bg-[#FAF9F6] flex items-center justify-center">
        <div className="flex items-center gap-2 text-xs font-semibold text-[#6B7280]">
          <Loader2 className="h-4 w-4 animate-spin text-[#164E3B]" />
          <span>Verifying Owner Portal authentication...</span>
        </div>
      </div>
    );
  }

  const isHostAuthorized =
    authUser && (authUser.role === "owner" || authUser.role === "staff" || authUser.role === "admin");

  // ── AUTH GATE: Require Verified Number OTP Owner Account ──
  if (!isHostAuthorized) {
    return (
      <div className="min-h-[85vh] bg-[#FAF9F6] py-10 px-4">
        <div className="container-app max-w-5xl grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-5 space-y-5 pt-2">
            <div className="inline-flex items-center gap-2 rounded-full bg-[#E7F0E8] border border-[#C8DEC9] px-3 py-1 text-xs font-extrabold text-[#164E3B]">
              <Lock className="h-3.5 w-3.5" />
              <span>Verified Property Owner Portal</span>
            </div>

            <h1 className="text-3xl font-extrabold text-[#202520] tracking-tight leading-tight">
              {authUser
                ? "Activate Property Owner Access"
                : "Sign In or Register as a Verified Host"}
            </h1>

            <p className="text-sm text-[#475569] leading-relaxed">
              {authUser
                ? `You are currently signed in as ${authUser.profile?.displayName || authUser.phone} (${authUser.role}). Confirm your mobile number via OTP to register your Owner Portal account.`
                : "Register with your mobile number + OTP to publish stays, manage bed occupancy, confirm student visits, and generate digital agreements with 0% commission."}
            </p>

            <div className="space-y-3 pt-2">
              {[
                "100% Number OTP verified hosts — eliminates fake broker listings",
                "Real-time bed inventory, visit confirmations & token bookings",
                "Zero brokerage fees — connect directly with Delhi, Noida & pan-India students",
              ].map((item) => (
                <div key={item} className="flex items-start gap-2.5 text-xs text-[#202520] bg-white p-3 rounded-xl border border-[#E5E7EB]">
                  <CheckCircle2 className="h-4 w-4 text-[#164E3B] shrink-0 mt-0.5" />
                  <span>{item}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="lg:col-span-7">
            <Suspense fallback={<div className="text-xs text-[#6B7280]">Loading authentication...</div>}>
              <AuthPortal
                defaultMode={authUser ? "register" : "register"}
                defaultRole="owner"
                lockRole={true}
                defaultPhone={authUser?.phone || ""}
                defaultName={authUser?.profile?.displayName || ""}
                embeddedTitle={authUser ? "Upgrade to Property Owner" : "Owner Number OTP Access"}
                embeddedSubtitle="Register a new owner account or sign in with your registered mobile number"
                onAuthenticated={() => {
                  checkSession();
                }}
              />
            </Suspense>
          </div>
        </div>
      </div>
    );
  }

  const totalBeds = ownerProperties.reduce((acc, p) => acc + p.totalBeds, 0);
  const vacantBeds = ownerProperties.reduce((acc, p) => acc + p.availableBeds, 0);
  const occupiedBeds = Math.max(0, totalBeds - vacantBeds);
  const occupancyPct = totalBeds > 0 ? Math.round((occupiedBeds / totalBeds) * 100) : 0;
  const pendingVisitsCount = visits.filter((v) => v.status === "requested").length;

  return (
    <div className="bg-background-alt min-h-screen py-8">
      <div className="container-app space-y-6">
        {/* Authenticated Owner Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 rounded-2xl border border-border shadow-sm">
          <div>
            <div className="flex flex-wrap items-center gap-2 mb-1.5">
              <span className="text-xs font-bold uppercase tracking-wider text-secondary-dark">
                Authenticated Owner Portal
              </span>
              <Badge variant="success" className="text-[10px] py-0">
                <CheckCircle2 className="mr-1 h-3 w-3" />
                Number OTP Verified ({authUser.phone})
              </Badge>
              {authUser.organization?.name && (
                <Badge variant="subtle" className="text-[10px] py-0">
                  {authUser.organization.name}
                </Badge>
              )}
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-primary">
              Welcome, {authUser.profile?.displayName || "Property Host"}
            </h1>
            <p className="text-xs text-foreground-secondary">
              Managing your live PostgreSQL listings directly • 100% Free Owner Connect • No Commission
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Button
              asChild
              className="bg-[#164E3B] hover:bg-[#103C2E] text-white text-xs font-bold rounded-xl shadow-xs"
            >
              <Link href="/dashboard">
                <Building2 className="mr-1.5 h-4 w-4 text-emerald-300" />
                <span>Open Full Host Dashboard</span>
              </Link>
            </Button>
            <Button
              onClick={() => setActiveTab("add")}
              variant="outline"
              className="border-border text-xs font-bold rounded-xl"
            >
              <PlusCircle className="mr-1.5 h-4 w-4 text-primary" />
              + Add Property
            </Button>
            <Button
              onClick={handleSignOut}
              variant="outline"
              className="border-red-200 text-red-700 hover:bg-red-50 text-xs font-bold rounded-xl"
            >
              <LogOut className="mr-1.5 h-3.5 w-3.5" />
              Sign Out
            </Button>
          </div>
        </div>

        {/* Real DB Metric Cards */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <Card className="p-4 rounded-xl border border-border bg-white shadow-card">
            <span className="text-xs text-foreground-secondary block">Your Managed Stays</span>
            <div className="text-2xl font-extrabold text-primary mt-1">{ownerProperties.length}</div>
            <span className="text-[11px] text-secondary-dark font-medium">
              {ownerProperties.filter((p) => !p.isPaused).length} Active on Marketplace
            </span>
          </Card>

          <Card className="p-4 rounded-xl border border-border bg-white shadow-card">
            <span className="text-xs text-foreground-secondary block">Bed Occupancy Rate</span>
            <div className="text-2xl font-extrabold text-primary mt-1">{occupancyPct}%</div>
            <span className="text-[11px] text-foreground-muted">
              {occupiedBeds} / {totalBeds} Beds Occupied
            </span>
          </Card>

          <Card className="p-4 rounded-xl border border-border bg-white shadow-card">
            <span className="text-xs text-foreground-secondary block">Token Bookings</span>
            <div className="text-2xl font-extrabold text-primary mt-1">{bookings.length}</div>
            <span className="text-[11px] text-secondary-dark font-medium">Zero Brokerage Reservations</span>
          </Card>

          <Card className="p-4 rounded-xl border border-border bg-white shadow-card">
            <span className="text-xs text-foreground-secondary block">Pending Physical Visits</span>
            <div className="text-2xl font-extrabold text-secondary mt-1">{pendingVisitsCount}</div>
            <span className="text-[11px] text-foreground-secondary">{visits.length} Total Requests</span>
          </Card>
        </div>

        {/* Navigation Tabs */}
        <div className="flex items-center gap-2 border-b border-border pb-2 overflow-x-auto text-xs font-semibold">
          <button
            type="button"
            onClick={() => setActiveTab("properties")}
            className={`px-4 py-2 rounded-lg transition-colors cursor-pointer ${
              activeTab === "properties"
                ? "bg-primary text-white"
                : "text-foreground-secondary hover:text-foreground hover:bg-surface"
            }`}
          >
            My Properties ({ownerProperties.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("bookings")}
            className={`px-4 py-2 rounded-lg transition-colors cursor-pointer ${
              activeTab === "bookings"
                ? "bg-primary text-white"
                : "text-foreground-secondary hover:text-foreground hover:bg-surface"
            }`}
          >
            Bookings ({bookings.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("visits")}
            className={`px-4 py-2 rounded-lg transition-colors cursor-pointer ${
              activeTab === "visits"
                ? "bg-primary text-white"
                : "text-foreground-secondary hover:text-foreground hover:bg-surface"
            }`}
          >
            Visit Requests ({visits.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("add")}
            className={`px-4 py-2 rounded-lg transition-colors cursor-pointer ${
              activeTab === "add"
                ? "bg-primary text-white"
                : "text-foreground-secondary hover:text-foreground hover:bg-surface"
            }`}
          >
            + Create New Listing
          </button>
        </div>

        {dataLoading && (
          <div className="flex items-center gap-2 text-xs text-foreground-secondary">
            <Loader2 className="h-3.5 w-3.5 animate-spin" />
            <span>Loading live host records...</span>
          </div>
        )}

        {/* Tab 1: Owned Properties */}
        {activeTab === "properties" && (
          <div className="space-y-4">
            {ownerProperties.length === 0 ? (
              <Card className="p-8 rounded-2xl border border-border bg-white text-center space-y-3">
                <Sparkles className="h-8 w-8 text-[#164E3B] mx-auto" />
                <h3 className="text-lg font-bold text-[#202520]">No Properties Listed Under Your Account Yet</h3>
                <p className="text-xs text-[#6B7280] max-w-md mx-auto">
                  Publish your first PG, hostel, or shared flat in Delhi NCR, Noida, Bhopal, Bangalore, Mumbai, or Pune for free.
                </p>
                <Button
                  onClick={() => setActiveTab("add")}
                  className="bg-[#164E3B] hover:bg-[#103C2E] text-white text-xs font-bold rounded-xl"
                >
                  <PlusCircle className="mr-1.5 h-4 w-4" />
                  Create Your First Listing
                </Button>
              </Card>
            ) : (
              ownerProperties.map((prop) => (
                <Card key={prop.id} className="p-5 rounded-xl border border-border bg-white shadow-card space-y-4">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <Badge variant="subtle" className="text-xs uppercase">{prop.type}</Badge>
                        <Badge variant="success" className="text-xs">Level {prop.verificationLevel} Verified</Badge>
                        {prop.isPaused && <Badge variant="error" className="text-xs">Paused</Badge>}
                      </div>
                      <h3 className="font-extrabold text-lg text-primary">{prop.name}</h3>
                      <p className="text-xs text-foreground-secondary">
                        {prop.locality}, {prop.city}
                      </p>
                    </div>

                    <div className="flex items-center gap-2">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => togglePause(prop)}
                        className="text-xs font-semibold cursor-pointer"
                      >
                        {prop.isPaused ? (
                          <>
                            <PlayCircle className="mr-1.5 h-3.5 w-3.5 text-secondary" />
                            Resume Listing
                          </>
                        ) : (
                          <>
                            <PauseCircle className="mr-1.5 h-3.5 w-3.5 text-foreground-secondary" />
                            Pause Listing
                          </>
                        )}
                      </Button>
                      <Button asChild size="sm" variant="default" className="text-xs font-semibold">
                        <Link href={`/properties/${prop.id}`}>View Live Page</Link>
                      </Button>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-3 border-t border-border text-xs">
                    <div className="p-2.5 bg-surface rounded-lg">
                      <span className="text-foreground-muted block text-[10px] uppercase font-semibold">Base Rent</span>
                      <span className="font-bold text-foreground">{formatINR(prop.monthlyRentMin)}/mo</span>
                    </div>
                    <div className="p-2.5 bg-surface rounded-lg">
                      <span className="text-foreground-muted block text-[10px] uppercase font-semibold">Bed Availability</span>
                      <span className="font-bold text-secondary-dark">
                        {prop.availableBeds} Vacant / {prop.totalBeds} Total
                      </span>
                    </div>
                    <div className="p-2.5 bg-surface rounded-lg">
                      <span className="text-foreground-muted block text-[10px] uppercase font-semibold">Bookings</span>
                      <span className="font-bold text-foreground">{prop._count?.bookings ?? 0} Reservations</span>
                    </div>
                    <div className="p-2.5 bg-surface rounded-lg">
                      <span className="text-foreground-muted block text-[10px] uppercase font-semibold">Visits</span>
                      <span className="font-bold text-primary">{prop._count?.visits ?? 0} Scheduled</span>
                    </div>
                  </div>
                </Card>
              ))
            )}
          </div>
        )}

        {/* Tab 2: Live Bookings */}
        {activeTab === "bookings" && (
          <Card className="p-6 rounded-xl border border-border bg-white shadow-card space-y-4">
            <h3 className="font-bold text-base text-foreground">Live Token Reservations &amp; Tenant Bookings</h3>
            {bookings.length === 0 ? (
              <p className="text-xs text-foreground-secondary">No reservations on your listings yet.</p>
            ) : (
              <div className="space-y-3">
                {bookings.map((b) => (
                  <div key={b.id} className="p-4 rounded-lg bg-surface text-xs space-y-1.5 border border-border">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-foreground">
                        {b.guestName} • {b.bookingCode}
                      </span>
                      <Badge variant="subtle" className="text-[10px] uppercase">
                        {b.status}
                      </Badge>
                    </div>
                    <p className="text-foreground-secondary">
                      {b.property?.name} ({b.property?.locality}) • Rent {formatINR(b.monthlyRent)}/mo • Token {formatINR(b.tokenAmount)}
                    </p>
                    <p className="text-[11px] text-[#164E3B] font-semibold flex items-center gap-1">
                      <Phone className="h-3 w-3" /> {b.guestPhone}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </Card>
        )}

        {/* Tab 3: Live Visit Requests */}
        {activeTab === "visits" && (
          <Card className="p-6 rounded-xl border border-border bg-white shadow-card space-y-4">
            <h3 className="font-bold text-base text-foreground">Physical &amp; Video Visit Appointments</h3>
            {visits.length === 0 ? (
              <p className="text-xs text-foreground-secondary">No visit requests scheduled yet.</p>
            ) : (
              <div className="space-y-3">
                {visits.map((v) => (
                  <div key={v.id} className="p-4 rounded-lg bg-surface text-xs space-y-2 border border-border">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-foreground">
                        {v.visitorName} ({v.visitorRole}) — {v.visitorPhone}
                      </span>
                      <Badge
                        variant={v.status === "confirmed" ? "success" : "warning"}
                        className="text-[10px] uppercase"
                      >
                        {v.status}
                      </Badge>
                    </div>
                    <p className="text-foreground-secondary">
                      {v.property?.name} • <strong>{new Date(v.preferredDate).toLocaleDateString("en-IN")}</strong> • {v.timeSlot} ({v.visitType})
                    </p>
                    {v.status === "requested" && (
                      <div className="flex gap-2 pt-1">
                        <Button
                          size="sm"
                          onClick={() => updateVisitStatus(v.id, "confirmed")}
                          className="text-xs h-7 px-3 bg-[#164E3B] text-white"
                        >
                          <Clock className="mr-1 h-3 w-3" /> Confirm Slot
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => updateVisitStatus(v.id, "cancelled")}
                          className="text-xs h-7 px-3"
                        >
                          Decline
                        </Button>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </Card>
        )}

        {/* Tab 4: Publish Real Listing to PostgreSQL */}
        {activeTab === "add" && (
          <Card className="p-6 rounded-xl border border-border bg-white shadow-card space-y-6">
            <div>
              <h2 className="text-lg font-bold text-primary">Publish New Accommodation Listing</h2>
              <p className="text-xs text-foreground-secondary">
                Saved directly to PostgreSQL under your verified host account ({authUser.phone}).
              </p>
            </div>

            <form onSubmit={handleCreateProperty} className="space-y-4 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="font-semibold text-foreground">Property Name *</label>
                  <input
                    required
                    type="text"
                    value={formState.name}
                    onChange={(e) => setFormState({ ...formState, name: e.target.value })}
                    placeholder="e.g. Ganga Residency Boys PG"
                    className="w-full h-10 px-3 rounded-md border border-border bg-background"
                  />
                </div>

                <div className="space-y-1">
                  <label className="font-semibold text-foreground">Accommodation Type *</label>
                  <select
                    value={formState.type}
                    onChange={(e) => setFormState({ ...formState, type: e.target.value })}
                    className="w-full h-10 px-3 rounded-md border border-border bg-background"
                  >
                    <option value="pg">PG (Paying Guest)</option>
                    <option value="hostel">Hostel</option>
                    <option value="flat">Flat / Apartment</option>
                    <option value="coliving">Co-living Space</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="font-semibold text-foreground">City *</label>
                  <input
                    required
                    type="text"
                    value={formState.city}
                    onChange={(e) => setFormState({ ...formState, city: e.target.value })}
                    placeholder="e.g. Noida"
                    className="w-full h-10 px-3 rounded-md border border-border bg-background"
                  />
                </div>

                <div className="space-y-1">
                  <label className="font-semibold text-foreground">Locality / Sector *</label>
                  <input
                    required
                    type="text"
                    value={formState.locality}
                    onChange={(e) => setFormState({ ...formState, locality: e.target.value })}
                    placeholder="e.g. Sector 126 (Near Amity Gate 2)"
                    className="w-full h-10 px-3 rounded-md border border-border bg-background"
                  />
                </div>

                <div className="space-y-1">
                  <label className="font-semibold text-foreground">State *</label>
                  <input
                    required
                    type="text"
                    value={formState.state}
                    onChange={(e) => setFormState({ ...formState, state: e.target.value })}
                    placeholder="e.g. Uttar Pradesh"
                    className="w-full h-10 px-3 rounded-md border border-border bg-background"
                  />
                </div>

                <div className="space-y-1">
                  <label className="font-semibold text-foreground">6-Digit Pincode *</label>
                  <input
                    required
                    type="text"
                    maxLength={6}
                    value={formState.pincode}
                    onChange={(e) => setFormState({ ...formState, pincode: e.target.value.replace(/\D/g, "") })}
                    placeholder="201303"
                    className="w-full h-10 px-3 rounded-md border border-border bg-background"
                  />
                </div>

                <div className="space-y-1">
                  <label className="font-semibold text-foreground">Monthly Rent (INR) *</label>
                  <input
                    required
                    type="number"
                    min={1500}
                    value={formState.monthlyRentMin}
                    onChange={(e) => setFormState({ ...formState, monthlyRentMin: e.target.value })}
                    className="w-full h-10 px-3 rounded-md border border-border bg-background"
                  />
                </div>

                <div className="space-y-1">
                  <label className="font-semibold text-foreground">Security Deposit (INR) *</label>
                  <input
                    required
                    type="number"
                    min={0}
                    value={formState.securityDeposit}
                    onChange={(e) => setFormState({ ...formState, securityDeposit: e.target.value })}
                    className="w-full h-10 px-3 rounded-md border border-border bg-background"
                  />
                </div>

                <div className="space-y-1">
                  <label className="font-semibold text-foreground">Total Beds *</label>
                  <input
                    required
                    type="number"
                    min={1}
                    value={formState.totalBeds}
                    onChange={(e) => setFormState({ ...formState, totalBeds: e.target.value })}
                    className="w-full h-10 px-3 rounded-md border border-border bg-background"
                  />
                </div>

                <div className="space-y-1">
                  <label className="font-semibold text-foreground">Gender Preference</label>
                  <select
                    value={formState.genderPreference}
                    onChange={(e) => setFormState({ ...formState, genderPreference: e.target.value })}
                    className="w-full h-10 px-3 rounded-md border border-border bg-background"
                  >
                    <option value="any">Unisex / Any</option>
                    <option value="male">Boys Only</option>
                    <option value="female">Girls Only</option>
                  </select>
                </div>
              </div>

              <div className="space-y-1">
                <label className="font-semibold text-foreground">Description &amp; House Rules *</label>
                <textarea
                  required
                  minLength={10}
                  rows={3}
                  value={formState.description}
                  onChange={(e) => setFormState({ ...formState, description: e.target.value })}
                  placeholder="Describe meals, Wi-Fi speed, electricity backup, metro distance, and house rules..."
                  className="w-full p-3 rounded-md border border-border bg-background"
                />
              </div>

              <div className="p-4 bg-secondary-50 rounded-xl text-secondary-dark flex items-center gap-2">
                <ShieldCheck className="h-5 w-5 shrink-0 text-secondary" />
                <span>
                  <strong>Zero Brokerage Commitment:</strong> Published under your OTP-verified owner identity with 0% commission.
                </span>
              </div>

              <div className="flex gap-3 pt-2">
                <Button
                  type="submit"
                  disabled={submittingProp}
                  className="bg-primary hover:bg-primary-light text-white font-bold"
                >
                  {submittingProp ? "Publishing..." : "Publish Listing"}
                </Button>
                <Button type="button" variant="outline" onClick={() => setActiveTab("properties")}>
                  Cancel
                </Button>
              </div>
            </form>
          </Card>
        )}
      </div>
    </div>
  );
}
