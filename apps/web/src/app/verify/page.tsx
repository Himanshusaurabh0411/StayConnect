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
import { triggerToast } from "@/components/ui/toast-provider";

export default function VerificationCenterPage() {
  const [modalOpen, setModalOpen] = React.useState(false);
  const [isVerified, setIsVerified] = React.useState(false);
  const [verifiedName, setVerifiedName] = React.useState("Himanshu Sharma");
  const [maskedUid, setMaskedUid] = React.useState("XXXXXXXX4829");
  const [verifiedDate, setVerifiedDate] = React.useState("Nov 27, 2026");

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
      } catch {}
    };

    checkState();
    window.addEventListener("stayconnect_aadhaar_updated", checkState);
    return () => window.removeEventListener("stayconnect_aadhaar_updated", checkState);
  }, []);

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

        {/* Live Aadhaar Verification Action Card */}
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
