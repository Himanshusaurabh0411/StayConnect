"use client";

import * as React from "react";
import Link from "next/link";
import {
  ShieldCheck,
  CheckCircle2,
  Lock,
  ArrowRight,
  Fingerprint,
  FileCheck,
  Building,
  UserCheck,
  Download,
  AlertCircle,
  HelpCircle,
  Clock,
  Sparkles,
  Phone,
  Check,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { AadhaarVerificationModal } from "@/components/verification/aadhaar-verification-modal";
import { AuthPortal } from "@/components/auth/auth-portal";
import { triggerToast } from "@/components/ui/toast-provider";

export default function VerificationCenterPage() {
  const [authLoading, setAuthLoading] = React.useState(true);
  const [authUser, setAuthUser] = React.useState<{ id: string; phone: string; role: string } | null>(null);
  const [modalOpen, setModalOpen] = React.useState(false);

  React.useEffect(() => {
    const checkAuth = async () => {
      setAuthLoading(true);
      try {
        const res = await fetch("/api/auth/me", { cache: "no-store" });
        const data = await res.json();
        setAuthUser(data.authenticated && data.user ? data.user : null);
      } catch {
        setAuthUser(null);
      } finally {
        setAuthLoading(false);
      }
    };
    checkAuth();
    window.addEventListener("stayconnect_auth_updated", checkAuth);
    return () => window.removeEventListener("stayconnect_auth_updated", checkAuth);
  }, []);
  const [activeTab, setActiveTab] = React.useState<"aadhaar" | "student" | "pan">("aadhaar");

  // Aadhaar State
  const [isVerified, setIsVerified] = React.useState(false);
  const [verifiedName, setVerifiedName] = React.useState("Himanshu Sharma");
  const [maskedUid, setMaskedUid] = React.useState("XXXXXXXX4829");
  const [verifiedDate, setVerifiedDate] = React.useState("Nov 27, 2026");

  // Student ID State
  const [studentEmail, setStudentEmail] = React.useState("");
  const [collegeName, setCollegeName] = React.useState("");
  const [studentOtpStep, setStudentOtpStep] = React.useState(false);
  const [studentOtp, setStudentOtp] = React.useState("");
  const [isStudentVerified, setIsStudentVerified] = React.useState(false);
  const [studentResidentId, setStudentResidentId] = React.useState("");
  const [studentLoading, setStudentLoading] = React.useState(false);

  // PAN State
  const [panNumber, setPanNumber] = React.useState("");
  const [landlordName, setLandlordName] = React.useState("");
  const [panResult, setPanResult] = React.useState<any>(null);
  const [panLoading, setPanLoading] = React.useState(false);

  // Read verification state from localStorage
  React.useEffect(() => {
    const checkState = () => {
      try {
        const verified = localStorage.getItem("stayconnect_aadhaar_verified") === "true";
        setIsVerified(verified);
        if (verified) {
          setVerifiedName(localStorage.getItem("stayconnect_aadhaar_name") || "Student User");
          setMaskedUid(localStorage.getItem("stayconnect_aadhaar_uid") || "XXXXXXXX4829");
          setVerifiedDate(localStorage.getItem("stayconnect_aadhaar_date") || "Nov 27, 2026");
        }
        const stuVerified = localStorage.getItem("stayconnect_student_verified") === "true";
        setIsStudentVerified(stuVerified);
        if (stuVerified) {
          setStudentResidentId(localStorage.getItem("stayconnect_student_id") || "STU-849201");
        }
      } catch {}
    };

    checkState();
    window.addEventListener("stayconnect_aadhaar_updated", checkState);
    return () => window.removeEventListener("stayconnect_aadhaar_updated", checkState);
  }, []);

  // Handle Student Email Submit
  const handleStudentEmailSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!studentEmail) return;
    setStudentLoading(true);
    try {
      const res = await fetch("/api/verify/student-id", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "submit_email", email: studentEmail, collegeName })
      });
      const data = await res.json();
      if (data.success) {
        setStudentOtpStep(true);
        triggerToast("Verification code dispatched (Demo: 123456)", "success");
      } else {
        triggerToast(data.error || "Failed to submit email", "error");
      }
    } catch {
      triggerToast("Network error", "error");
    } finally {
      setStudentLoading(false);
    }
  };

  // Handle Student OTP Submit
  const handleStudentOtpSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStudentLoading(true);
    try {
      const res = await fetch("/api/verify/student-id", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "verify_otp",
          email: studentEmail,
          collegeName,
          otp: studentOtp
        })
      });
      const data = await res.json();
      if (data.success) {
        setIsStudentVerified(true);
        setStudentResidentId(data.residentId);
        try {
          localStorage.setItem("stayconnect_student_verified", "true");
          localStorage.setItem("stayconnect_student_id", data.residentId);
          localStorage.setItem("stayconnect_student_college", collegeName);
        } catch {}
        triggerToast("Student ID verified successfully!", "success");
      } else {
        triggerToast(data.error || "Incorrect OTP. Try 123456", "error");
      }
    } catch {
      triggerToast("Network error", "error");
    } finally {
      setStudentLoading(false);
    }
  };

  // Handle PAN Submit
  const handlePanSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!panNumber) return;
    setPanLoading(true);
    try {
      const res = await fetch("/api/verify/pan", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ pan: panNumber, fullName: landlordName })
      });
      const data = await res.json();
      if (data.success) {
        setPanResult(data);
        triggerToast("PAN structure & entity validated!", "success");
      } else {
        triggerToast(data.error || "Invalid PAN number", "error");
      }
    } catch {
      triggerToast("Network error", "error");
    } finally {
      setPanLoading(false);
    }
  };

  if (authLoading) {
    return (
      <div className="bg-[#F7F6F1] min-h-screen py-16 text-center text-xs text-[#6B7280]">
        Checking session...
      </div>
    );
  }

  if (!authUser) {
    return (
      <div className="bg-[#F7F6F1] min-h-screen py-12 px-4">
        <AuthPortal
          embeddedTitle="Verification Center"
          embeddedSubtitle="Sign in to verify your Aadhaar, Student ID, or Landlord PAN"
          redirectTo="/verify"
          onAuthenticated={(u) => setAuthUser(u)}
        />
      </div>
    );
  }

  return (
    <div className="bg-[#F7F6F1] min-h-screen py-10">
      <div className="container-app max-w-4xl space-y-10">
        {/* Breadcrumb Navigation */}
        <nav className="flex items-center gap-2 text-xs text-[#6B7280]">
          <Link href="/" className="hover:text-[#202520] transition-colors">
            Home
          </Link>
          <span>/</span>
          <span className="text-[#202520] font-semibold">Trust &amp; Verification Center</span>
        </nav>

        {/* Hero Banner */}
        <div className="text-center space-y-3 max-w-2xl mx-auto">
          <div className="inline-flex items-center gap-2 rounded-full bg-[#E7F0E8] border border-[#C8DEC9] px-3.5 py-1 text-xs font-extrabold text-[#164E3B]">
            <ShieldCheck className="h-4 w-4 text-[#164E3B]" />
            <span>UIDAI &amp; DPDP Act 2023 Compliant Verification</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-[#202520] tracking-tight">
            StayConnect Trust &amp; Aadhaar Verification
          </h1>
          <p className="text-sm text-[#475569] leading-relaxed">
            Eliminating broker scams, fake listings, and predatory landlords. We verify real students,
            authentic flatmates, and bona fide property owners through government registries.
          </p>
        </div>

        {/* Verification Category Tabs */}
        <div className="flex items-center justify-center gap-2 p-1.5 bg-white rounded-2xl border border-[#E5E7EB] shadow-2xs max-w-xl mx-auto">
          <button
            type="button"
            onClick={() => setActiveTab("aadhaar")}
            className={`flex-1 py-2 px-3 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
              activeTab === "aadhaar"
                ? "bg-[#164E3B] text-white shadow-2xs"
                : "text-[#6B7280] hover:text-[#202520] hover:bg-slate-50"
            }`}
          >
            <Fingerprint className="h-3.5 w-3.5" />
            <span>Aadhaar e-KYC</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("student")}
            className={`flex-1 py-2 px-3 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
              activeTab === "student"
                ? "bg-[#164E3B] text-white shadow-2xs"
                : "text-[#6B7280] hover:text-[#202520] hover:bg-slate-50"
            }`}
          >
            <ShieldCheck className="h-3.5 w-3.5" />
            <span>Student College ID</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("pan")}
            className={`flex-1 py-2 px-3 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
              activeTab === "pan"
                ? "bg-[#164E3B] text-white shadow-2xs"
                : "text-[#6B7280] hover:text-[#202520] hover:bg-slate-50"
            }`}
          >
            <FileCheck className="h-3.5 w-3.5" />
            <span>Owner PAN Audit</span>
          </button>
        </div>

        {/* ── PANEL 1: AADHAAR E-KYC ── */}
        {activeTab === "aadhaar" && (
          <div className="bg-white rounded-3xl border border-[#E5E7EB] p-6 sm:p-8 shadow-sm space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-[#E5E7EB]">
              <div className="flex items-center gap-4">
                <div className="h-12 w-12 rounded-2xl bg-[#164E3B] text-white flex items-center justify-center shadow-xs">
                  <Fingerprint className="h-6 w-6 text-[#F4A261]" />
                </div>
                <div>
                  <h2 className="text-xl font-extrabold text-[#202520] tracking-tight">
                    Aadhaar e-KYC Resident Status
                  </h2>
                  <p className="text-xs text-[#6B7280]">
                    Level 2 Citizen Identity Verification via DigiLocker / UIDAI
                  </p>
                </div>
              </div>

              {isVerified ? (
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#E7F0E8] border border-[#C8DEC9] px-3 py-1 text-xs font-extrabold text-[#164E3B]">
                  <CheckCircle2 className="h-4 w-4 text-[#164E3B]" />
                  ✓ Verified Resident
                </span>
              ) : (
                <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 border border-amber-200 px-3 py-1 text-xs font-bold text-amber-800">
                  <Clock className="h-3.5 w-3.5 text-amber-600" />
                  Action Required (Pending KYC)
                </span>
              )}
            </div>

            {/* Conditional View: Verified Card vs Unverified Call-to-Action */}
            {isVerified ? (
              <div className="space-y-6">
                {/* Official Digital Certificate */}
                <div className="relative rounded-2xl p-6 bg-gradient-to-br from-[#103C2E] via-[#164E3B] to-[#103C2E] text-white shadow-xl overflow-hidden border border-emerald-700/60">
                  <div className="flex items-start justify-between">
                    <div className="space-y-1">
                      <span className="text-[10px] font-extrabold uppercase tracking-widest text-emerald-200">
                        StayConnect Digital Trust Card
                      </span>
                      <h3 className="text-xl font-black text-white">{verifiedName}</h3>
                      <p className="text-xs text-emerald-100/90 font-mono">UID: {maskedUid}</p>
                    </div>
                    <div className="h-10 w-10 rounded-xl bg-white/10 backdrop-blur-md flex items-center justify-center border border-white/20">
                      <ShieldCheck className="h-6 w-6 text-[#F4A261]" />
                    </div>
                  </div>

                  <div className="mt-6 pt-4 border-t border-white/15 grid grid-cols-2 sm:grid-cols-3 gap-4 text-xs">
                    <div>
                      <span className="text-[10px] text-emerald-200/80 block">Status</span>
                      <span className="font-bold text-emerald-300">UIDAI Verified ✓</span>
                    </div>
                    <div>
                      <span className="text-[10px] text-emerald-200/80 block">Date of Audit</span>
                      <span className="font-bold text-white">{verifiedDate}</span>
                    </div>
                    <div>
                      <span className="text-[10px] text-emerald-200/80 block">Trust Level</span>
                      <span className="font-bold text-white">Level 2 Resident</span>
                    </div>
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                  <p className="text-xs text-[#6B7280]">
                    Your verified status is active across all listings, direct owner calls, and flatmate chats.
                  </p>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setModalOpen(true)}
                    className="text-xs border-[#E5E7EB] font-bold text-[#202520] hover:bg-[#F7F6F1]"
                  >
                    Manage Credential / Re-verify
                  </Button>
                </div>
              </div>
            ) : (
              <div className="space-y-5">
                <div className="p-4 rounded-2xl bg-[#F7F6F1] border border-[#E5E7EB] space-y-2 text-xs text-[#475569]">
                  <strong className="text-[#202520] font-bold text-sm block">
                    Why get Aadhaar Verified on StayConnect?
                  </strong>
                  <ul className="space-y-1.5 pl-4 list-disc text-xs">
                    <li><strong>Zero Broker Harassment:</strong> Owners only reply to genuine, verified students.</li>
                    <li><strong>Instant Phone Unmasking:</strong> Skip waiting for approvals to connect with owners.</li>
                    <li><strong>Flatmate Trust Badge:</strong> Find verified roommates near your college 3x faster.</li>
                    <li><strong>100% Privacy Protection:</strong> We store only masked UIDs (XXXXXXXX1234) with zero broker sharing.</li>
                  </ul>
                </div>

                <div className="flex flex-col sm:flex-row items-center gap-3">
                  <Button
                    onClick={() => setModalOpen(true)}
                    className="w-full sm:w-auto bg-[#164E3B] hover:bg-[#103C2E] text-white font-bold text-xs px-6 py-3 rounded-xl shadow-xs"
                  >
                    <Fingerprint className="mr-2 h-4 w-4 text-[#F4A261]" />
                    Verify with Aadhaar / DigiLocker (Free)
                  </Button>
                  <span className="text-xs text-[#6B7280]">Takes less than 30 seconds</span>
                </div>
              </div>
            )}
          </div>
        )}

        {/* ── PANEL 2: STUDENT COLLEGE ID VERIFICATION ── */}
        {activeTab === "student" && (
          <div className="bg-white rounded-3xl border border-[#E5E7EB] p-6 sm:p-8 shadow-sm space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-[#E5E7EB]">
              <div className="flex items-center gap-4">
                <div className="h-12 w-12 rounded-2xl bg-[#164E3B] text-white flex items-center justify-center shadow-xs">
                  <ShieldCheck className="h-6 w-6 text-[#F4A261]" />
                </div>
                <div>
                  <h2 className="text-xl font-extrabold text-[#202520] tracking-tight">
                    Student College Email &amp; ID Verification
                  </h2>
                  <p className="text-xs text-[#6B7280]">
                    Connect your .ac.in / .edu.in institutional email to unlock student discounts
                  </p>
                </div>
              </div>

              {isStudentVerified ? (
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#E7F0E8] border border-[#C8DEC9] px-3 py-1 text-xs font-extrabold text-[#164E3B]">
                  <CheckCircle2 className="h-4 w-4 text-[#164E3B]" />
                  ✓ Verified Student ({studentResidentId})
                </span>
              ) : (
                <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 border border-slate-200 px-3 py-1 text-xs font-bold text-[#6B7280]">
                  Tier 1 Student Verification
                </span>
              )}
            </div>

            {isStudentVerified ? (
              <div className="space-y-4">
                <div className="p-5 rounded-2xl bg-gradient-to-r from-emerald-900 to-[#164E3B] text-white shadow-md space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs uppercase font-extrabold text-emerald-200">
                      Verified Student Resident Badge
                    </span>
                    <span className="px-2 py-0.5 rounded bg-emerald-700/60 text-[11px] font-mono">
                      {studentResidentId}
                    </span>
                  </div>
                  <h3 className="text-lg font-bold">
                    Official Student Status Active
                  </h3>
                  <p className="text-xs text-emerald-100/90 leading-relaxed">
                    You have unlocked zero security deposit waivers with participating student PGs and priority roommate matching.
                  </p>
                </div>
              </div>
            ) : (
              <div className="space-y-5">
                {!studentOtpStep ? (
                  <form onSubmit={handleStudentEmailSubmit} className="space-y-4 max-w-lg">
                    <div className="space-y-1.5 text-xs">
                      <label className="font-bold text-[#202520]">
                        College / University Official Email Address
                      </label>
                      <input
                        type="email"
                        placeholder="e.g. rahul.sharma@manit.ac.in or student@christuniversity.in"
                        value={studentEmail}
                        onChange={(e) => setStudentEmail(e.target.value)}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-[#E5E7EB] bg-[#F7F6F1] font-bold text-xs text-[#202520] focus:outline-none focus:border-[#164E3B]"
                        required
                      />
                      <span className="text-[11px] text-[#6B7280]">
                        Supports all .ac.in, .edu.in, and official college domains.
                      </span>
                    </div>

                    <div className="space-y-1.5 text-xs">
                      <label className="font-bold text-[#202520]">College / Institute Name</label>
                      <input
                        type="text"
                        placeholder="e.g. MANIT Bhopal, Christ University, DU North Campus"
                        value={collegeName}
                        onChange={(e) => setCollegeName(e.target.value)}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-[#E5E7EB] bg-[#F7F6F1] font-bold text-xs text-[#202520] focus:outline-none focus:border-[#164E3B]"
                      />
                    </div>

                    <Button
                      type="submit"
                      disabled={studentLoading}
                      className="bg-[#164E3B] hover:bg-[#103C2E] text-white font-bold text-xs px-6 py-2.5 rounded-xl"
                    >
                      {studentLoading ? "Validating Domain..." : "Send Verification Code →"}
                    </Button>
                  </form>
                ) : (
                  <form onSubmit={handleStudentOtpSubmit} className="space-y-4 max-w-md">
                    <div className="space-y-1.5 text-xs">
                      <label className="font-bold text-[#202520]">Enter 6-Digit Email Code</label>
                      <div className="p-2.5 bg-emerald-50 rounded-xl border border-emerald-200 text-xs text-emerald-800 flex items-center justify-between">
                        <span>Demo OTP: <strong>123456</strong></span>
                        <span className="text-[10px] text-emerald-600 font-mono">Instant Test Mode</span>
                      </div>
                      <input
                        type="text"
                        maxLength={6}
                        placeholder="123456"
                        value={studentOtp}
                        onChange={(e) => setStudentOtp(e.target.value)}
                        className="w-full text-center text-lg font-mono font-bold tracking-widest py-2 rounded-xl border border-[#E5E7EB] bg-[#F7F6F1] focus:outline-none focus:border-[#164E3B]"
                      />
                    </div>

                    <div className="flex items-center gap-3">
                      <Button
                        type="submit"
                        disabled={studentLoading}
                        className="bg-[#164E3B] hover:bg-[#103C2E] text-white font-bold text-xs px-6 py-2.5 rounded-xl"
                      >
                        {studentLoading ? "Verifying..." : "Confirm Student Status"}
                      </Button>
                      <button
                        type="button"
                        onClick={() => setStudentOtpStep(false)}
                        className="text-xs text-[#6B7280] hover:text-[#202520] underline"
                      >
                        Back
                      </button>
                    </div>
                  </form>
                )}
              </div>
            )}
          </div>
        )}

        {/* ── PANEL 3: LANDLORD / PROPERTY OWNER PAN AUDIT ── */}
        {activeTab === "pan" && (
          <div className="bg-white rounded-3xl border border-[#E5E7EB] p-6 sm:p-8 shadow-sm space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-[#E5E7EB]">
              <div className="flex items-center gap-4">
                <div className="h-12 w-12 rounded-2xl bg-[#164E3B] text-white flex items-center justify-center shadow-xs">
                  <FileCheck className="h-6 w-6 text-[#F4A261]" />
                </div>
                <div>
                  <h2 className="text-xl font-extrabold text-[#202520] tracking-tight">
                    Landlord &amp; Owner PAN Card Validation
                  </h2>
                  <p className="text-xs text-[#6B7280]">
                    Income Tax Department PAN Structure &amp; Individual Titleholder Verification
                  </p>
                </div>
              </div>

              <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 border border-slate-200 px-3 py-1 text-xs font-bold text-[#6B7280]">
                Level 1 Tax Identification
              </span>
            </div>

            <div className="space-y-5">
              <form onSubmit={handlePanSubmit} className="space-y-4 max-w-lg">
                <div className="space-y-1.5 text-xs">
                  <label className="font-bold text-[#202520]">10-Character PAN Number</label>
                  <input
                    type="text"
                    maxLength={10}
                    placeholder="e.g. ABCDE1234F"
                    value={panNumber}
                    onChange={(e) => setPanNumber(e.target.value.toUpperCase())}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#E5E7EB] bg-[#F7F6F1] font-mono font-bold text-sm tracking-wider text-[#202520] focus:outline-none focus:border-[#164E3B] uppercase"
                    required
                  />
                  <span className="text-[11px] text-[#6B7280]">
                    Format: 5 letters, 4 digits, 1 letter. 4th character &apos;P&apos; verifies individual ownership.
                  </span>
                </div>

                <div className="space-y-1.5 text-xs">
                  <label className="font-bold text-[#202520]">Owner Full Name (as per PAN Card)</label>
                  <input
                    type="text"
                    placeholder="e.g. Rajesh Sharma"
                    value={landlordName}
                    onChange={(e) => setLandlordName(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#E5E7EB] bg-[#F7F6F1] font-bold text-xs text-[#202520] focus:outline-none focus:border-[#164E3B]"
                  />
                </div>

                <Button
                  type="submit"
                  disabled={panLoading}
                  className="bg-[#164E3B] hover:bg-[#103C2E] text-white font-bold text-xs px-6 py-2.5 rounded-xl"
                >
                  {panLoading ? "Validating Structure..." : "Validate PAN Entity →"}
                </Button>
              </form>

              {panResult && (
                <div className="p-4 rounded-2xl bg-[#E7F0E8] border border-[#C8DEC9] space-y-2 text-xs text-[#164E3B] animate-in fade-in">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-sm">✓ {panResult.badge}</span>
                    <span className="font-mono text-[11px] bg-white px-2 py-0.5 rounded border border-[#C8DEC9]">
                      {panResult.panMasked}
                    </span>
                  </div>
                  <p className="text-xs text-[#202520]">
                    Entity Type: <strong>{panResult.holderType}</strong>
                  </p>
                  <p className="text-[11px] text-[#475569] font-mono">
                    Token: {panResult.verificationToken}
                  </p>
                </div>
              )}
            </div>
          </div>
        )}

        {/* 4-Tier Verification Architecture */}
        <div className="space-y-5">
          <div>
            <h2 className="text-xl font-extrabold text-[#202520] tracking-tight">
              The 4-Tier StayConnect Verification Architecture
            </h2>
            <p className="text-xs text-[#6B7280] mt-1">
              Every listing, owner, and roommate goes through structured verification before receiving our Trust Badge.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Level 1 */}
            <div className="p-5 rounded-2xl bg-white border border-[#E5E7EB] shadow-2xs space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-[#164E3B] uppercase tracking-wider">
                  Level 1 • Phone Verification
                </span>
                <span className="text-[10px] font-bold text-[#164E3B] bg-[#E7F0E8] px-2 py-0.5 rounded">
                  REQUIRED
                </span>
              </div>
              <h3 className="font-extrabold text-sm text-[#202520]">OTP &amp; Mobile Number Check</h3>
              <p className="text-xs text-[#475569] leading-relaxed">
                Instant SMS one-time password check. Telemarketers and blacklisted commercial spam numbers are automatically blocked.
              </p>
            </div>

            {/* Level 2 */}
            <div className="p-5 rounded-2xl bg-white border-2 border-emerald-500/70 shadow-2xs space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-[#164E3B] uppercase tracking-wider">
                  Level 2 • Identity Verification
                </span>
                <span className="text-[10px] font-bold text-white bg-[#164E3B] px-2 py-0.5 rounded">
                  RECOMMENDED
                </span>
              </div>
              <h3 className="font-extrabold text-sm text-[#202520]">Government Aadhaar &amp; DigiLocker</h3>
              <p className="text-xs text-[#475569] leading-relaxed">
                Biometric token matching via UIDAI e-KYC. Verifies genuine citizenship, age, and name while keeping numbers securely masked.
              </p>
            </div>

            {/* Level 3 */}
            <div className="p-5 rounded-2xl bg-white border border-[#E5E7EB] shadow-2xs space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-[#164E3B] uppercase tracking-wider">
                  Level 3 • Title &amp; Utility Audit
                </span>
                <span className="text-[10px] font-bold text-[#164E3B] bg-[#E7F0E8] px-2 py-0.5 rounded">
                  OWNERS ONLY
                </span>
              </div>
              <h3 className="font-extrabold text-sm text-[#202520]">Electricity Bill &amp; Land Registry</h3>
              <p className="text-xs text-[#475569] leading-relaxed">
                Recent electricity meter bill (BESCOM/MSEDCL/Tata Power) matched to the building. Ensures the landlord is the legal owner or authorized custodian.
              </p>
            </div>

            {/* Level 4 */}
            <div className="p-5 rounded-2xl bg-white border border-[#E5E7EB] shadow-2xs space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-[#164E3B] uppercase tracking-wider">
                  Level 4 • Physical Inspection
                </span>
                <span className="text-[10px] font-bold text-[#164E3B] bg-[#E7F0E8] px-2 py-0.5 rounded">
                  IN PERSON
                </span>
              </div>
              <h3 className="font-extrabold text-sm text-[#202520]">Ground Audit &amp; Wi-Fi Speed Test</h3>
              <p className="text-xs text-[#475569] leading-relaxed">
                Field executive visits the property in person. Verifies fire safety, clean kitchen hygiene, RO water quality, and live Wi-Fi upload/download speeds.
              </p>
            </div>
          </div>
        </div>

        {/* Privacy & Compliance Section */}
        <div className="p-6 sm:p-8 rounded-3xl bg-[#E7F0E8] border border-[#C8DEC9] space-y-4">
          <div className="flex items-center gap-2 text-[#164E3B] font-bold">
            <Lock className="h-5 w-5" />
            <span className="text-base">DPDP Act 2023 Compliance &amp; Data Security Promise</span>
          </div>
          <p className="text-xs text-[#103C2E] leading-relaxed">
            In compliance with India&apos;s Digital Personal Data Protection (DPDP) Act 2023, StayConnect does not store full 12-digit Aadhaar numbers, biometric templates, or physical card scans. Only cryptographically hashed verification tokens are preserved. Your contact details remain confidential and are never sold to third-party brokers, insurance sellers, or loan agents.
          </p>
        </div>
      </div>

      {/* Aadhaar Verification Modal */}
      <AadhaarVerificationModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        onVerified={({ name, maskedUid }) => {
          setIsVerified(true);
          setVerifiedName(name);
          setMaskedUid(maskedUid);
        }}
      />
    </div>
  );
}
