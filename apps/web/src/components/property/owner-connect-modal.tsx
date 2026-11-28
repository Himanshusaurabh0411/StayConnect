"use client";

import * as React from "react";
import { createPortal } from "react-dom";
import Image from "next/image";
import {
  X,
  Phone,
  MessageSquare,
  Calendar,
  Video,
  ShieldCheck,
  Check,
  Copy,
  Clock,
  MapPin,
  Flag,
  Download,
  CheckCircle2,
  ChevronRight,
  AlertCircle,
  ExternalLink,
  Sparkles,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { triggerToast } from "@/components/ui/toast-provider";

interface OwnerConnectModalProps {
  isOpen: boolean;
  onClose: () => void;
  defaultMode?: "unlock" | "visit";
  propertyName: string;
  propertyLocality: string;
  propertyCity: string;
  ownerName?: string;
  ownerPhone?: string;
  ownerAvatar?: string;
}

export function OwnerConnectModal({
  isOpen,
  onClose,
  defaultMode = "unlock",
  propertyName,
  propertyLocality,
  propertyCity,
  ownerName = "Rajesh Sharma",
  ownerPhone = "+91 98450 12894",
  ownerAvatar = "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=200&q=80",
}: OwnerConnectModalProps) {
  const [mounted, setMounted] = React.useState(false);
  const [mode, setMode] = React.useState<"unlock" | "visit">(defaultMode);

  React.useEffect(() => {
    setMounted(true);
  }, []);

  // Sync mode when defaultMode prop changes
  React.useEffect(() => {
    setMode(defaultMode);
  }, [defaultMode]);

  // Mode A (Unlock Contact) States: 1 = Form, 2 = OTP, 3 = Unlocked
  const [unlockStep, setUnlockStep] = React.useState<1 | 2 | 3>(1);
  const [userName, setUserName] = React.useState("");
  const [userPhone, setUserPhone] = React.useState("");
  const [userOccupation, setUserOccupation] = React.useState<"working" | "student">("working");
  const [moveInTimeline, setMoveInTimeline] = React.useState<"immediate" | "15days" | "next_month">("immediate");
  const [otpCode, setOtpCode] = React.useState("");
  const [otpError, setOtpError] = React.useState("");
  const [isCopied, setIsCopied] = React.useState(false);
  const [reportedListing, setReportedListing] = React.useState(false);
  const [isAadhaarVerified, setIsAadhaarVerified] = React.useState(false);

  // Check Aadhaar verification from localStorage
  React.useEffect(() => {
    try {
      const verified = localStorage.getItem("stayconnect_aadhaar_verified") === "true";
      setIsAadhaarVerified(verified);
      if (verified) {
        const savedName = localStorage.getItem("stayconnect_aadhaar_name");
        if (savedName) setUserName(savedName);
      }
    } catch {}
  }, [isOpen]);

  // Mode B (Schedule Visit) States: 1 = Config, 2 = Confirmed Pass
  const [visitType, setVisitType] = React.useState<"in_person" | "video">("in_person");
  const [selectedDateIndex, setSelectedDateIndex] = React.useState(0);
  const [selectedTimeSlot, setSelectedTimeSlot] = React.useState("morning");
  const [visitConfirmed, setVisitConfirmed] = React.useState(false);
  const [bookingRefId, setBookingRefId] = React.useState("");

  // Next 5 dynamic days for visit scheduling
  const next5Days = React.useMemo(() => {
    const days = [];
    const today = new Date();
    for (let i = 0; i < 5; i++) {
      const d = new Date(today);
      d.setDate(today.getDate() + i);
      days.push({
        dayName: i === 0 ? "Today" : i === 1 ? "Tomorrow" : d.toLocaleDateString("en-US", { weekday: "short" }),
        dateNum: d.getDate(),
        month: d.toLocaleDateString("en-US", { month: "short" }),
        fullDateString: d.toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" }),
      });
    }
    return days;
  }, []);

  // Time slot labels
  const timeSlots = [
    { id: "morning", label: "Morning", hours: "10:00 AM – 1:00 PM" },
    { id: "afternoon", label: "Afternoon", hours: "2:00 PM – 5:00 PM" },
    { id: "evening", label: "Evening", hours: "5:00 PM – 8:00 PM" },
  ];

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

  if (!isOpen) return null;

  // Handle Mode A Step 1 Submit
  const handleRequestOtp = (e: React.FormEvent) => {
    e.preventDefault();
    if (!userName.trim() || userPhone.trim().length < 10) return;
    setUnlockStep(2);
    setOtpError("");
  };

  // Handle Mode A Step 2 Verify OTP
  const handleVerifyOtp = (e: React.FormEvent) => {
    e.preventDefault();
    // Accept "1234" or any 4 digit code for demo testing
    if (otpCode.length === 4) {
      setUnlockStep(3);
      setOtpError("");
    } else {
      setOtpError("Please enter the 4-digit code (use demo 1234)");
    }
  };

  // Copy phone number
  const handleCopyPhone = () => {
    if (typeof window !== "undefined") {
      navigator.clipboard.writeText(ownerPhone);
      setIsCopied(true);
      triggerToast("Owner phone number copied to clipboard!", "success");
      setTimeout(() => setIsCopied(false), 2500);
    }
  };

  // Handle Mode B Submit Visit
  const handleBookVisit = (e: React.FormEvent) => {
    e.preventDefault();
    const randomId = "SC-VISIT-" + Math.floor(1000 + Math.random() * 9000);
    setBookingRefId(randomId);
    setVisitConfirmed(true);
    triggerToast("Property visit scheduled successfully!", "success");
  };

  // WhatsApp link generator
  const whatsappMessage = encodeURIComponent(
    `Hi ${ownerName}, I saw your verified listing for "${propertyName}" in ${propertyLocality} on StayConnect and would like to speak regarding move-in details.`
  );
  const whatsappUrl = `https://wa.me/919845012894?text=${whatsappMessage}`;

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
        {/* Modal Dialog with Spring Slide-Up Motion / Mobile Bottom Sheet */}
        <div
          className="relative w-full max-w-xl rounded-t-3xl sm:rounded-3xl border border-[#E2E8F0] bg-white shadow-2xl overflow-hidden z-10 animate-in fade-in slide-in-from-bottom-8 sm:zoom-in-95 duration-300 ease-spring flex flex-col max-h-[92vh] my-auto"
          onClick={(e) => e.stopPropagation()}
        >
        {/* Modal Header: Verified Owner Summary */}
        <div className="p-4 sm:p-5 border-b border-[#E2E8F0] bg-[#FAF9F6]">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="relative h-12 w-12 rounded-full overflow-hidden border-2 border-emerald-500 shadow-2xs shrink-0">
                <Image
                  src={ownerAvatar}
                  alt={ownerName}
                  fill
                  sizes="48px"
                  className="object-cover"
                />
              </div>

              <div>
                <div className="flex items-center gap-1.5">
                  <h2 className="text-base font-extrabold text-[#0F172A] tracking-[-0.02em]">
                    {ownerName}
                  </h2>
                  <span className="inline-flex items-center gap-1 rounded bg-emerald-50 px-1.5 py-0.5 text-[10px] font-extrabold text-[#059669] border border-emerald-200">
                    <ShieldCheck className="h-3 w-3 text-[#059669]" />
                    Zero Brokerage Verified
                  </span>
                </div>
                <p className="text-xs text-[#475569] font-medium mt-0.5">
                  Listing Owner since 2025 • <span className="text-[#059669] font-semibold">96% response rate</span> (Replies within 2 hrs)
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={onClose}
              className="flex h-8 w-8 items-center justify-center rounded-lg text-[#64748B] hover:text-[#0F172A] hover:bg-slate-200/60 transition-colors"
              aria-label="Close modal"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {/* Action Mode Switcher Tabs */}
          <div className="flex items-center gap-1 mt-4 p-1 bg-slate-100 rounded-xl">
            <button
              type="button"
              onClick={() => setMode("unlock")}
              className={`flex-1 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-1.5 ${
                mode === "unlock"
                  ? "bg-white text-[#0F172A] shadow-2xs"
                  : "text-[#64748B] hover:text-[#0F172A]"
              }`}
            >
              <Phone className="h-3.5 w-3.5 text-[#164E3B]" />
              <span>Unlock Phone &amp; WhatsApp</span>
            </button>

            <button
              type="button"
              onClick={() => setMode("visit")}
              className={`flex-1 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-1.5 ${
                mode === "visit"
                  ? "bg-white text-[#0F172A] shadow-2xs"
                  : "text-[#64748B] hover:text-[#0F172A]"
              }`}
            >
              <Calendar className="h-3.5 w-3.5 text-[#059669]" />
              <span>Schedule a Visit / Video Tour</span>
            </button>
          </div>
        </div>

        {/* Modal Body */}
        <div className="p-4 sm:p-6 overflow-y-auto space-y-5">
          {/* ============================================================ */}
          {/* MODE A: UNLOCK OWNER PHONE & WHATSAPP                         */}
          {/* ============================================================ */}
          {mode === "unlock" && (
            <div>
              {/* Step 1: User Profile & Move-in Details */}
              {unlockStep === 1 && (
                <form onSubmit={handleRequestOtp} className="space-y-4">
                  {isAadhaarVerified ? (
                    <div className="p-3 bg-[#E7F0E8] rounded-xl border border-[#C8DEC9] text-xs text-[#164E3B] flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <ShieldCheck className="h-4 w-4 text-[#164E3B]" />
                        <span className="font-bold">Aadhaar Verified Citizen • Fast-Track Priority Active</span>
                      </div>
                      <span className="text-[10px] bg-[#164E3B] text-white px-2 py-0.5 rounded font-extrabold">Level 2</span>
                    </div>
                  ) : (
                    <div className="p-3 bg-orange-50/70 rounded-xl border border-orange-200/70 text-xs text-[#C2410C] flex items-start gap-2">
                      <ShieldCheck className="h-4 w-4 shrink-0 text-[#164E3B] mt-0.5" />
                      <p className="leading-relaxed">
                        <strong>Spam Protection:</strong> Phone numbers are protected to prevent broker spam. Provide your details once to unlock direct calling and WhatsApp chat.
                      </p>
                    </div>
                  )}

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                    <div className="space-y-1">
                      <label className="font-bold text-[#0F172A]">Your Full Name *</label>
                      <input
                        type="text"
                        required
                        placeholder="e.g. Aryan Mehra"
                        value={userName}
                        onChange={(e) => setUserName(e.target.value)}
                        className="w-full p-2.5 rounded-xl border border-[#E2E8F0] focus:ring-1 focus:ring-[#164E3B] focus:outline-none"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="font-bold text-[#0F172A]">10-Digit Mobile Number *</label>
                      <div className="flex">
                        <span className="inline-flex items-center px-3 rounded-l-xl border border-r-0 border-[#E2E8F0] bg-slate-50 text-[#64748B] font-mono-numbers text-xs">
                          +91
                        </span>
                        <input
                          type="tel"
                          required
                          maxLength={10}
                          placeholder="98765 43210"
                          value={userPhone}
                          onChange={(e) => setUserPhone(e.target.value.replace(/\D/g, ""))}
                          className="w-full p-2.5 rounded-r-xl border border-[#E2E8F0] font-mono-numbers focus:ring-1 focus:ring-[#164E3B] focus:outline-none"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Occupation Toggle */}
                  <div className="space-y-1 text-xs">
                    <label className="font-bold text-[#0F172A]">Occupation</label>
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() => setUserOccupation("working")}
                        className={`p-2.5 rounded-xl border text-center transition-all ${
                          userOccupation === "working"
                            ? "border-[#0F172A] bg-[#0F172A] text-white font-bold"
                            : "border-[#E2E8F0] bg-white text-[#475569] hover:bg-slate-50"
                        }`}
                      >
                        Working Professional
                      </button>
                      <button
                        type="button"
                        onClick={() => setUserOccupation("student")}
                        className={`p-2.5 rounded-xl border text-center transition-all ${
                          userOccupation === "student"
                            ? "border-[#0F172A] bg-[#0F172A] text-white font-bold"
                            : "border-[#E2E8F0] bg-white text-[#475569] hover:bg-slate-50"
                        }`}
                      >
                        College Student
                      </button>
                    </div>
                  </div>

                  {/* Move-in Timeline */}
                  <div className="space-y-1 text-xs">
                    <label className="font-bold text-[#0F172A]">Expected Move-in Date</label>
                    <div className="grid grid-cols-3 gap-2">
                      {[
                        { id: "immediate", label: "Immediate" },
                        { id: "15days", label: "Within 15 Days" },
                        { id: "next_month", label: "Next Month" },
                      ].map((t) => (
                        <button
                          key={t.id}
                          type="button"
                          onClick={() => setMoveInTimeline(t.id as any)}
                          className={`p-2 rounded-xl border text-center text-xs transition-all ${
                            moveInTimeline === t.id
                              ? "border-[#164E3B] bg-[#E7F0E8] text-[#164E3B] font-bold"
                              : "border-[#E2E8F0] bg-white text-[#64748B] hover:bg-slate-50"
                          }`}
                        >
                          {t.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <Button
                    type="submit"
                    className="w-full bg-[#164E3B] hover:bg-[#103C2E] text-white font-bold text-xs py-2.5 rounded-xl shadow-xs"
                  >
                    Send Verification Code →
                  </Button>
                </form>
              )}

              {/* Step 2: Instant OTP Verification */}
              {unlockStep === 2 && (
                <form onSubmit={handleVerifyOtp} className="space-y-4">
                  <div className="text-center space-y-1">
                    <h3 className="text-base font-extrabold text-[#0F172A]">
                      Enter Verification Code
                    </h3>
                    <p className="text-xs text-[#64748B]">
                      We sent a 4-digit verification code to{" "}
                      <span className="font-bold text-[#0F172A] font-mono-numbers">
                        +91 {userPhone || "9876543210"}
                      </span>
                    </p>
                  </div>

                  {/* Demo Helper Badge */}
                  <div className="p-2.5 bg-emerald-50 rounded-xl border border-emerald-200 text-xs text-emerald-800 flex items-center justify-between">
                    <span className="flex items-center gap-1.5">
                      <Sparkles className="h-3.5 w-3.5 text-emerald-600" />
                      <span>Demo Mode Code: <strong>1234</strong></span>
                    </span>
                    <button
                      type="button"
                      onClick={() => setOtpCode("1234")}
                      className="text-xs font-bold text-[#059669] hover:underline cursor-pointer"
                    >
                      Autofill 1234
                    </button>
                  </div>

                  <div className="space-y-2">
                    <input
                      type="text"
                      maxLength={4}
                      value={otpCode}
                      onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, ""))}
                      placeholder="• • • •"
                      className="w-full text-center text-2xl font-black font-mono-numbers tracking-widest p-3 rounded-xl border border-[#E2E8F0] focus:ring-1 focus:ring-[#164E3B] focus:outline-none"
                    />
                    {otpError && (
                      <p className="text-xs text-rose-600 text-center font-medium">
                        {otpError}
                      </p>
                    )}
                  </div>

                  <Button
                    type="submit"
                    className="w-full bg-[#0F172A] hover:bg-slate-800 text-white font-bold text-xs py-2.5 rounded-xl shadow-xs"
                  >
                    Verify &amp; Unlock Contact
                  </Button>

                  <div className="text-center text-xs">
                    <button
                      type="button"
                      onClick={() => setUnlockStep(1)}
                      className="text-[#64748B] hover:text-[#0F172A] hover:underline"
                    >
                      ← Change mobile number
                    </button>
                  </div>
                </form>
              )}

              {/* Step 3: Unlocked Contact Revealed State */}
              {unlockStep === 3 && (
                <div className="space-y-4 animate-in fade-in">
                  <div className="p-3 bg-emerald-50 rounded-xl border border-emerald-200 text-xs text-[#059669] font-bold flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4 text-[#059669] shrink-0" />
                    <span>Identity Verified. Direct owner contact is now unlocked!</span>
                  </div>

                  {/* Revealed Phone Box */}
                  <div className="p-4 rounded-2xl bg-[#FAF9F6] border border-[#E2E8F0] space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-[#64748B] uppercase tracking-wider">
                        Direct Mobile Number
                      </span>
                      <span className="text-[11px] text-[#059669] font-bold flex items-center gap-1">
                        <Clock className="h-3 w-3" /> Available 8:30 AM – 9:00 PM
                      </span>
                    </div>

                    <div className="flex items-center justify-between gap-3">
                      <span className="text-xl sm:text-2xl font-black text-[#0F172A] font-mono-numbers tabular-nums tracking-tight">
                        {ownerPhone}
                      </span>
                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        onClick={handleCopyPhone}
                        className="text-xs font-bold border-[#E2E8F0] bg-white hover:bg-slate-50 text-[#0F172A]"
                      >
                        {isCopied ? (
                          <>
                            <Check className="mr-1.5 h-3.5 w-3.5 text-emerald-600" />
                            Copied!
                          </>
                        ) : (
                          <>
                            <Copy className="mr-1.5 h-3.5 w-3.5" />
                            Copy Number
                          </>
                        )}
                      </Button>
                    </div>
                  </div>

                  {/* WhatsApp Action Button */}
                  <a
                    href={whatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-[#25D366] hover:bg-[#20BA5C] text-white font-extrabold text-xs py-3 px-4 shadow-sm transition-all"
                  >
                    <MessageSquare className="h-4 w-4" />
                    <span>Chat with Rajesh on WhatsApp (Instant Reply)</span>
                    <ExternalLink className="h-3.5 w-3.5 opacity-80" />
                  </a>

                  {/* Safety Notice & Report Fake Listing */}
                  <div className="pt-2 border-t border-[#E2E8F0] flex items-center justify-between text-xs text-[#64748B]">
                    <span>Please mention you found this stay on StayConnect.</span>
                    {reportedListing ? (
                      <span className="text-rose-600 font-bold">Report logged for audit</span>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setReportedListing(true)}
                        className="text-[#64748B] hover:text-rose-600 flex items-center gap-1 hover:underline cursor-pointer"
                      >
                        <Flag className="h-3 w-3" />
                        <span>Report Broker / Fake</span>
                      </button>
                    )}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* ============================================================ */}
          {/* MODE B: SCHEDULE A PROPERTY VISIT (IN-PERSON / VIDEO)        */}
          {/* ============================================================ */}
          {mode === "visit" && (
            <div>
              {!visitConfirmed ? (
                <form onSubmit={handleBookVisit} className="space-y-4">
                  {/* Visit Format Toggle */}
                  <div className="space-y-1.5 text-xs">
                    <label className="font-bold text-[#0F172A]">Choose Visit Format</label>
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() => setVisitType("in_person")}
                        className={`p-3 rounded-xl border text-left transition-all flex items-start gap-2.5 ${
                          visitType === "in_person"
                            ? "border-[#164E3B] bg-[#E7F0E8]/50 text-[#0F172A] font-bold shadow-2xs"
                            : "border-[#E2E8F0] bg-white text-[#64748B] hover:bg-slate-50"
                        }`}
                      >
                        <MapPin className="h-4 w-4 text-[#164E3B] shrink-0 mt-0.5" />
                        <div>
                          <span className="block text-xs font-bold text-[#0F172A]">In-Person Visit</span>
                          <span className="text-[10px] text-[#64748B] font-normal">
                            Physical walk-in at property
                          </span>
                        </div>
                      </button>

                      <button
                        type="button"
                        onClick={() => setVisitType("video")}
                        className={`p-3 rounded-xl border text-left transition-all flex items-start gap-2.5 ${
                          visitType === "video"
                            ? "border-[#059669] bg-emerald-50/50 text-[#0F172A] font-bold shadow-2xs"
                            : "border-[#E2E8F0] bg-white text-[#64748B] hover:bg-slate-50"
                        }`}
                      >
                        <Video className="h-4 w-4 text-[#059669] shrink-0 mt-0.5" />
                        <div>
                          <span className="block text-xs font-bold text-[#0F172A]">WhatsApp Video Tour</span>
                          <span className="text-[10px] text-[#64748B] font-normal">
                            Live 10-min video walkthrough
                          </span>
                        </div>
                      </button>
                    </div>
                  </div>

                  {/* Horizontal 5-Day Date Picker */}
                  <div className="space-y-1.5 text-xs">
                    <label className="font-bold text-[#0F172A]">Select Date</label>
                    <div className="grid grid-cols-5 gap-1.5">
                      {next5Days.map((d, index) => (
                        <button
                          key={d.fullDateString}
                          type="button"
                          onClick={() => setSelectedDateIndex(index)}
                          className={`p-2 rounded-xl border text-center transition-all flex flex-col items-center justify-between ${
                            selectedDateIndex === index
                              ? "border-[#0F172A] bg-[#0F172A] text-white font-bold shadow-2xs"
                              : "border-[#E2E8F0] bg-[#FAF9F6] text-[#64748B] hover:text-[#0F172A] hover:bg-white"
                          }`}
                        >
                          <span className="text-[10px] font-medium">{d.dayName}</span>
                          <span className="text-base font-extrabold font-mono-numbers my-0.5">
                            {d.dateNum}
                          </span>
                          <span className="text-[10px] uppercase tracking-wider">{d.month}</span>
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* 3 Time-Slot Pills */}
                  <div className="space-y-1.5 text-xs">
                    <label className="font-bold text-[#0F172A]">Select Preferred Time Slot</label>
                    <div className="grid grid-cols-3 gap-2">
                      {timeSlots.map((slot) => (
                        <button
                          key={slot.id}
                          type="button"
                          onClick={() => setSelectedTimeSlot(slot.id)}
                          className={`p-2.5 rounded-xl border text-center transition-all ${
                            selectedTimeSlot === slot.id
                              ? "border-[#164E3B] bg-[#E7F0E8] text-[#164E3B] font-bold shadow-2xs"
                              : "border-[#E2E8F0] bg-white text-[#64748B] hover:bg-slate-50"
                          }`}
                        >
                          <span className="block text-xs font-bold text-[#0F172A]">{slot.label}</span>
                          <span className="text-[10px] text-[#64748B] block mt-0.5">{slot.hours}</span>
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Contact Number for Visit */}
                  <div className="space-y-1 text-xs">
                    <label className="font-bold text-[#0F172A]">Your Mobile Number for Gate Pass SMS</label>
                    <input
                      type="tel"
                      required
                      placeholder="e.g. +91 98765 43210"
                      defaultValue={userPhone ? `+91 ${userPhone}` : ""}
                      className="w-full p-2.5 rounded-xl border border-[#E2E8F0] font-mono-numbers text-xs focus:ring-1 focus:ring-[#164E3B] focus:outline-none"
                    />
                  </div>

                  <Button
                    type="submit"
                    className="w-full bg-[#164E3B] hover:bg-[#103C2E] text-white font-bold text-xs py-2.5 rounded-xl shadow-xs"
                  >
                    Confirm {visitType === "in_person" ? "Property Visit Pass" : "Live Video Slot"} →
                  </Button>
                </form>
              ) : (
                /* Confirmed Visit Pass Card with Animated Checkmark */
                <div className="space-y-4 animate-in fade-in zoom-in-95 duration-300">
                  <div className="p-4 rounded-2xl bg-emerald-50 border-2 border-emerald-500/80 space-y-3">
                    <div className="flex items-center justify-between pb-3 border-b border-emerald-200">
                      <div className="flex items-center gap-3">
                        <div className="h-9 w-9 rounded-full bg-emerald-100 flex items-center justify-center shrink-0">
                          <svg className="h-5 w-5 text-emerald-600" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                            <polyline points="20 6 9 17 4 12" className="animate-checkmark" />
                          </svg>
                        </div>
                        <div>
                          <span className="font-extrabold text-sm text-[#059669] block leading-tight">
                            Visit Pass Confirmed
                          </span>
                          <span className="text-[10px] text-emerald-700 font-medium">
                            SMS sent to your phone
                          </span>
                        </div>
                      </div>
                      <span className="text-[11px] font-mono-numbers font-bold text-emerald-800 bg-white px-2 py-0.5 rounded border border-emerald-300">
                        Pass #{bookingRefId}
                      </span>
                    </div>

                    <div className="space-y-2 text-xs">
                      <div className="flex justify-between">
                        <span className="text-emerald-900 font-medium">Property:</span>
                        <span className="font-bold text-[#0F172A]">{propertyName}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-emerald-900 font-medium">Format:</span>
                        <span className="font-bold text-[#0F172A]">
                          {visitType === "in_person" ? "In-Person Physical Visit" : "Live WhatsApp Video Walkthrough"}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-emerald-900 font-medium">Date &amp; Time:</span>
                        <span className="font-bold text-[#0F172A]">
                          {next5Days[selectedDateIndex].fullDateString} ({timeSlots.find(s => s.id === selectedTimeSlot)?.hours})
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-emerald-900 font-medium">Owner Contact:</span>
                        <span className="font-mono-numbers font-bold text-[#0F172A]">{ownerName} ({ownerPhone})</span>
                      </div>
                    </div>
                  </div>

                  <div className="p-3 bg-[#FAF9F6] rounded-xl border border-[#E2E8F0] text-xs text-[#475569] flex items-start gap-2">
                    <MapPin className="h-4 w-4 text-[#164E3B] shrink-0 mt-0.5" />
                    <span>
                      <strong>Address:</strong> 142/B, 4th Block Koramangala, Landmark: Near Sony World Signal, {propertyCity}.
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => alert("Visit pass added to your calendar.")}
                      className="flex-1 text-xs font-bold border-[#E2E8F0] bg-white text-[#0F172A]"
                    >
                      <Calendar className="mr-1.5 h-3.5 w-3.5 text-[#164E3B]" />
                      Add to Calendar
                    </Button>

                    <Button
                      type="button"
                      onClick={onClose}
                      className="flex-1 bg-[#0F172A] hover:bg-slate-800 text-white font-bold text-xs"
                    >
                      Done
                    </Button>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  </div>
  );

  return createPortal(modalContent, document.body);
}
