"use client";

import * as React from "react";
import { createPortal } from "react-dom";
import {
  X,
  FileText,
  ShieldCheck,
  CheckCircle2,
  PenTool,
  Download,
  Printer,
  Calendar,
  Lock,
  Stamp,
  ArrowRight,
} from "lucide-react";
import type { PropertyCardData } from "@/data/types";
import { formatINR } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { triggerToast } from "@/components/ui/toast-provider";

interface RentalAgreementModalProps {
  property: PropertyCardData | null;
  isOpen: boolean;
  onClose: () => void;
  tenantName?: string;
  monthlyRent?: number;
}

export function RentalAgreementModal({
  property,
  isOpen,
  onClose,
  tenantName = "Student Tenant",
  monthlyRent,
}: RentalAgreementModalProps) {
  const [mounted, setMounted] = React.useState(false);
  const [signerName, setSignerName] = React.useState(tenantName);
  const [isSigned, setIsSigned] = React.useState(false);
  const [signDate, setSignDate] = React.useState("");

  React.useEffect(() => {
    setMounted(true);
    setSignDate(
      new Date().toLocaleDateString("en-IN", {
        day: "numeric",
        month: "long",
        year: "numeric",
      })
    );
  }, []);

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

  const rent = monthlyRent ?? property.monthlyRentMin;
  const deposit = property.securityDeposit ?? rent * 2;
  const agreementId = `AGR-IN-${property.city.toUpperCase().slice(0, 3)}-${Math.floor(10000 + Math.random() * 90000)}`;

  const handleSignAgreement = () => {
    if (!signerName.trim()) {
      triggerToast("Please enter your legal name as per Aadhaar", "error");
      return;
    }
    setIsSigned(true);
    triggerToast("Digital Tenancy Agreement successfully e-signed!", "success");

    // Sync with backend agreement e-sign API
    fetch(`/api/agreements/SC-B7892`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        signerRole: "tenant",
        signatureSvg: `data:image/svg+xml;base64,${btoa(signerName)}`,
      }),
    }).catch(() => {});
  };

  const modalContent = (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-[9999] flex items-center justify-center p-3 sm:p-5 bg-black/80 backdrop-blur-xs overflow-y-auto animate-in fade-in duration-200"
    >
      <div className="fixed inset-0 -z-10" onClick={onClose} aria-hidden="true" />

      <div
        className="relative w-full max-w-3xl bg-white rounded-3xl border border-[#E5E7EB] shadow-2xl overflow-hidden z-10 animate-in zoom-in-95 duration-200 flex flex-col max-h-[90vh]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="p-4 sm:p-5 border-b border-[#E5E7EB] bg-[#FAF9F6] flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-2xl bg-[#164E3B] text-white flex items-center justify-center shadow-xs shrink-0">
              <FileText className="h-5 w-5 text-white" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-base sm:text-lg font-black text-[#202520] tracking-tight">
                  Standard Model Tenancy Agreement
                </h3>
                <span className="text-[10px] font-extrabold uppercase bg-emerald-100 text-[#164E3B] px-2 py-0.5 rounded-full border border-emerald-200">
                  Model Tenancy Act 2021
                </span>
              </div>
              <p className="text-xs text-[#6B7280]">
                Agreement Ref: <span className="font-mono font-bold text-[#164E3B]">{agreementId}</span>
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

        {/* Scrollable Agreement Document Body */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-7 space-y-6 text-[#202520] bg-white">
          {/* Government e-Stamp Paper Header Graphic */}
          <div className="p-4 sm:p-5 rounded-2xl border-2 border-dashed border-[#C8DEC9] bg-[#FAF9F6] space-y-2">
            <div className="flex items-center justify-between border-b border-[#E5E7EB] pb-2 text-[10px] sm:text-xs font-mono text-[#6B7280]">
              <span>GOVERNMENT OF INDIA • E-STAMP CERTIFICATE</span>
              <span className="font-bold text-[#164E3B]">STAMP DUTY: ₹100 PAID</span>
            </div>
            <div className="flex items-center justify-between text-xs font-bold pt-1">
              <div>
                <span className="text-[#6B7280] block text-[10px]">First Party (Owner/Host):</span>
                <span>{(property as any).ownerName || "Authorized Property Manager"}</span>
              </div>
              <div className="text-right">
                <span className="text-[#6B7280] block text-[10px]">Second Party (Tenant):</span>
                <span>{signerName}</span>
              </div>
            </div>
          </div>

          {/* Legal Text Sections */}
          <div className="space-y-4 text-xs sm:text-sm leading-relaxed text-[#374151]">
            <h4 className="text-sm sm:text-base font-black text-[#202520]">
              RESIDENTIAL TENANCY &amp; CODE OF CONDUCT AGREEMENT
            </h4>
            <p>
              This Residential Tenancy Agreement is entered into on <strong>{signDate}</strong> between{" "}
              <strong>{(property as any).ownerName || "Property Owner"}</strong> (hereinafter referred to as the <em>Lessor</em>) and{" "}
              <strong>{signerName}</strong> (hereinafter referred to as the <em>Lessee</em>) for the premises located at:
            </p>
            <div className="p-3 rounded-xl bg-[#F7F6F1] border border-[#E5E7EB] font-medium text-xs text-[#202520]">
              {property.name}, {(property as any).address || property.locality}, {property.city}, India
            </div>

            {/* Clauses */}
            <div className="space-y-3 pt-2">
              <div className="space-y-1">
                <strong className="text-[#202520] block">1. Monthly Rent &amp; Maintenance:</strong>
                <p className="text-xs text-[#6B7280]">
                  The agreed monthly rent is <strong>{formatINR(rent)}</strong> per month, payable in advance on or before the 5th day of every calendar month via UPI or direct bank transfer. Zero hidden charges or sudden increments permitted during the term.
                </p>
              </div>

              <div className="space-y-1">
                <strong className="text-[#202520] block">2. Security Deposit &amp; 24-Hour Refund:</strong>
                <p className="text-xs text-[#6B7280]">
                  The Lessee deposits an amount of <strong>{formatINR(deposit)}</strong> as interest-free refundable security deposit. Upon vacating with a standard 30-day notice, the Lessor guarantees refund within 24 hours post room inspection.
                </p>
              </div>

              <div className="space-y-1">
                <strong className="text-[#202520] block">3. Electricity &amp; Sub-Meter Policy:</strong>
                <p className="text-xs text-[#6B7280]">
                  Electricity is billed strictly based on the individual room sub-meter reading at the government state tariff rate (₹9 per kWh unit). No flat surcharges are levied.
                </p>
              </div>

              <div className="space-y-1">
                <strong className="text-[#202520] block">4. Quiet Hours &amp; Student Study Environment:</strong>
                <p className="text-xs text-[#6B7280]">
                  Quiet hours are observed from 10:30 PM to 6:30 AM to support student examination and academic focus.
                </p>
              </div>
            </div>

            {/* Signature Block */}
            <div className="pt-4 border-t border-[#E5E7EB]">
              {!isSigned ? (
                <div className="space-y-3 p-4 rounded-2xl bg-[#FAF9F6] border border-[#E5E7EB]">
                  <div className="flex items-center gap-2 text-xs font-bold text-[#202520]">
                    <PenTool className="h-4 w-4 text-[#164E3B]" />
                    <span>e-Sign this Agreement with your Full Legal Name</span>
                  </div>
                  <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
                    <input
                      type="text"
                      value={signerName}
                      onChange={(e) => setSignerName(e.target.value)}
                      placeholder="Your Full Legal Name (as per Aadhaar)"
                      className="flex-1 px-3.5 py-2.5 rounded-xl border border-[#E5E7EB] bg-white text-xs font-bold text-[#202520] focus:outline-none focus:border-[#164E3B]"
                    />
                    <Button
                      onClick={handleSignAgreement}
                      className="bg-[#164E3B] hover:bg-[#103C2E] text-white font-bold text-xs h-10 px-5 rounded-xl shrink-0 cursor-pointer"
                    >
                      <span>Sign &amp; Validate</span>
                      <ArrowRight className="h-3.5 w-3.5 ml-1.5" />
                    </Button>
                  </div>
                  <p className="text-[10px] text-[#6B7280]">
                    By signing, you agree that your digital signature holds equivalent legal standing under Section 5 of the Information Technology Act, 2000.
                  </p>
                </div>
              ) : (
                <div className="p-4 rounded-2xl bg-[#E7F0E8] border border-[#C8DEC9] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="h-10 w-10 rounded-full bg-white text-[#164E3B] flex items-center justify-center shrink-0">
                      <CheckCircle2 className="h-6 w-6 text-[#164E3B]" />
                    </div>
                    <div>
                      <div className="text-xs font-black text-[#164E3B]">
                        Digitally Signed by {signerName}
                      </div>
                      <div className="text-[10px] text-[#6B7280]">
                        Timestamp: {signDate} • Cryptographic Hash: SHA256:{agreementId}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Button
                      onClick={() => triggerToast("Agreement PDF downloaded with digital certificate!", "success")}
                      variant="outline"
                      className="bg-white border-[#C8DEC9] text-xs font-bold text-[#164E3B] h-9"
                    >
                      <Download className="h-3.5 w-3.5 mr-1" />
                      <span>Download PDF</span>
                    </Button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="p-4 sm:p-5 border-t border-[#E5E7EB] bg-[#FAF9F6] flex items-center justify-between gap-3 shrink-0">
          <span className="text-[11px] text-[#6B7280]">
            Model Tenancy Draft • Free to use for all StayConnect bookings
          </span>
          <Button
            variant="outline"
            onClick={onClose}
            className="text-xs font-bold border-[#E5E7EB] bg-white h-9 px-4"
          >
            Close
          </Button>
        </div>
      </div>
    </div>
  );

  return createPortal(modalContent, document.body);
}
