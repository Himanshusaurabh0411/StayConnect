"use client";

import * as React from "react";
import { Suspense } from "react";
import Link from "next/link";
import {
  Building2,
  CalendarCheck,
  CheckCircle2,
  FileText,
  LogOut,
  Loader2,
  Search,
  ShieldCheck,
  Users,
  Wrench,
  Zap,
  XCircle,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { AuthPortal } from "@/components/auth/auth-portal";
import { triggerToast } from "@/components/ui/toast-provider";
import { formatINR } from "@/lib/utils";

interface TenantUser {
  id: string;
  phone: string;
  email?: string | null;
  role: string;
  profile?: {
    displayName?: string | null;
    city?: string | null;
    collegeName?: string | null;
  } | null;
}

export default function TenantPortalPage() {
  const [loadingAuth, setLoadingAuth] = React.useState(true);
  const [user, setUser] = React.useState<TenantUser | null>(null);
  const [loadingData, setLoadingData] = React.useState(false);

  const [bookings, setBookings] = React.useState<any[]>([]);
  const [visits, setVisits] = React.useState<any[]>([]);
  const [tickets, setTickets] = React.useState<any[]>([]);
  const [bills, setBills] = React.useState<any[]>([]);
  const [activeTab, setActiveTab] = React.useState<"bookings" | "visits" | "tickets" | "bills">("bookings");

  const [ticketForm, setTicketForm] = React.useState({
    bookingId: "",
    category: "wifi",
    priority: "medium",
    title: "",
    description: "",
  });
  const [submittingTicket, setSubmittingTicket] = React.useState(false);

  const loadTenantData = React.useCallback(async () => {
    setLoadingData(true);
    try {
      const [bRes, vRes, tRes, sRes] = await Promise.all([
        fetch("/api/bookings", { cache: "no-store" }),
        fetch("/api/visits", { cache: "no-store" }),
        fetch("/api/tickets", { cache: "no-store" }),
        fetch("/api/billing/submeter", { cache: "no-store" }),
      ]);

      if (bRes.ok) {
        const bData = await bRes.json();
        const rows = bData.bookings || [];
        setBookings(rows);
        if (rows[0]?.id) {
          setTicketForm((prev) => (prev.bookingId ? prev : { ...prev, bookingId: rows[0].id }));
        }
      }
      if (vRes.ok) {
        const vData = await vRes.json();
        setVisits(vData.visits || []);
      }
      if (tRes.ok) {
        const tData = await tRes.json();
        setTickets(tData.tickets || []);
      }
      if (sRes.ok) {
        const sData = await sRes.json();
        setBills(sData.bills || []);
      }
    } catch {
      triggerToast("Could not refresh your stay records.", "error");
    } finally {
      setLoadingData(false);
    }
  }, []);

  const checkSession = React.useCallback(async () => {
    setLoadingAuth(true);
    try {
      const res = await fetch("/api/auth/me", { cache: "no-store" });
      const data = await res.json();
      const current = data.authenticated && data.user ? (data.user as TenantUser) : null;
      setUser(current);
      if (current) {
        await loadTenantData();
      }
    } catch {
      setUser(null);
    } finally {
      setLoadingAuth(false);
    }
  }, [loadTenantData]);

  React.useEffect(() => {
    checkSession();
    const handler = () => checkSession();
    window.addEventListener("stayconnect_auth_updated", handler);
    return () => window.removeEventListener("stayconnect_auth_updated", handler);
  }, [checkSession]);

  const handleSignOut = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    setUser(null);
    setBookings([]);
    setVisits([]);
    setTickets([]);
    setBills([]);
    window.dispatchEvent(new Event("stayconnect_auth_updated"));
    triggerToast("Logged out cleanly.", "info");
  };

  const handleCancelBooking = async (bookingId: string) => {
    try {
      const res = await fetch(`/api/bookings/${bookingId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: "cancelled" }),
      });
      const data = await res.json();
      if (!res.ok) {
        triggerToast(data.error || "Unable to cancel booking.", "error");
        return;
      }
      triggerToast("Booking cancelled and bed released.", "success");
      await loadTenantData();
    } catch {
      triggerToast("Network error cancelling booking.", "error");
    }
  };

  const handleCreateTicket = async (e: React.FormEvent) => {
    e.preventDefault();
    const selectedBooking = bookings.find((b) => b.id === ticketForm.bookingId);
    if (!selectedBooking) {
      triggerToast("Select an active booking first.", "error");
      return;
    }

    setSubmittingTicket(true);
    try {
      const res = await fetch("/api/tickets", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          propertyId: selectedBooking.property?.id || selectedBooking.propertyId,
          bookingId: selectedBooking.id,
          category: ticketForm.category,
          priority: ticketForm.priority,
          title: ticketForm.title.trim(),
          description: ticketForm.description.trim(),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        triggerToast(data.error || "Failed to file ticket.", "error");
        return;
      }

      triggerToast("Maintenance request submitted!", "success");
      setTicketForm((prev) => ({ ...prev, title: "", description: "" }));
      await loadTenantData();
    } catch {
      triggerToast("Network error filing ticket.", "error");
    } finally {
      setSubmittingTicket(false);
    }
  };

  if (loadingAuth) {
    return (
      <div className="min-h-[75vh] bg-[#FAF9F6] flex items-center justify-center">
        <div className="flex items-center gap-2 text-xs font-semibold text-[#6B7280]">
          <Loader2 className="h-4 w-4 animate-spin text-[#164E3B]" />
          <span>Loading Tenant Portal...</span>
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-[84vh] bg-[#FAF9F6] py-10 px-4">
        <div className="container-app max-w-4xl grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-5 space-y-4 pt-2">
            <div className="inline-flex items-center gap-2 rounded-full bg-[#E7F0E8] border border-[#C8DEC9] px-3 py-1 text-xs font-extrabold text-[#164E3B]">
              <ShieldCheck className="h-3.5 w-3.5" />
              <span>Student &amp; Tenant Stay Portal</span>
            </div>
            <h1 className="text-3xl font-extrabold text-[#202520] tracking-tight">
              Register or Login to Manage Your Stays
            </h1>
            <p className="text-sm text-[#475569] leading-relaxed">
              Create your account once with Mobile Number OTP + Password to reserve beds with ₹999 escrow, schedule PG visits, track maintenance tickets, and e-sign rental agreements.
            </p>
            <div className="space-y-2.5 pt-1 text-xs text-[#202520]">
              {[
                "Track token reservations & digital rental agreements",
                "View scheduled in-person & video visits",
                "File maintenance tickets & view sub-meter bills",
              ].map((txt) => (
                <div key={txt} className="flex items-center gap-2 bg-white p-3 rounded-xl border border-[#E5E7EB]">
                  <CheckCircle2 className="h-4 w-4 text-[#164E3B] shrink-0" />
                  <span>{txt}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="lg:col-span-7">
            <Suspense fallback={<div className="text-xs text-[#6B7280]">Loading portal...</div>}>
              <AuthPortal
                defaultMode="register"
                defaultRole="student"
                lockRole={true}
                embeddedTitle="Tenant Account Access"
                embeddedSubtitle="Create a new student/tenant account or login to view your stays"
                onAuthenticated={() => checkSession()}
              />
            </Suspense>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-[#FAF9F6] min-h-screen py-8">
      <div className="container-app space-y-6">
        {/* Tenant Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 rounded-2xl border border-[#E5E7EB] shadow-sm">
          <div>
            <div className="flex flex-wrap items-center gap-2 mb-1.5">
              <span className="text-xs font-bold uppercase tracking-wider text-[#164E3B]">
                Tenant Portal
              </span>
              <Badge variant="success" className="text-[10px] py-0">
                <CheckCircle2 className="mr-1 h-3 w-3" />
                Verified Mobile ({user.phone})
              </Badge>
              {user.profile?.city && (
                <Badge variant="subtle" className="text-[10px] py-0">
                  {user.profile.city}
                </Badge>
              )}
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-[#202520]">
              Welcome, {user.profile?.displayName || "Verified Resident"}
            </h1>
            <p className="text-xs text-[#6B7280]">
              {user.profile?.collegeName
                ? `${user.profile.collegeName} • Zero Brokerage Resident Account`
                : "Ready to explore verified PGs, book beds, and manage your tenancy."}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Button asChild className="bg-[#164E3B] hover:bg-[#103C2E] text-white text-xs font-bold rounded-xl">
              <Link href="/properties">
                <Search className="mr-1.5 h-3.5 w-3.5" />
                Explore Stays
              </Link>
            </Button>
            <Button asChild variant="outline" className="text-xs font-bold rounded-xl border-[#E5E7EB]">
              <Link href="/roommates">
                <Users className="mr-1.5 h-3.5 w-3.5 text-[#164E3B]" />
                Find Roommates
              </Link>
            </Button>
            <Button
              onClick={handleSignOut}
              variant="outline"
              className="border-red-200 text-red-700 hover:bg-red-50 text-xs font-bold rounded-xl"
            >
              <LogOut className="mr-1.5 h-3.5 w-3.5" />
              Logout
            </Button>
          </div>
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <Card className="p-4 rounded-xl border border-[#E5E7EB] bg-white">
            <span className="text-xs text-[#6B7280] block">My Bookings</span>
            <div className="text-2xl font-extrabold text-[#164E3B] mt-1">{bookings.length}</div>
          </Card>
          <Card className="p-4 rounded-xl border border-[#E5E7EB] bg-white">
            <span className="text-xs text-[#6B7280] block">Scheduled Visits</span>
            <div className="text-2xl font-extrabold text-[#202520] mt-1">{visits.length}</div>
          </Card>
          <Card className="p-4 rounded-xl border border-[#E5E7EB] bg-white">
            <span className="text-xs text-[#6B7280] block">Service Tickets</span>
            <div className="text-2xl font-extrabold text-[#202520] mt-1">{tickets.length}</div>
          </Card>
          <Card className="p-4 rounded-xl border border-[#E5E7EB] bg-white">
            <span className="text-xs text-[#6B7280] block">Utility Bills</span>
            <div className="text-2xl font-extrabold text-[#202520] mt-1">{bills.length}</div>
          </Card>
        </div>

        {/* Tabs */}
        <div className="flex items-center gap-2 border-b border-[#E5E7EB] pb-2 overflow-x-auto text-xs font-semibold">
          {[
            { id: "bookings", label: `Bookings (${bookings.length})`, icon: Building2 },
            { id: "visits", label: `Visits (${visits.length})`, icon: CalendarCheck },
            { id: "tickets", label: `Maintenance (${tickets.length})`, icon: Wrench },
            { id: "bills", label: `Sub-meter Bills (${bills.length})`, icon: Zap },
          ].map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id as any)}
                className={`px-4 py-2 rounded-lg flex items-center gap-1.5 transition-colors cursor-pointer ${
                  activeTab === tab.id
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

        {loadingData && (
          <div className="flex items-center gap-2 text-xs text-[#6B7280]">
            <Loader2 className="h-3.5 w-3.5 animate-spin" />
            <span>Syncing your stay records...</span>
          </div>
        )}

        {activeTab === "bookings" && (
          <div className="space-y-3">
            {bookings.length === 0 ? (
              <Card className="p-8 rounded-2xl border border-[#E5E7EB] bg-white text-center space-y-3">
                <Building2 className="h-8 w-8 text-[#164E3B] mx-auto" />
                <h3 className="text-base font-bold text-[#202520]">No Token Bookings Yet</h3>
                <p className="text-xs text-[#6B7280] max-w-md mx-auto">
                  Explore verified PGs, hostels, and shared flats in Delhi, Noida, Bhopal, Bangalore, Mumbai, and Pune.
                </p>
                <Button asChild className="bg-[#164E3B] hover:bg-[#103C2E] text-white text-xs font-bold rounded-xl">
                  <Link href="/properties">Browse Verified Stays</Link>
                </Button>
              </Card>
            ) : (
              bookings.map((b) => (
                <Card key={b.id} className="p-5 rounded-xl border border-[#E5E7EB] bg-white space-y-3">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-xs font-bold text-[#164E3B]">{b.bookingCode}</span>
                        <Badge variant="subtle" className="text-[10px] uppercase">{b.status}</Badge>
                      </div>
                      <h3 className="font-extrabold text-base text-[#202520] mt-1">{b.property?.name}</h3>
                      <p className="text-xs text-[#6B7280]">
                        {b.property?.locality}, {b.property?.city} • Move-in: {new Date(b.moveInDate).toLocaleDateString("en-IN")}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-extrabold text-[#164E3B]">{formatINR(b.monthlyRent)}/mo</p>
                      <p className="text-[11px] text-[#6B7280]">Token: {formatINR(b.tokenAmount)}</p>
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-[#E5E7EB]">
                    {b.rentalAgreement && (
                      <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#164E3B] bg-[#E7F0E8] px-2.5 py-1 rounded-lg">
                        <FileText className="h-3 w-3" />
                        Agreement: {b.rentalAgreement.eStampSerial} ({b.rentalAgreement.status})
                      </span>
                    )}
                    {b.status !== "cancelled" && b.status !== "checked_out" && (
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handleCancelBooking(b.id)}
                        className="text-xs h-7 border-red-200 text-red-700 hover:bg-red-50 ml-auto"
                      >
                        <XCircle className="mr-1 h-3 w-3" />
                        Cancel Hold
                      </Button>
                    )}
                  </div>
                </Card>
              ))
            )}
          </div>
        )}

        {activeTab === "visits" && (
          <Card className="p-6 rounded-xl border border-[#E5E7EB] bg-white space-y-3">
            <h3 className="font-bold text-sm text-[#202520]">Your Scheduled Visits</h3>
            {visits.length === 0 ? (
              <p className="text-xs text-[#6B7280]">No visits scheduled yet. Visit any stay listing to request an in-person or video tour.</p>
            ) : (
              visits.map((v) => (
                <div key={v.id} className="p-3.5 rounded-xl bg-[#FAF9F6] border border-[#E5E7EB] text-xs flex items-center justify-between gap-3">
                  <div>
                    <p className="font-bold text-[#202520]">{v.property?.name}</p>
                    <p className="text-[#6B7280]">
                      {new Date(v.preferredDate).toLocaleDateString("en-IN")} • {v.timeSlot} ({v.visitType})
                    </p>
                  </div>
                  <Badge variant={v.status === "confirmed" ? "success" : "warning"} className="text-[10px] uppercase">
                    {v.status}
                  </Badge>
                </div>
              ))
            )}
          </Card>
        )}

        {activeTab === "tickets" && (
          <div className="space-y-4">
            {bookings.length > 0 && (
              <Card className="p-5 rounded-xl border border-[#E5E7EB] bg-white space-y-3">
                <h3 className="font-bold text-sm text-[#202520]">File New Maintenance Request</h3>
                <form onSubmit={handleCreateTicket} className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                  <select
                    value={ticketForm.bookingId}
                    onChange={(e) => setTicketForm({ ...ticketForm, bookingId: e.target.value })}
                    className="h-9 px-3 rounded-lg border border-[#E5E7EB] bg-[#FAF9F6]"
                  >
                    {bookings.map((b) => (
                      <option key={b.id} value={b.id}>
                        {b.bookingCode} — {b.property?.name}
                      </option>
                    ))}
                  </select>
                  <select
                    value={ticketForm.category}
                    onChange={(e) => setTicketForm({ ...ticketForm, category: e.target.value })}
                    className="h-9 px-3 rounded-lg border border-[#E5E7EB] bg-[#FAF9F6]"
                  >
                    <option value="wifi">Wi-Fi / Internet</option>
                    <option value="electrical">Electrical</option>
                    <option value="plumbing">Plumbing</option>
                    <option value="cleaning">Housekeeping</option>
                    <option value="appliance">Appliance</option>
                    <option value="other">Other</option>
                  </select>
                  <input
                    required
                    minLength={3}
                    value={ticketForm.title}
                    onChange={(e) => setTicketForm({ ...ticketForm, title: e.target.value })}
                    placeholder="Issue summary (e.g. Wi-Fi router dropping)"
                    className="sm:col-span-2 h-9 px-3 rounded-lg border border-[#E5E7EB] bg-[#FAF9F6]"
                  />
                  <textarea
                    required
                    minLength={10}
                    rows={2}
                    value={ticketForm.description}
                    onChange={(e) => setTicketForm({ ...ticketForm, description: e.target.value })}
                    placeholder="Describe the issue and room details..."
                    className="sm:col-span-2 p-2.5 rounded-lg border border-[#E5E7EB] bg-[#FAF9F6]"
                  />
                  <Button type="submit" disabled={submittingTicket} className="sm:col-span-2 bg-[#164E3B] text-white font-bold h-9">
                    {submittingTicket ? "Submitting..." : "Submit Service Ticket"}
                  </Button>
                </form>
              </Card>
            )}

            <Card className="p-5 rounded-xl border border-[#E5E7EB] bg-white space-y-3">
              <h3 className="font-bold text-sm text-[#202520]">Ticket History</h3>
              {tickets.length === 0 ? (
                <p className="text-xs text-[#6B7280]">No maintenance tickets filed.</p>
              ) : (
                tickets.map((t) => (
                  <div key={t.id} className="p-3.5 rounded-xl bg-[#FAF9F6] border border-[#E5E7EB] text-xs flex items-center justify-between gap-2">
                    <div>
                      <p className="font-bold text-[#202520]">{t.title}</p>
                      <p className="text-[#6B7280]">{t.property?.name} • {t.category} • {t.priority}</p>
                    </div>
                    <Badge variant="subtle" className="text-[10px] uppercase">{t.status}</Badge>
                  </div>
                ))
              )}
            </Card>
          </div>
        )}

        {activeTab === "bills" && (
          <Card className="p-5 rounded-xl border border-[#E5E7EB] bg-white space-y-3">
            <h3 className="font-bold text-sm text-[#202520]">Sub-meter Utility Bills</h3>
            {bills.length === 0 ? (
              <p className="text-xs text-[#6B7280]">No electricity sub-meter bills issued yet.</p>
            ) : (
              bills.map((bill) => (
                <div key={bill.id} className="p-3.5 rounded-xl bg-[#FAF9F6] border border-[#E5E7EB] text-xs flex items-center justify-between">
                  <div>
                    <p className="font-bold text-[#202520]">{bill.billingMonth} — {bill.property?.name}</p>
                    <p className="text-[#6B7280]">{bill.unitsConsumed} units @ ₹{bill.ratePerUnit}/unit ({bill.discomName})</p>
                  </div>
                  <div className="text-right">
                    <p className="font-extrabold text-[#164E3B]">{formatINR(bill.totalAmount)}</p>
                    <Badge variant={bill.paymentStatus === "paid" ? "success" : "warning"} className="text-[10px] uppercase">
                      {bill.paymentStatus}
                    </Badge>
                  </div>
                </div>
              ))
            )}
          </Card>
        )}
      </div>
    </div>
  );
}
