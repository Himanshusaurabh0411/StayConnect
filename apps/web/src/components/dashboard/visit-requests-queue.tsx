"use client";

import * as React from "react";
import {
  CalendarCheck,
  Video,
  MapPin,
  Clock,
  Phone,
  MessageSquare,
  CheckCircle2,
  AlertCircle,
  X,
  Calendar,
  Check,
  Building,
  User,
  GraduationCap,
  Briefcase,
  ChevronDown,
} from "lucide-react";
import { useHostDashboard, VisitRequest } from "@/context/host-dashboard-context";
import { Button } from "@/components/ui/button";

export function VisitRequestsQueue() {
  const {
    visitRequests,
    selectedPropertyId,
    confirmVisitRequest,
    rescheduleVisitRequest,
    completeVisitRequest,
  } = useHostDashboard();

  // Reschedule inline modal state
  const [rescheduleTarget, setRescheduleTarget] = React.useState<VisitRequest | null>(null);
  const [newDate, setNewDate] = React.useState("Tomorrow");
  const [newSlot, setNewSlot] = React.useState<VisitRequest["requestedSlot"]>("Morning (10 AM – 1 PM)");

  // Filter requests matching selected property
  const filteredRequests = React.useMemo(() => {
    if (selectedPropertyId === "all") return visitRequests;
    return visitRequests.filter((vr) => vr.propertyId === selectedPropertyId);
  }, [visitRequests, selectedPropertyId]);

  const handleOpenReschedule = (request: VisitRequest) => {
    setRescheduleTarget(request);
    setNewDate("Tomorrow");
    setNewSlot("Afternoon (2 PM – 5 PM)");
  };

  const handleConfirmReschedule = (e: React.FormEvent) => {
    e.preventDefault();
    if (!rescheduleTarget) return;
    rescheduleVisitRequest(rescheduleTarget.id, newDate, newSlot);
    setRescheduleTarget(null);
  };

  return (
    <div className="p-5 sm:p-6 rounded-3xl bg-white border border-[#E5E7EB] shadow-2xs space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#E5E7EB] pb-4">
        <div>
          <div className="flex items-center gap-2">
            <h3 className="text-base sm:text-lg font-black text-[#202520]">
              Tenant Visit &amp; Tour Queue
            </h3>
            <span className="text-xs font-mono font-bold bg-[#164E3B] text-white px-2 py-0.5 rounded-full">
              {filteredRequests.length}
            </span>
          </div>
          <p className="text-xs text-[#6B7280] mt-0.5">
            Review incoming requests, confirm slots, or WhatsApp instructions directly
          </p>
        </div>

        {/* Status Legend Pills */}
        <div className="flex items-center gap-2 text-[11px] font-bold">
          <span className="inline-flex items-center gap-1 text-amber-800 bg-amber-50 border border-amber-200 px-2 py-0.5 rounded-full">
            <span className="h-1.5 w-1.5 rounded-full bg-amber-500 animate-pulse" />
            Pending
          </span>
          <span className="inline-flex items-center gap-1 text-[#164E3B] bg-[#E7F0E8] border border-[#C8DEC9] px-2 py-0.5 rounded-full">
            Confirmed
          </span>
        </div>
      </div>

      {/* Requests List */}
      <div className="space-y-3">
        {filteredRequests.length > 0 ? (
          filteredRequests.map((request) => {
            const isPending = request.status === "pending";
            const isConfirmed = request.status === "confirmed";
            const isRescheduled = request.status === "rescheduled";
            const isCompleted = request.status === "completed";

            // WhatsApp link with prefilled direct confirmation message
            const waMsg = encodeURIComponent(
              `Hi ${request.tenantName}, this is regarding your ${
                request.mode === "in_person" ? "in-person visit" : "video tour"
              } request for "${request.propertyName}". Your slot is ${
                isConfirmed ? "CONFIRMED" : "scheduled"
              } for ${request.requestedDate} (${request.requestedSlot}). Looking forward to showing you around!`
            );
            const waUrl = `https://wa.me/91${request.tenantPhone}?text=${waMsg}`;

            return (
              <div
                key={request.id}
                className="p-4 sm:p-5 rounded-2xl bg-[#FAF9F6] border border-[#E5E7EB] flex flex-col lg:flex-row lg:items-center justify-between gap-4 hover:border-[#164E3B]/30 transition-colors"
              >
                {/* Left: Tenant profile & Tour Details */}
                <div className="space-y-2 min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-sm font-extrabold text-[#202520]">
                      {request.tenantName}
                    </span>

                    {/* Role Tag */}
                    <span className="inline-flex items-center gap-1 text-[10px] font-bold text-[#6B7280] bg-white border border-[#E5E7EB] px-2 py-0.5 rounded-full">
                      {request.tenantRole === "student" ? (
                        <GraduationCap className="h-3 w-3 text-[#164E3B]" />
                      ) : (
                        <Briefcase className="h-3 w-3 text-[#164E3B]" />
                      )}
                      <span>
                        {request.tenantRole === "student" ? "Student" : "Professional"}
                      </span>
                    </span>

                    {/* Tour Mode Badge */}
                    <span
                      className={`inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full border ${
                        request.mode === "in_person"
                          ? "bg-white text-[#164E3B] border-[#C8DEC9]"
                          : "bg-purple-50 text-purple-700 border-purple-200"
                      }`}
                    >
                      {request.mode === "in_person" ? (
                        <MapPin className="h-3 w-3" />
                      ) : (
                        <Video className="h-3 w-3" />
                      )}
                      <span>
                        {request.mode === "in_person" ? "In-Person Visit" : "Live Video Tour"}
                      </span>
                    </span>

                    {/* Status Pill */}
                    <span
                      className={`text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded-full ${
                        isPending
                          ? "bg-amber-100 text-amber-900 border border-amber-300"
                          : isConfirmed
                          ? "bg-[#E7F0E8] text-[#164E3B] border border-[#C8DEC9]"
                          : isRescheduled
                          ? "bg-blue-50 text-blue-700 border border-blue-200"
                          : "bg-slate-200 text-[#6B7280]"
                      }`}
                    >
                      {request.status}
                    </span>
                  </div>

                  {/* Property & Affiliation */}
                  <div className="text-xs text-[#6B7280] flex flex-wrap items-center gap-2">
                    <span className="font-semibold text-[#202520]">
                      {request.propertyName}
                    </span>
                    <span>•</span>
                    <span className="text-[#164E3B] font-bold">{request.roomType}</span>
                    <span>•</span>
                    <span>{request.collegeOrCompany}</span>
                  </div>

                  {/* Timing Slot */}
                  <div className="flex items-center gap-2 text-xs font-bold text-[#202520]">
                    <Clock className="h-3.5 w-3.5 text-[#164E3B]" />
                    <span>
                      Requested: {request.requestedDate} ({request.requestedSlot})
                    </span>
                    <span className="text-[10px] text-[#6B7280] font-normal">
                      • received {request.createdAt}
                    </span>
                  </div>
                </div>

                {/* Right: 1-Click Operational Actions */}
                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  {/* WhatsApp Quick Reply */}
                  <Button
                    asChild
                    variant="outline"
                    size="sm"
                    className="rounded-xl border-[#E5E7EB] bg-white hover:bg-[#FAF9F6] text-xs font-bold min-h-[40px] px-3 shadow-2xs"
                  >
                    <a href={waUrl} target="_blank" rel="noopener noreferrer">
                      <MessageSquare className="h-3.5 w-3.5 mr-1.5 text-emerald-600" />
                      <span>WhatsApp</span>
                    </a>
                  </Button>

                  {/* Reschedule button */}
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => handleOpenReschedule(request)}
                    className="rounded-xl border-[#E5E7EB] bg-white hover:bg-[#FAF9F6] text-xs font-bold min-h-[40px] px-3"
                  >
                    <Calendar className="h-3.5 w-3.5 mr-1 text-[#6B7280]" />
                    <span>Propose Time</span>
                  </Button>

                  {/* Confirm or Complete Slot */}
                  {isPending && (
                    <Button
                      type="button"
                      size="sm"
                      onClick={() => confirmVisitRequest(request.id)}
                      className="rounded-xl bg-[#164E3B] hover:bg-[#103C2E] text-white text-xs font-bold min-h-[40px] px-4 shadow-xs"
                    >
                      <Check className="h-3.5 w-3.5 mr-1 text-emerald-300" />
                      <span>Confirm Slot</span>
                    </Button>
                  )}

                  {isConfirmed && (
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => completeVisitRequest(request.id)}
                      className="rounded-xl border-emerald-300 bg-[#E7F0E8] text-[#164E3B] text-xs font-bold min-h-[40px] px-3.5"
                    >
                      <CheckCircle2 className="h-3.5 w-3.5 mr-1" />
                      <span>Mark Done</span>
                    </Button>
                  )}
                </div>
              </div>
            );
          })
        ) : (
          <div className="py-12 text-center space-y-2">
            <CheckCircle2 className="h-8 w-8 text-[#164E3B] mx-auto stroke-1" />
            <h4 className="text-sm font-bold text-[#202520]">No visit requests pending</h4>
            <p className="text-xs text-[#6B7280]">
              New tenant tour inquiries will appear here with instant 1-click confirmation.
            </p>
          </div>
        )}
      </div>

      {/* ── Inline Propose Alternate Slot Modal ── */}
      {rescheduleTarget && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in"
          onClick={() => setRescheduleTarget(null)}
        >
          <div
            className="w-full max-w-md bg-white rounded-3xl border border-[#E5E7EB] p-5 sm:p-6 shadow-2xl space-y-4 animate-in zoom-in-95"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-[#E5E7EB] pb-3">
              <div>
                <h4 className="text-base font-black text-[#202520]">Propose Alternate Slot</h4>
                <p className="text-xs text-[#6B7280]">For {rescheduleTarget.tenantName}</p>
              </div>
              <button
                type="button"
                onClick={() => setRescheduleTarget(null)}
                className="p-1.5 rounded-lg text-[#6B7280] hover:text-[#202520]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleConfirmReschedule} className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-[#202520]">Suggested Day</label>
                <select
                  value={newDate}
                  onChange={(e) => setNewDate(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-[#E5E7EB] text-xs font-bold text-[#202520] focus:ring-1 focus:ring-[#164E3B]"
                >
                  <option value="Today">Today</option>
                  <option value="Tomorrow">Tomorrow</option>
                  <option value="This Saturday">This Saturday</option>
                  <option value="This Sunday">This Sunday</option>
                  <option value="Next Week">Next Week</option>
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-[#202520]">Suggested Slot</label>
                <select
                  value={newSlot}
                  onChange={(e) => setNewSlot(e.target.value as any)}
                  className="w-full px-3 py-2 rounded-xl border border-[#E5E7EB] text-xs font-bold text-[#202520] focus:ring-1 focus:ring-[#164E3B]"
                >
                  <option value="Morning (10 AM – 1 PM)">Morning (10 AM – 1 PM)</option>
                  <option value="Afternoon (2 PM – 5 PM)">Afternoon (2 PM – 5 PM)</option>
                  <option value="Evening (5 PM – 8 PM)">Evening (5 PM – 8 PM)</option>
                </select>
              </div>

              <div className="flex items-center gap-2 pt-2">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setRescheduleTarget(null)}
                  className="flex-1 rounded-xl text-xs font-bold h-10"
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  className="flex-1 bg-[#164E3B] hover:bg-[#103C2E] text-white text-xs font-bold rounded-xl h-10"
                >
                  Send Proposal
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
