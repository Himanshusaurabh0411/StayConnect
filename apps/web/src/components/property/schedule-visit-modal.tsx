"use client";

import * as React from "react";
import { createPortal } from "react-dom";
import Image from "next/image";
import {
  X,
  Calendar,
  Video,
  Clock,
  MapPin,
  ShieldCheck,
  CheckCircle2,
  ChevronRight,
  Phone,
  MessageSquare,
  Sparkles,
  User,
  ArrowRight,
  IndianRupee,
  CalendarCheck,
  Download,
} from "lucide-react";
import type { PropertyCardData } from "@/data/types";
import { formatINR, PROPERTY_TYPE_LABELS } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { triggerToast } from "@/components/ui/toast-provider";

interface ScheduleVisitModalProps {
  property: PropertyCardData | null;
  isOpen: boolean;
  onClose: () => void;
  defaultVisitType?: "in_person" | "video";
}

export function ScheduleVisitModal({
  property,
  isOpen,
  onClose,
  defaultVisitType = "in_person",
}: ScheduleVisitModalProps) {
  // Step 1 = Visit & Slot Selection, Step 2 = Contact & Confirmation
  const [step, setStep] = React.useState<1 | 2>(1);
  const [isConfirmed, setIsConfirmed] = React.useState(false);
  const [mounted, setMounted] = React.useState(false);

  React.useEffect(() => {
    setMounted(true);
  }, []);

  // Step 1 Form States
  const [visitType, setVisitType] = React.useState<"in_person" | "video">(defaultVisitType);
  const [selectedDateIndex, setSelectedDateIndex] = React.useState(0);
  const [selectedTimeSlot, setSelectedTimeSlot] = React.useState("morning");
  const [moveInTiming, setMoveInTiming] = React.useState("Immediate");

  // Step 2 Form States
  const [fullName, setFullName] = React.useState("");
  const [phoneNumber, setPhoneNumber] = React.useState("");
  const [userRole, setUserRole] = React.useState<"student" | "professional">("student");
  const [specialNote, setSpecialNote] = React.useState("");
  const [bookingRefId, setBookingRefId] = React.useState("");

  // Populate Aadhaar verified name if available
  React.useEffect(() => {
    if (!isOpen) return;
    try {
      const savedName = localStorage.getItem("stayconnect_aadhaar_name");
      if (savedName) setFullName(savedName);
      const savedPhone = localStorage.getItem("stayconnect_user_phone");
      if (savedPhone) setPhoneNumber(savedPhone);
    } catch {}
    setStep(1);
    setIsConfirmed(false);
  }, [isOpen]);

  // Handle escape key and lock scroll
  React.useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen, onClose]);

  if (!isOpen || !property) return null;

  // Next 5 dynamic date pills
  const next5Days = (() => {
    const days = [];
    const today = new Date();
    for (let i = 0; i < 5; i++) {
      const d = new Date(today);
      d.setDate(today.getDate() + i);
      const isWeekend = d.getDay() === 0 || d.getDay() === 6;
      days.push({
        label: i === 0 ? "Today" : i === 1 ? "Tomorrow" : isWeekend ? `Weekend (${d.toLocaleDateString("en-US", { weekday: "short" })})` : d.toLocaleDateString("en-US", { weekday: "short" }),
        dateStr: d.toLocaleDateString("en-US", { month: "short", day: "numeric" }),
        fullDate: d.toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric", year: "numeric" }),
      });
    }
    return days;
  })();

  const timeSlots = [
    { id: "morning", label: "Morning", hours: "10:00 AM – 1:00 PM" },
    { id: "afternoon", label: "Afternoon", hours: "2:00 PM – 5:00 PM" },
    { id: "evening", label: "Evening", hours: "5:00 PM – 8:00 PM" },
  ];

  const handleStep1Submit = (e: React.FormEvent) => {
    e.preventDefault();
    setStep(2);
  };

  const handleConfirmBooking = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName.trim() || phoneNumber.trim().length < 10) {
      triggerToast("Please provide your name and 10-digit mobile number", "info");
      return;
    }

    try {
      localStorage.setItem("stayconnect_user_phone", phoneNumber);
    } catch {}

    const ref = "SC-TOUR-" + Math.floor(100000 + Math.random() * 900000);
    setBookingRefId(ref);
    setIsConfirmed(true);
    triggerToast(`Tour confirmed! Pass ref: ${ref}`, "success");

    // Persist to backend database API
    try {
      const selectedDate = next5Days[selectedDateIndex]?.fullDate || new Date().toISOString();
      const selectedSlot = timeSlots.find((s) => s.id === selectedTimeSlot)?.hours || "Morning (10 AM - 1 PM)";

      await fetch("/api/visits", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          propertyId: property.id,
          visitorName: fullName,
          visitorPhone: phoneNumber,
          visitorRole: userRole,
          visitType,
          preferredDate: new Date().toISOString(),
          timeSlot: selectedSlot,
          notes: `Role: ${userRole}. Move-in: ${moveInTiming}. Pass: ${ref}`,
        }),
      });
    } catch (err) {
      console.warn("Tour booking API error:", err);
    }
  };

  const selectedDateObj = next5Days[selectedDateIndex] || next5Days[0];
  const selectedSlotObj = timeSlots.find((s) => s.id === selectedTimeSlot) || timeSlots[0];

  // Pricing calculations
  const rent = property.monthlyRentMin;
  const deposit = property.securityDeposit ?? rent * 2;
  const electricity = property.electricityEstimate ?? 650;
  const foodCost = property.hasFood ? property.foodCostEstimate ?? 2500 : 0;
  const estimatedAllIn = rent + electricity + foodCost;

  // WhatsApp Message
  const whatsappText = encodeURIComponent(
    `Hi! I have scheduled a ${visitType === "in_person" ? "Free In-Person Visit" : "Live Video Tour"} for "${property.name}" (${property.locality}, ${property.city}) on ${selectedDateObj.fullDate} (${selectedSlotObj.hours}).\n\nBooking Ref: ${bookingRefId || "PENDING"}\nName: ${fullName}\nRole: ${userRole === "student" ? "Student" : "Working Professional"}\nMove-in: ${moveInTiming}`
  );
  const whatsappUrl = `https://wa.me/919876543210?text=${whatsappText}`;

  if (!isOpen || !mounted) return null;

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="schedule-visit-title"
      className="fixed inset-0 z-[9999] overflow-y-auto bg-black/75 backdrop-blur-sm animate-in fade-in duration-200"
      onClick={onClose}
    >
      <div className="min-h-full w-full flex items-end sm:items-center justify-center p-0 sm:p-4 py-0 sm:py-8">
        <div
          className="relative w-full sm:max-w-xl max-h-[92vh] flex flex-col bg-white rounded-t-3xl sm:rounded-3xl border border-[#E5E7EB] shadow-2xl overflow-hidden animate-in slide-in-from-bottom-4 sm:zoom-in-95 duration-200 my-auto"
          onClick={(e) => e.stopPropagation()}
        >
        {/* Mobile Drag Indicator */}
        <div className="sm:hidden w-12 h-1.5 bg-[#E5E7EB] rounded-full mx-auto my-3 shrink-0" />

        {/* Modal Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-[#E5E7EB] bg-[#FAF9F6] shrink-0">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-[11px] font-extrabold text-[#164E3B] bg-[#E7F0E8] border border-[#C8DEC9] px-2 py-0.5 rounded-full">
                Zero Brokerage
              </span>
              <span className="text-xs text-[#6B7280]">
                {isConfirmed ? "Pass Confirmed" : `Step ${step} of 2`}
              </span>
            </div>
            <h2 id="schedule-visit-title" className="text-base sm:text-lg font-black text-[#202520] mt-0.5">
              {isConfirmed
                ? "Visit Confirmed!"
                : step === 1
                ? "Schedule a Free Tour"
                : "Confirm Your Details"}
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-xl text-[#6B7280] hover:text-[#202520] hover:bg-white transition-colors cursor-pointer min-h-[44px] min-w-[44px] flex items-center justify-center focus-visible:ring-2 focus-visible:ring-[#164E3B]"
            aria-label="Close booking modal"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Property Context Strip */}
        <div className="px-5 py-3 bg-white border-b border-[#E5E7EB] flex items-center justify-between gap-3 shrink-0">
          <div className="min-w-0">
            <h3 className="text-xs sm:text-sm font-extrabold text-[#202520] truncate">
              {property.name}
            </h3>
            <p className="text-[11px] text-[#6B7280] flex items-center gap-1 mt-0.5 truncate">
              <MapPin className="h-3 w-3 text-[#164E3B] shrink-0" />
              <span>{property.locality}, {property.city}</span>
            </p>
          </div>
          <div className="text-right shrink-0">
            <div className="text-sm font-black text-[#164E3B] font-mono">
              {formatINR(rent)}
              <span className="text-[10px] text-[#6B7280] font-sans font-medium"> /mo</span>
            </div>
            <div className="text-[10px] text-[#6B7280]">₹{deposit} deposit</div>
          </div>
        </div>

        {/* Modal Scrollable Content */}
        <div className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-5">
          {!isConfirmed ? (
            step === 1 ? (
              /* ── STEP 1: Tour Type, Date Pills, Time Slot, True Cost ── */
              <form onSubmit={handleStep1Submit} className="space-y-5">
                {/* 1. In-Person vs Video Tour Switcher */}
                <div className="space-y-2">
                  <label className="text-xs font-bold text-[#202520] uppercase tracking-wider">
                    Select Tour Format
                  </label>
                  <div className="grid grid-cols-2 gap-2.5">
                    <button
                      type="button"
                      onClick={() => setVisitType("in_person")}
                      className={`p-3 rounded-2xl border text-left transition-all active:scale-[0.98] cursor-pointer ${
                        visitType === "in_person"
                          ? "border-[#164E3B] bg-[#E7F0E8] ring-2 ring-[#164E3B]/20 text-[#164E3B]"
                          : "border-[#E5E7EB] bg-white hover:bg-[#FAF9F6] text-[#202520]"
                      }`}
                    >
                      <div className="flex items-center gap-2 font-bold text-xs">
                        <MapPin className="h-4 w-4" />
                        <span>In-Person Visit</span>
                      </div>
                      <p className="text-[11px] text-[#6B7280] mt-1">
                        Meet the owner, check rooms &amp; verify Wi-Fi on-site.
                      </p>
                    </button>

                    <button
                      type="button"
                      onClick={() => setVisitType("video")}
                      className={`p-3 rounded-2xl border text-left transition-all active:scale-[0.98] cursor-pointer ${
                        visitType === "video"
                          ? "border-[#164E3B] bg-[#E7F0E8] ring-2 ring-[#164E3B]/20 text-[#164E3B]"
                          : "border-[#E5E7EB] bg-white hover:bg-[#FAF9F6] text-[#202520]"
                      }`}
                    >
                      <div className="flex items-center gap-2 font-bold text-xs">
                        <Video className="h-4 w-4" />
                        <span>Live Video Tour</span>
                      </div>
                      <p className="text-[11px] text-[#6B7280] mt-1">
                        15-min guided video call from your home or hostel.
                      </p>
                    </button>
                  </div>
                </div>

                {/* 2. Date Selection Pills */}
                <div className="space-y-2">
                  <label className="text-xs font-bold text-[#202520] uppercase tracking-wider flex items-center justify-between">
                    <span>Select Date</span>
                    <span className="text-[11px] text-[#164E3B] font-semibold lowercase">
                      Free rescheduling
                    </span>
                  </label>
                  <div className="grid grid-cols-3 sm:grid-cols-5 gap-2">
                    {next5Days.map((d, idx) => (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => setSelectedDateIndex(idx)}
                        className={`p-2.5 rounded-2xl border text-center transition-all cursor-pointer min-h-[44px] flex flex-col justify-center items-center ${
                          selectedDateIndex === idx
                            ? "border-[#164E3B] bg-[#164E3B] text-white shadow-xs"
                            : "border-[#E5E7EB] bg-[#FAF9F6] hover:bg-white text-[#202520]"
                        }`}
                      >
                        <div className="text-[11px] font-extrabold truncate w-full">
                          {d.label}
                        </div>
                        <div
                          className={`text-[10px] mt-0.5 font-mono ${
                            selectedDateIndex === idx ? "text-emerald-100" : "text-[#6B7280]"
                          }`}
                        >
                          {d.dateStr}
                        </div>
                      </button>
                    ))}
                  </div>
                </div>

                {/* 3. Time Slot */}
                <div className="space-y-2">
                  <label className="text-xs font-bold text-[#202520] uppercase tracking-wider">
                    Preferred Time Window
                  </label>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                    {timeSlots.map((slot) => (
                      <button
                        key={slot.id}
                        type="button"
                        onClick={() => setSelectedTimeSlot(slot.id)}
                        className={`p-3 rounded-2xl border text-left transition-all cursor-pointer min-h-[44px] ${
                          selectedTimeSlot === slot.id
                            ? "border-[#164E3B] bg-[#E7F0E8] text-[#164E3B] ring-1 ring-[#164E3B]"
                            : "border-[#E5E7EB] bg-white hover:bg-[#FAF9F6] text-[#202520]"
                        }`}
                      >
                        <div className="text-xs font-extrabold">{slot.label}</div>
                        <div className="text-[10px] text-[#6B7280] font-mono mt-0.5">
                          {slot.hours}
                        </div>
                      </button>
                    ))}
                  </div>
                </div>

                {/* 4. Move-in Timing & True Cost Summary */}
                <div className="p-3.5 rounded-2xl bg-[#FAF9F6] border border-[#E5E7EB] space-y-2.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-bold text-[#6B7280]">Target Move-In:</span>
                    <select
                      value={moveInTiming}
                      onChange={(e) => setMoveInTiming(e.target.value)}
                      className="bg-white border border-[#E5E7EB] px-2.5 py-1 rounded-xl text-xs font-bold text-[#202520] focus:ring-1 focus:ring-[#164E3B]"
                    >
                      <option value="Immediate">Immediate Move-In</option>
                      <option value="Within 7 Days">Within 7 Days</option>
                      <option value="Within 15 Days">Within 15 Days</option>
                      <option value="Next Month">Next Month</option>
                    </select>
                  </div>

                  <div className="pt-2 border-t border-[#E5E7EB] flex items-center justify-between text-xs font-bold text-[#164E3B]">
                    <span>Estimated All-In Monthly Cost:</span>
                    <span className="font-mono text-sm font-black">
                      {formatINR(estimatedAllIn)} /mo
                    </span>
                  </div>
                </div>

                {/* Next Step CTA */}
                <Button
                  type="submit"
                  className="w-full bg-[#164E3B] hover:bg-[#103C2E] text-white text-xs font-bold rounded-xl h-11 justify-center shadow-xs cursor-pointer min-h-[44px]"
                >
                  <span>Continue to Confirmation</span>
                  <ChevronRight className="h-4 w-4 ml-1" />
                </Button>
              </form>
            ) : (
              /* ── STEP 2: Contact Form & Final Confirmation ── */
              <form onSubmit={handleConfirmBooking} className="space-y-4">
                {/* Schedule Summary Banner */}
                <div className="p-3.5 rounded-2xl bg-[#E7F0E8] border border-[#C8DEC9] text-xs text-[#164E3B] flex items-center justify-between">
                  <div>
                    <span className="font-extrabold block">
                      {visitType === "in_person" ? "📍 In-Person Visit" : "📹 Live Video Tour"}
                    </span>
                    <span className="text-[11px] text-[#164E3B]/80 font-mono">
                      {selectedDateObj.fullDate} • {selectedSlotObj.hours}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setStep(1)}
                    className="text-xs font-bold underline cursor-pointer"
                  >
                    Edit
                  </button>
                </div>

                {/* Role Switcher Pill */}
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-[#202520] uppercase tracking-wider">
                    I am a
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => setUserRole("student")}
                      className={`p-2.5 rounded-xl border text-xs font-bold transition-all cursor-pointer min-h-[44px] ${
                        userRole === "student"
                          ? "bg-[#164E3B] text-white border-[#164E3B]"
                          : "bg-white text-[#202520] border-[#E5E7EB]"
                      }`}
                    >
                      🎓 Student / Scholar
                    </button>
                    <button
                      type="button"
                      onClick={() => setUserRole("professional")}
                      className={`p-2.5 rounded-xl border text-xs font-bold transition-all cursor-pointer min-h-[44px] ${
                        userRole === "professional"
                          ? "bg-[#164E3B] text-white border-[#164E3B]"
                          : "bg-white text-[#202520] border-[#E5E7EB]"
                      }`}
                    >
                      💼 Working Professional
                    </button>
                  </div>
                </div>

                {/* Name Input */}
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-[#202520]">
                    Full Name <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="Enter your full name"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#E5E7EB] text-xs font-bold text-[#202520] focus:ring-2 focus:ring-[#164E3B] focus:outline-none min-h-[44px]"
                  />
                </div>

                {/* Mobile / WhatsApp Input */}
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-[#202520]">
                    Phone / WhatsApp Number <span className="text-red-500">*</span>
                  </label>
                  <div className="flex items-center rounded-xl border border-[#E5E7EB] overflow-hidden focus-within:ring-2 focus-within:ring-[#164E3B]">
                    <span className="px-3 py-2.5 bg-[#FAF9F6] text-xs font-extrabold text-[#6B7280] border-r border-[#E5E7EB] select-none">
                      +91
                    </span>
                    <input
                      type="tel"
                      required
                      maxLength={10}
                      placeholder="10-digit mobile number"
                      value={phoneNumber}
                      onChange={(e) => setPhoneNumber(e.target.value.replace(/\D/g, ""))}
                      className="w-full px-3 py-2.5 text-xs font-bold text-[#202520] focus:outline-none min-h-[44px]"
                    />
                  </div>
                  <p className="text-[10px] text-[#6B7280]">
                    Owner will send landmark directions &amp; gate pass over WhatsApp.
                  </p>
                </div>

                {/* Optional Note */}
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-[#202520]">
                    Message for Owner (Optional)
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Bringing car parking / need pure veg food"
                    value={specialNote}
                    onChange={(e) => setSpecialNote(e.target.value)}
                    className="w-full px-3.5 py-2 rounded-xl border border-[#E5E7EB] text-xs text-[#202520] focus:ring-1 focus:ring-[#164E3B] focus:outline-none"
                  />
                </div>

                {/* Action Buttons: Back + Confirm */}
                <div className="flex items-center gap-2 pt-2">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setStep(1)}
                    className="flex-1 rounded-xl border-[#E5E7EB] text-xs font-bold h-11 min-h-[44px]"
                  >
                    Back
                  </Button>
                  <Button
                    type="submit"
                    className="flex-2 bg-[#164E3B] hover:bg-[#103C2E] text-white text-xs font-bold rounded-xl h-11 justify-center shadow-xs min-h-[44px]"
                  >
                    <CheckCircle2 className="h-4 w-4 mr-1.5" />
                    <span>Confirm &amp; Get Pass</span>
                  </Button>
                </div>
              </form>
            )
          ) : (
            /* ── STEP 3: Instant Confirmation State (Pass card + WhatsApp CTA) ── */
            <div className="space-y-5 animate-in zoom-in-95 duration-200">
              {/* Pass Card */}
              <div className="p-5 rounded-3xl bg-[#FAF9F6] border-2 border-dashed border-[#C8DEC9] space-y-4">
                <div className="flex items-center justify-between border-b border-[#E5E7EB] pb-3">
                  <div className="flex items-center gap-2 text-xs font-extrabold text-[#164E3B]">
                    <CheckCircle2 className="h-5 w-5 text-[#164E3B]" />
                    <span>Property Tour Pass</span>
                  </div>
                  <span className="text-xs font-mono font-bold text-[#6B7280]">
                    {bookingRefId}
                  </span>
                </div>

                <div className="space-y-2 text-xs">
                  <div>
                    <div className="text-[10px] text-[#6B7280] uppercase tracking-wider font-semibold">
                      Property
                    </div>
                    <div className="text-sm font-extrabold text-[#202520]">
                      {property.name}
                    </div>
                    <div className="text-[11px] text-[#6B7280]">
                      {property.locality}, {property.city}
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2 pt-2 border-t border-[#E5E7EB]">
                    <div>
                      <div className="text-[10px] text-[#6B7280] uppercase tracking-wider font-semibold">
                        Scheduled Slot
                      </div>
                      <div className="text-xs font-bold text-[#202520]">
                        {selectedDateObj.fullDate}
                      </div>
                      <div className="text-[11px] text-[#164E3B] font-semibold">
                        {selectedSlotObj.hours}
                      </div>
                    </div>

                    <div>
                      <div className="text-[10px] text-[#6B7280] uppercase tracking-wider font-semibold">
                        Visitor
                      </div>
                      <div className="text-xs font-bold text-[#202520]">
                        {fullName}
                      </div>
                      <div className="text-[11px] text-[#6B7280] font-mono">
                        +91 {phoneNumber}
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Action Buttons: WhatsApp Message + Done */}
              <div className="space-y-2">
                <Button
                  asChild
                  className="w-full bg-[#164E3B] hover:bg-[#103C2E] text-white text-xs font-bold rounded-xl h-12 justify-center shadow-md min-h-[44px]"
                >
                  <a href={whatsappUrl} target="_blank" rel="noopener noreferrer">
                    <MessageSquare className="h-4 w-4 mr-2 text-emerald-300" />
                    <span>Message Owner on WhatsApp</span>
                  </a>
                </Button>

                <Button
                  type="button"
                  variant="outline"
                  onClick={onClose}
                  className="w-full border-[#E5E7EB] text-xs font-bold rounded-xl h-11 min-h-[44px]"
                >
                  Done &amp; Close Pass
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
