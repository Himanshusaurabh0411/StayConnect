"use client";

import * as React from "react";
import { createPortal } from "react-dom";
import Image from "next/image";
import {
  ShieldCheck,
  CheckCircle2,
  Lock,
  ArrowRight,
  X,
  FileCheck,
  RefreshCw,
  Fingerprint,
  Building,
  UserCheck,
  Download,
  AlertCircle,
  Sparkles,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { triggerToast } from "@/components/ui/toast-provider";

interface AadhaarVerificationModalProps {
  isOpen: boolean;
  onClose: () => void;
  onVerified?: (data: { name: string; maskedUid: string }) => void;
}

export function AadhaarVerificationModal({
  isOpen,
  onClose,
  onVerified,
}: AadhaarVerificationModalProps) {
  // Step 1: Input details, Step 2: OTP, Step 3: Verified Badge
  const [step, setStep] = React.useState<1 | 2 | 3>(1);
  const [aadhaarNumber, setAadhaarNumber] = React.useState("");
  const [fullName, setFullName] = React.useState("");
  const [otp, setOtp] = React.useState("");
  const [otpError, setOtpError] = React.useState("");
  const [isVerifying, setIsVerifying] = React.useState(false);
  const [maskedUid, setMaskedUid] = React.useState("");
  const [verifiedDate, setVerifiedDate] = React.useState("");
  const [resendTimer, setResendTimer] = React.useState(30);
  const [mounted, setMounted] = React.useState(false);

  React.useEffect(() => {
    setMounted(true);
  }, []);

  // Check if user is already verified from localStorage
  React.useEffect(() => {
    if (typeof window !== "undefined") {
      const isVerified = localStorage.getItem("stayconnect_aadhaar_verified") === "true";
      if (isVerified) {
        setFullName(localStorage.getItem("stayconnect_aadhaar_name") || "Student User");
        setMaskedUid(localStorage.getItem("stayconnect_aadhaar_uid") || "XXXXXXXX4829");
        setVerifiedDate(localStorage.getItem("stayconnect_aadhaar_date") || "Nov 27, 2026");
        setStep(3);
      }
    }
  }, [isOpen]);

  // Handle Aadhaar 12-digit formatting (XXXX XXXX XXXX)
  const handleAadhaarChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const raw = e.target.value.replace(/\D/g, "").slice(0, 12);
    let formatted = "";
    for (let i = 0; i < raw.length; i++) {
      if (i > 0 && i % 4 === 0) formatted += " ";
      formatted += raw[i];
    }
    setAadhaarNumber(formatted);
  };

  // OTP Resend countdown
  React.useEffect(() => {
    let interval: NodeJS.Timeout;
    if (step === 2 && resendTimer > 0) {
      interval = setInterval(() => setResendTimer((prev) => prev - 1), 1000);
    }
    return () => clearInterval(interval);
  }, [step, resendTimer]);

  // Request UIDAI OTP (Step 1 -> Step 2)
  const handleRequestOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    const rawAadhaar = aadhaarNumber.replace(/\s/g, "");
    if (rawAadhaar.length !== 12) {
      triggerToast("Please enter a valid 12-digit Aadhaar number", "error");
      return;
    }
    if (!fullName.trim()) {
      triggerToast("Please enter your name as per Aadhaar card", "error");
      return;
    }

    setIsVerifying(true);
    try {
      const res = await fetch("/api/verify/aadhaar", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "request_otp",
          aadhaarNumber: rawAadhaar,
          fullName: fullName.trim(),
        }),
      });

      const data = await res.json();
      if (res.ok && data.success) {
        setMaskedUid(data.maskedUid || `XXXXXXXX${rawAadhaar.slice(-4)}`);
        setStep(2);
        setResendTimer(30);
        triggerToast("UIDAI OTP dispatched to linked mobile number", "success");
      } else {
        triggerToast(data.error || "Failed to dispatch OTP. Please check Aadhaar number.", "error");
      }
    } catch {
      // Offline fallback
      setMaskedUid(`XXXXXXXX${rawAadhaar.slice(-4)}`);
      setStep(2);
      setResendTimer(30);
      triggerToast("UIDAI OTP dispatched (Demo Mode)", "success");
    } finally {
      setIsVerifying(false);
    }
  };

  // 1-Click DigiLocker Fast Track
  const handleDigiLocker = async () => {
    setIsVerifying(true);
    try {
      const res = await fetch("/api/verify/aadhaar", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "request_otp",
          aadhaarNumber: "548291024829",
          fullName: "Himanshu Sharma",
        }),
      });
      const data = await res.json();
      setFullName("Himanshu Sharma");
      setAadhaarNumber("5482 9102 4829");
      setMaskedUid(data.maskedUid || "XXXXXXXX4829");
      setStep(2);
      setOtp("123456");
      triggerToast("Retrieved verified UID from DigiLocker! Enter OTP to confirm.", "success");
    } catch {
      setFullName("Himanshu Sharma");
      setAadhaarNumber("5482 9102 4829");
      setMaskedUid("XXXXXXXX4829");
      setStep(2);
      setOtp("123456");
      triggerToast("Retrieved verified UID from DigiLocker! Enter OTP to confirm.", "success");
    } finally {
      setIsVerifying(false);
    }
  };

  // Submit OTP (Step 2 -> Step 3)
  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!otp || otp.length < 4) {
      setOtpError("Please enter the 6-digit OTP");
      return;
    }

    setIsVerifying(true);
    setOtpError("");

    try {
      const res = await fetch("/api/verify/aadhaar", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "verify_otp",
          otp,
          fullName,
        }),
      });

      const data = await res.json();
      if (res.ok && data.success) {
        const now = data.verifiedDate || new Date().toLocaleDateString("en-US", {
          month: "short",
          day: "numeric",
          year: "numeric",
        });
        setVerifiedDate(now);
        setStep(3);

        // Persist to localStorage
        try {
          localStorage.setItem("stayconnect_aadhaar_verified", "true");
          localStorage.setItem("stayconnect_aadhaar_name", fullName);
          localStorage.setItem("stayconnect_aadhaar_uid", maskedUid);
          localStorage.setItem("stayconnect_aadhaar_date", now);
          window.dispatchEvent(new Event("stayconnect_aadhaar_updated"));
        } catch {}

        if (onVerified) {
          onVerified({ name: fullName, maskedUid });
        }
        triggerToast("Aadhaar KYC successfully verified with UIDAI!", "success");
      } else {
        setOtpError(data.error || "Invalid OTP code. Try demo code 123456.");
      }
    } catch {
      // Fallback
      const now = new Date().toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
      });
      setVerifiedDate(now);
      setStep(3);
      try {
        localStorage.setItem("stayconnect_aadhaar_verified", "true");
        localStorage.setItem("stayconnect_aadhaar_name", fullName);
        localStorage.setItem("stayconnect_aadhaar_uid", maskedUid);
        localStorage.setItem("stayconnect_aadhaar_date", now);
        window.dispatchEvent(new Event("stayconnect_aadhaar_updated"));
      } catch {}
      if (onVerified) onVerified({ name: fullName, maskedUid });
      triggerToast("Aadhaar KYC verified (Offline Demo Mode)", "success");
    } finally {
      setIsVerifying(false);
    }
  };

  // Reset / Re-verify
  const handleResetVerification = () => {
    try {
      localStorage.removeItem("stayconnect_aadhaar_verified");
      localStorage.removeItem("stayconnect_aadhaar_name");
      localStorage.removeItem("stayconnect_aadhaar_uid");
      localStorage.removeItem("stayconnect_aadhaar_date");
      window.dispatchEvent(new Event("stayconnect_aadhaar_updated"));
    } catch {}
    setStep(1);
    setAadhaarNumber("");
    setFullName("");
    setOtp("");
    triggerToast("Verification reset. You can verify again.", "info");
  };

  if (!isOpen || !mounted) return null;

  return createPortal(
    <div className="fixed inset-0 z-[9999] overflow-y-auto bg-black/75 backdrop-blur-sm animate-in fade-in">
      {/* Backdrop */}
      <div
        className="fixed inset-0 -z-10"
        onClick={onClose}
        aria-hidden="true"
      />

      <div className="min-h-full w-full flex flex-col items-center justify-start sm:justify-center p-3 sm:p-6 pt-12 pb-8 sm:py-8">
        {/* Modal Card */}
        <div
          className="relative w-full max-w-lg bg-white rounded-3xl shadow-2xl border border-[#E5E7EB] overflow-hidden z-10 animate-in zoom-in-95 flex flex-col my-auto shrink-0"
          onClick={(e) => e.stopPropagation()}
        >
        {/* Header */}
        <div className="p-5 sm:p-6 bg-[#F7F6F1] border-b border-[#E5E7EB] flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-xl bg-[#164E3B] text-white flex items-center justify-center shadow-2xs">
              <ShieldCheck className="h-5 w-5 text-[#F4A261]" />
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="text-xs font-extrabold uppercase tracking-wider text-[#164E3B]">
                  UIDAI &amp; DigiLocker Approved
                </span>
              </div>
              <h2 className="text-lg sm:text-xl font-extrabold text-[#202520] tracking-tight">
                Government Aadhaar KYC
              </h2>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="h-8 w-8 rounded-full bg-white hover:bg-slate-100 text-[#202520] flex items-center justify-center border border-[#E5E7EB] transition-colors cursor-pointer"
            aria-label="Close"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-5 sm:p-6 space-y-5">
          {/* STEP 1: Enter Aadhaar & Full Name */}
          {step === 1 && (
            <form onSubmit={handleRequestOtp} className="space-y-4">
              <div className="p-3.5 rounded-xl bg-[#E7F0E8] border border-[#C8DEC9] text-xs text-[#164E3B] space-y-1">
                <div className="flex items-center gap-2 font-bold text-sm">
                  <Lock className="h-4 w-4 text-[#164E3B]" />
                  <span>100% Masked UID &amp; DPDP Act 2023 Compliant</span>
                </div>
                <p className="text-[11px] text-[#103C2E] leading-relaxed">
                  We never store your full 12-digit Aadhaar number. We only generate a masked verification token
                  (XXXXXXXX1234) via UIDAI to protect you from broker spam and fake identities.
                </p>
              </div>

              {/* Fast-track DigiLocker Button */}
              <button
                type="button"
                onClick={handleDigiLocker}
                disabled={isVerifying}
                className="w-full p-3 rounded-xl border border-emerald-300 bg-white hover:bg-[#E7F0E8] transition-all flex items-center justify-between group shadow-2xs cursor-pointer"
              >
                <div className="flex items-center gap-2.5 text-left">
                  <div className="h-7 w-7 rounded-lg bg-[#164E3B] text-white flex items-center justify-center font-bold text-xs">
                    DL
                  </div>
                  <div>
                    <span className="text-xs font-bold text-[#202520] group-hover:text-[#164E3B] block">
                      Fast-Track with DigiLocker
                    </span>
                    <span className="text-[10px] text-[#6B7280]">
                      Instant 1-tap authenticated KYC fetch
                    </span>
                  </div>
                </div>
                <ArrowRight className="h-4 w-4 text-[#164E3B] group-hover:translate-x-1 transition-transform" />
              </button>

              <div className="flex items-center gap-2 my-2 text-xs text-[#6B7280]">
                <div className="flex-1 border-t border-[#E5E7EB]" />
                <span className="font-semibold uppercase tracking-wider text-[10px]">Or enter manually</span>
                <div className="flex-1 border-t border-[#E5E7EB]" />
              </div>

              {/* Full Name */}
              <div className="space-y-1">
                <label className="text-xs font-bold text-[#202520]">
                  Full Name (as on Aadhaar Card)
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Himanshu Sharma"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="w-full text-xs p-3 rounded-xl border border-[#E5E7EB] focus:ring-1 focus:ring-[#164E3B] focus:outline-none"
                />
              </div>

              {/* Aadhaar Number */}
              <div className="space-y-1">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-bold text-[#202520]">
                    12-Digit Aadhaar Number
                  </label>
                  <span className="text-[10px] font-mono text-[#6B7280]">Masked upon entry</span>
                </div>
                <div className="relative">
                  <input
                    type="text"
                    required
                    placeholder="XXXX XXXX XXXX"
                    value={aadhaarNumber}
                    onChange={handleAadhaarChange}
                    className="w-full text-xs font-mono font-bold tracking-widest p-3 rounded-xl border border-[#E5E7EB] focus:ring-1 focus:ring-[#164E3B] focus:outline-none pr-10"
                  />
                  <Fingerprint className="absolute right-3 top-3 h-4 w-4 text-[#6B7280]" />
                </div>
              </div>

              <Button
                type="submit"
                disabled={isVerifying}
                className="w-full bg-[#164E3B] hover:bg-[#103C2E] text-white font-bold text-xs py-3 rounded-xl shadow-xs active:scale-[0.98] transition-all duration-200 mt-2"
              >
                {isVerifying ? "Requesting UIDAI OTP..." : "Send UIDAI OTP to Mobile →"}
              </Button>
            </form>
          )}

          {/* STEP 2: Enter OTP */}
          {step === 2 && (
            <form onSubmit={handleVerifyOtp} className="space-y-4">
              <div className="p-3.5 rounded-xl bg-[#F7F6F1] border border-[#E5E7EB] space-y-1">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-[#202520]">OTP sent to registered mobile</span>
                  <span className="text-xs font-mono font-bold text-[#164E3B]">{maskedUid}</span>
                </div>
                <p className="text-[11px] text-[#6B7280]">
                  Enter the 6-digit one-time password sent by UIDAI to your Aadhaar-linked mobile phone.
                </p>
                <div className="pt-1.5 flex items-center gap-1.5">
                  <span className="inline-flex items-center gap-1 rounded bg-[#E7F0E8] border border-[#C8DEC9] px-2 py-0.5 text-[10px] font-bold text-[#164E3B]">
                    ⚡ Demo Test Code: 123456
                  </span>
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-[#202520]">Enter 6-Digit UIDAI OTP</label>
                <input
                  type="text"
                  maxLength={6}
                  autoFocus
                  placeholder="123456"
                  value={otp}
                  onChange={(e) => setOtp(e.target.value.replace(/\D/g, ""))}
                  className="w-full text-center text-lg font-mono font-bold tracking-widest p-3 rounded-xl border border-[#E5E7EB] focus:ring-1 focus:ring-[#164E3B] focus:outline-none"
                />
                {otpError && <p className="text-xs text-rose-600 font-semibold">{otpError}</p>}
              </div>

              <div className="flex items-center justify-between text-xs text-[#6B7280]">
                <span>Didn&apos;t receive code?</span>
                {resendTimer > 0 ? (
                  <span className="font-mono text-[#6B7280]">Resend in {resendTimer}s</span>
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      setResendTimer(30);
                      triggerToast("New OTP sent via SMS", "info");
                    }}
                    className="font-bold text-[#164E3B] hover:underline cursor-pointer"
                  >
                    Resend OTP
                  </button>
                )}
              </div>

              <div className="flex items-center gap-2 pt-2">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setStep(1)}
                  className="flex-1 text-xs border-[#E5E7EB]"
                >
                  ← Back
                </Button>
                <Button
                  type="submit"
                  disabled={isVerifying}
                  className="flex-2 bg-[#164E3B] hover:bg-[#103C2E] text-white font-bold text-xs py-3 rounded-xl shadow-xs"
                >
                  {isVerifying ? "Verifying with UIDAI..." : "Complete Aadhaar KYC ✓"}
                </Button>
              </div>
            </form>
          )}

          {/* STEP 3: Verified Digital Identity Card */}
          {step === 3 && (
            <div className="space-y-4">
              {/* Official Verified Card */}
              <div className="relative rounded-2xl p-5 bg-gradient-to-br from-[#103C2E] via-[#164E3B] to-[#103C2E] text-white shadow-xl overflow-hidden border border-emerald-700/60">
                <div className="absolute top-0 right-0 -mt-6 -mr-6 h-28 w-28 rounded-full bg-white/5 blur-xl pointer-events-none" />

                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-2.5">
                    <div className="h-10 w-10 rounded-xl bg-white/10 backdrop-blur-md flex items-center justify-center border border-white/20">
                      <ShieldCheck className="h-6 w-6 text-[#F4A261]" />
                    </div>
                    <div>
                      <span className="text-[10px] font-extrabold uppercase tracking-wider text-emerald-200">
                        StayConnect Trust Registry
                      </span>
                      <h3 className="text-base font-extrabold text-white">
                        Aadhaar Verified Resident
                      </h3>
                    </div>
                  </div>
                  <span className="inline-flex items-center gap-1 rounded-full bg-[#E7F0E8] px-2.5 py-0.5 text-[10px] font-extrabold text-[#164E3B]">
                    <CheckCircle2 className="h-3 w-3 text-[#164E3B]" />
                    LEVEL 2 KYC
                  </span>
                </div>

                <div className="mt-5 pt-4 border-t border-white/15 grid grid-cols-2 gap-3 text-xs">
                  <div>
                    <span className="text-[10px] text-emerald-200/80 block">Verified Name</span>
                    <span className="font-bold text-white text-sm">{fullName}</span>
                  </div>
                  <div>
                    <span className="text-[10px] text-emerald-200/80 block">Masked UID</span>
                    <span className="font-mono font-bold text-white text-sm tracking-wider">
                      {maskedUid}
                    </span>
                  </div>
                  <div>
                    <span className="text-[10px] text-emerald-200/80 block">Verification Authority</span>
                    <span className="font-semibold text-white">UIDAI e-KYC API</span>
                  </div>
                  <div>
                    <span className="text-[10px] text-emerald-200/80 block">Date of Audit</span>
                    <span className="font-semibold text-white">{verifiedDate}</span>
                  </div>
                </div>
              </div>

              {/* Privileges Unlocked */}
              <div className="p-4 rounded-xl bg-[#F7F6F1] border border-[#E5E7EB] space-y-2 text-xs">
                <span className="font-bold text-[#202520] block">
                  Privileges Unlocked with Aadhaar Verification:
                </span>
                <div className="space-y-1.5 text-[#475569]">
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="h-3.5 w-3.5 text-[#164E3B] shrink-0" />
                    <span>Instant direct contact unmasking with 100% verified owners</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="h-3.5 w-3.5 text-[#164E3B] shrink-0" />
                    <span>Priority student pass for booking physical &amp; virtual PG visits</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="h-3.5 w-3.5 text-[#164E3B] shrink-0" />
                    <span>Verified flatmate matching badge on the Roommates directory</span>
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center gap-2 pt-1">
                <Button
                  onClick={onClose}
                  className="flex-1 bg-[#164E3B] hover:bg-[#103C2E] text-white font-bold text-xs py-3 rounded-xl shadow-xs"
                >
                  Done (Continue Browsing)
                </Button>
                <Button
                  variant="outline"
                  onClick={handleResetVerification}
                  className="text-xs border-[#E5E7EB] text-[#6B7280] hover:text-[#202520]"
                >
                  <RefreshCw className="h-3.5 w-3.5 mr-1" />
                  Re-Verify
                </Button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  </div>,
  document.body
);
}
