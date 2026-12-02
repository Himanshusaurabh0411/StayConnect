"use client";

import * as React from "react";
import { createPortal } from "react-dom";
import Image from "next/image";
import {
  X,
  ShieldCheck,
  CheckCircle2,
  Clock,
  QrCode,
  Smartphone,
  CreditCard,
  Copy,
  Check,
  ArrowRight,
  Sparkles,
  Download,
  AlertCircle,
  Lock,
  IndianRupee,
  Calendar,
  Building,
} from "lucide-react";
import type { PropertyCardData } from "@/data/types";
import { formatINR } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { triggerToast } from "@/components/ui/toast-provider";

interface TokenPaymentModalProps {
  property: PropertyCardData | null;
  isOpen: boolean;
  onClose: () => void;
  roomType?: string;
  onSuccess?: (bookingId: string) => void;
}

export function TokenPaymentModal({
  property,
  isOpen,
  onClose,
  roomType = "Double Sharing Bed",
  onSuccess,
}: TokenPaymentModalProps) {
  const [mounted, setMounted] = React.useState(false);
  const [tokenPlan, setTokenPlan] = React.useState<"standard" | "priority">("standard");
  const [payMethod, setPayMethod] = React.useState<"upi_apps" | "qr_code" | "card">("upi_apps");
  const [selectedUpiApp, setSelectedUpiApp] = React.useState("gpay");
  const [upiIdInput, setUpiIdInput] = React.useState("");
  const [copiedUpi, setCopiedUpi] = React.useState(false);
  const [isProcessing, setIsProcessing] = React.useState(false);
  const [isPaid, setIsPaid] = React.useState(false);
  const [bookingId, setBookingId] = React.useState("");
  const [timeLeft, setTimeLeft] = React.useState(600); // 10 minutes
  const [guestName, setGuestName] = React.useState("");
  const [guestPhone, setGuestPhone] = React.useState("");

  React.useEffect(() => {
    setMounted(true);
    fetch("/api/auth/me", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (data?.authenticated && data.user) {
          setGuestName(data.user.profile?.displayName || "");
          setGuestPhone((data.user.phone || "").replace(/\D/g, "").slice(-10));
        }
      })
      .catch(() => {});
  }, []);

  // Countdown timer for session hold
  React.useEffect(() => {
    if (!isOpen || isPaid) return;
    const timer = setInterval(() => {
      setTimeLeft((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, [isOpen, isPaid]);

  // Lock scroll on open
  React.useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "unset";
    }
    return () => {
      document.body.style.overflow = "unset";
    };
  }, [isOpen]);

  if (!isOpen || !mounted || !property) return null;

  const tokenAmount = tokenPlan === "standard" ? 999 : 1999;
  const holdDuration = tokenPlan === "standard" ? "48 Hours" : "7 Days Guaranteed";

  const formatTime = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${m}:${s < 10 ? "0" : ""}${s}`;
  };

  const handleCopyUpi = () => {
    navigator.clipboard.writeText("stayconnect.escrow@icici");
    setCopiedUpi(true);
    triggerToast("UPI ID copied to clipboard!", "success");
    setTimeout(() => setCopiedUpi(false), 2000);
  };

  const handleSimulatePayment = async () => {
    const cleanPhone = guestPhone.replace(/\D/g, "").slice(-10);
    if (guestName.trim().length < 2 || cleanPhone.length !== 10) {
      triggerToast("Please enter your full name and 10-digit mobile number.", "error");
      return;
    }

    setIsProcessing(true);
    try {
      const res = await fetch("/api/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          propertyId: property.id,
          guestName: guestName.trim(),
          guestPhone: cleanPhone,
          moveInDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
          tokenAmount,
          monthlyRent: property.monthlyRentMin,
          securityDeposit: property.securityDeposit || property.monthlyRentMin * 2,
          paymentMethod: selectedUpiApp,
        }),
      });

      const data = await res.json();
      if (!res.ok || !data.booking?.bookingCode) {
        setIsProcessing(false);
        triggerToast(data.error || "Unable to reserve bed right now.", "error");
        return;
      }

      const generatedId = data.booking.bookingCode;
      setBookingId(generatedId);
      setIsProcessing(false);
      setIsPaid(true);
      triggerToast(`Token payment successful! Bed reserved (Code: ${generatedId}).`, "success");
      if (onSuccess) onSuccess(generatedId);
    } catch {
      setIsProcessing(false);
      triggerToast("Network error during booking reservation.", "error");
    }
  };

  const modalContent = (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-[9999] flex items-center justify-center p-3 sm:p-4 bg-black/75 backdrop-blur-xs overflow-y-auto animate-in fade-in duration-200"
    >
      <div className="fixed inset-0 -z-10" onClick={onClose} aria-hidden="true" />

      <div
        className="relative w-full max-w-xl bg-white rounded-3xl border border-[#E5E7EB] shadow-2xl overflow-hidden z-10 animate-in zoom-in-95 duration-200 flex flex-col max-h-[92vh]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="p-4 sm:p-5 border-b border-[#E5E7EB] bg-[#FAF9F6] flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-2xl bg-[#164E3B] text-white flex items-center justify-center shadow-xs shrink-0">
              <ShieldCheck className="h-5 w-5 text-emerald-300" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-base sm:text-lg font-black text-[#202520] tracking-tight">
                  {isPaid ? "Reservation Confirmed!" : "Lock Bed & Token Advance"}
                </h3>
                <span className="text-[10px] font-extrabold uppercase bg-emerald-100 text-[#164E3B] px-2 py-0.5 rounded-full border border-emerald-200">
                  100% Refundable
                </span>
              </div>
              <p className="text-xs text-[#6B7280]">
                {property.name} • {property.locality}, {property.city}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="h-8 w-8 rounded-full bg-slate-100 hover:bg-slate-200 text-[#202520] flex items-center justify-center transition-colors cursor-pointer shrink-0"
            aria-label="Close"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Content Body */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-5">
          {!isPaid ? (
            <>
              {/* Session Countdown Hold Bar */}
              <div className="flex items-center justify-between px-3.5 py-2.5 rounded-2xl bg-amber-50 border border-amber-200 text-amber-900 text-xs">
                <div className="flex items-center gap-2">
                  <Clock className="h-4 w-4 text-amber-600 animate-pulse" />
                  <span className="font-semibold">Bed hold reserved for your session:</span>
                </div>
                <span className="font-mono font-black text-amber-700 bg-white px-2 py-0.5 rounded-lg border border-amber-300">
                  {formatTime(timeLeft)}
                </span>
              </div>

              {/* Guest Contact Details (Auto-filled for logged-in tenants) */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-[11px] font-bold text-[#202520] block">Resident Full Name *</label>
                  <input
                    required
                    type="text"
                    value={guestName}
                    onChange={(e) => setGuestName(e.target.value)}
                    placeholder="e.g. Ananya Verma"
                    className="w-full h-9 px-3 rounded-xl border border-[#E5E7EB] bg-[#FAF9F6] text-xs font-semibold text-[#202520] focus:border-[#164E3B] focus:outline-none"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[11px] font-bold text-[#202520] block">Mobile Number (+91) *</label>
                  <input
                    required
                    type="tel"
                    maxLength={10}
                    value={guestPhone}
                    onChange={(e) => setGuestPhone(e.target.value.replace(/\D/g, ""))}
                    placeholder="10-digit mobile number"
                    className="w-full h-9 px-3 rounded-xl border border-[#E5E7EB] bg-[#FAF9F6] text-xs font-semibold text-[#202520] focus:border-[#164E3B] focus:outline-none"
                  />
                </div>
              </div>

              {/* Plan Selector (Standard ₹999 vs Priority ₹1999) */}
              <div className="space-y-2">
                <label className="text-xs font-bold text-[#202520] block">
                  Select Advance Hold Tier
                </label>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => setTokenPlan("standard")}
                    className={`p-3.5 rounded-2xl border text-left transition-all cursor-pointer ${
                      tokenPlan === "standard"
                        ? "border-[#164E3B] bg-[#E7F0E8] ring-2 ring-[#164E3B]/20"
                        : "border-[#E5E7EB] bg-[#FAF9F6] hover:bg-white"
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-[#202520]">48-Hour Hold</span>
                      <span className="text-xs font-black text-[#164E3B] font-mono">₹999</span>
                    </div>
                    <p className="text-[11px] text-[#6B7280] mt-1">
                      Holds bed during in-person visit. 100% refunded if not finalized.
                    </p>
                  </button>

                  <button
                    type="button"
                    onClick={() => setTokenPlan("priority")}
                    className={`p-3.5 rounded-2xl border text-left transition-all cursor-pointer ${
                      tokenPlan === "priority"
                        ? "border-[#164E3B] bg-[#E7F0E8] ring-2 ring-[#164E3B]/20"
                        : "border-[#E5E7EB] bg-[#FAF9F6] hover:bg-white"
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-[#202520]">7-Day Move-In</span>
                      <span className="text-xs font-black text-[#164E3B] font-mono">₹1,999</span>
                    </div>
                    <p className="text-[11px] text-[#6B7280] mt-1">
                      Guaranteed slot for long-distance movers. Adjusted in 1st month rent.
                    </p>
                  </button>
                </div>
              </div>

              {/* Payment Methods */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-[#202520]">Payment Method</span>
                  <div className="flex items-center gap-1 bg-[#F7F6F1] p-1 rounded-xl border border-[#E5E7EB]">
                    <button
                      type="button"
                      onClick={() => setPayMethod("upi_apps")}
                      className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-all ${
                        payMethod === "upi_apps" ? "bg-white shadow-xs text-[#164E3B]" : "text-[#6B7280]"
                      }`}
                    >
                      UPI Apps
                    </button>
                    <button
                      type="button"
                      onClick={() => setPayMethod("qr_code")}
                      className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-all ${
                        payMethod === "qr_code" ? "bg-white shadow-xs text-[#164E3B]" : "text-[#6B7280]"
                      }`}
                    >
                      Scan QR
                    </button>
                    <button
                      type="button"
                      onClick={() => setPayMethod("card")}
                      className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-all ${
                        payMethod === "card" ? "bg-white shadow-xs text-[#164E3B]" : "text-[#6B7280]"
                      }`}
                    >
                      NetBanking/Card
                    </button>
                  </div>
                </div>

                {payMethod === "upi_apps" && (
                  <div className="space-y-3">
                    <div className="grid grid-cols-4 gap-2">
                      {[
                        { id: "gpay", name: "Google Pay", icon: "🌐" },
                        { id: "phonepe", name: "PhonePe", icon: "🟣" },
                        { id: "paytm", name: "Paytm", icon: "🔵" },
                        { id: "cred", name: "Cred UPI", icon: "💳" },
                      ].map((app) => (
                        <button
                          key={app.id}
                          type="button"
                          onClick={() => setSelectedUpiApp(app.id)}
                          className={`p-2.5 rounded-xl border text-center transition-all cursor-pointer ${
                            selectedUpiApp === app.id
                              ? "border-[#164E3B] bg-[#E7F0E8] font-bold text-[#164E3B]"
                              : "border-[#E5E7EB] bg-[#FAF9F6] text-[#202520]"
                          }`}
                        >
                          <span className="text-xl block mb-1">{app.icon}</span>
                          <span className="text-[11px] truncate block">{app.name}</span>
                        </button>
                      ))}
                    </div>

                    <div className="relative">
                      <input
                        type="text"
                        placeholder="Or enter UPI ID (e.g., student@okaxis)"
                        value={upiIdInput}
                        onChange={(e) => setUpiIdInput(e.target.value)}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-[#E5E7EB] bg-[#FAF9F6] text-xs font-medium text-[#202520] focus:outline-none focus:border-[#164E3B]"
                      />
                    </div>
                  </div>
                )}

                {payMethod === "qr_code" && (
                  <div className="p-4 rounded-2xl bg-[#FAF9F6] border border-[#E5E7EB] flex flex-col items-center space-y-3 text-center">
                    <div className="bg-white p-3 rounded-2xl border border-[#E5E7EB] shadow-xs">
                      {/* SVG Mock QR Code */}
                      <svg
                        className="w-36 h-36 text-[#202520]"
                        viewBox="0 0 100 100"
                        fill="currentColor"
                      >
                        <rect width="28" height="28" x="8" y="8" rx="4" />
                        <rect width="16" height="16" x="14" y="14" fill="#FFFFFF" />
                        <rect width="8" height="8" x="18" y="18" />
                        <rect width="28" height="28" x="64" y="8" rx="4" />
                        <rect width="16" height="16" x="70" y="14" fill="#FFFFFF" />
                        <rect width="8" height="8" x="74" y="18" />
                        <rect width="28" height="28" x="8" y="64" rx="4" />
                        <rect width="16" height="16" x="14" y="70" fill="#FFFFFF" />
                        <rect width="8" height="8" x="18" y="74" />
                        <rect width="6" height="6" x="42" y="16" />
                        <rect width="8" height="6" x="48" y="28" />
                        <rect width="6" height="14" x="42" y="42" />
                        <rect width="14" height="6" x="52" y="52" />
                        <rect width="8" height="8" x="68" y="68" />
                        <rect width="6" height="6" x="82" y="82" />
                        <rect width="6" height="6" x="82" y="48" />
                      </svg>
                    </div>
                    <div className="text-xs">
                      <span className="font-bold text-[#202520]">Scan with any UPI app</span>
                      <p className="text-[11px] text-[#6B7280]">
                        UPI Escrow VPA: <span className="font-mono text-[#164E3B]">stayconnect.escrow@icici</span>
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={handleCopyUpi}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#C8DEC9] bg-[#E7F0E8] text-xs font-bold text-[#164E3B] hover:bg-[#d5ebd7]"
                    >
                      {copiedUpi ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                      <span>{copiedUpi ? "Copied!" : "Copy VPA ID"}</span>
                    </button>
                  </div>
                )}

                {payMethod === "card" && (
                  <div className="p-3.5 rounded-2xl bg-[#FAF9F6] border border-[#E5E7EB] space-y-2 text-xs text-[#6B7280]">
                    <div className="flex items-center gap-2 text-[#202520] font-bold">
                      <CreditCard className="h-4 w-4 text-[#164E3B]" />
                      <span>NetBanking &amp; Rupay/Visa/MasterCard</span>
                    </div>
                    <p>
                      Supports SBI, HDFC, ICICI, Axis, Kotak, and PNB accounts with instant verification and 0% surcharge.
                    </p>
                  </div>
                )}
              </div>

              {/* Escrow Trust Breakdown */}
              <div className="p-3.5 rounded-2xl bg-[#E7F0E8]/70 border border-[#C8DEC9] text-xs space-y-1.5 text-[#164E3B]">
                <div className="flex items-center gap-2 font-bold">
                  <ShieldCheck className="h-4 w-4" />
                  <span>StayConnect Escrow Guarantee</span>
                </div>
                <p className="text-[11px] leading-relaxed text-[#103C2E]">
                  Your advance is held securely in an RBI-regulated escrow account. If you visit and decide not to stay, or if specifications don&apos;t match, 100% of your ₹{tokenAmount} is credited back within 24 hours.
                </p>
              </div>
            </>
          ) : (
            /* Booking Confirmed State */
            <div className="space-y-5 text-center py-4">
              <div className="h-16 w-16 rounded-full bg-[#E7F0E8] border-2 border-[#164E3B] text-[#164E3B] flex items-center justify-center mx-auto shadow-sm">
                <CheckCircle2 className="h-9 w-9 text-[#164E3B]" />
              </div>

              <div className="space-y-1">
                <h4 className="text-xl font-black text-[#202520]">Bed Reserved Successfully!</h4>
                <p className="text-xs text-[#6B7280]">
                  Booking Ref: <span className="font-mono font-bold text-[#164E3B]">{bookingId}</span>
                </p>
              </div>

              {/* Summary Card */}
              <div className="p-4 rounded-2xl bg-[#FAF9F6] border border-[#E5E7EB] text-left text-xs space-y-2">
                <div className="flex justify-between">
                  <span className="text-[#6B7280]">Stay:</span>
                  <span className="font-bold text-[#202520]">{property.name}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#6B7280]">Room Tier:</span>
                  <span className="font-bold text-[#202520]">{roomType}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#6B7280]">Token Paid:</span>
                  <span className="font-bold text-[#164E3B]">₹{tokenAmount} (Adjustable in 1st Rent)</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#6B7280]">Hold Expiry:</span>
                  <span className="font-bold text-[#202520]">{holdDuration}</span>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row items-center gap-2 pt-2">
                <Button
                  onClick={() => triggerToast("Official booking receipt slip downloaded!", "success")}
                  variant="outline"
                  className="w-full border-[#E5E7EB] text-xs font-bold rounded-xl h-11"
                >
                  <Download className="h-4 w-4 mr-1.5" />
                  <span>Download Advance Receipt</span>
                </Button>
                <Button
                  onClick={onClose}
                  className="w-full bg-[#164E3B] hover:bg-[#103C2E] text-white text-xs font-bold rounded-xl h-11"
                >
                  <span>Done &amp; View Stay</span>
                </Button>
              </div>
            </div>
          )}
        </div>

        {/* Footer CTA */}
        {!isPaid && (
          <div className="p-4 sm:p-5 border-t border-[#E5E7EB] bg-[#FAF9F6] flex items-center justify-between gap-3 shrink-0">
            <div>
              <span className="text-[10px] text-[#6B7280] uppercase tracking-wider block">Total Payable Now</span>
              <span className="text-xl font-black text-[#164E3B] font-mono">₹{tokenAmount}</span>
            </div>

            <Button
              onClick={handleSimulatePayment}
              disabled={isProcessing}
              className="bg-[#164E3B] hover:bg-[#103C2E] text-white font-extrabold text-xs h-11 px-6 rounded-xl shadow-md cursor-pointer"
            >
              {isProcessing ? "Processing Escrow..." : `Pay ₹${tokenAmount} & Reserve Bed`}
              <ArrowRight className="h-4 w-4 ml-1.5" />
            </Button>
          </div>
        )}
      </div>
    </div>
  );

  return createPortal(modalContent, document.body);
}
