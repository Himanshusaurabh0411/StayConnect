"use client";

import * as React from "react";
import {
  Zap,
  IndianRupee,
  Calculator,
  QrCode,
  Share2,
  Copy,
  Check,
  Send,
  MessageSquare,
  ClipboardCheck,
  AlertCircle,
  FileText,
  Clock,
  Sparkles,
  Building,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { triggerToast } from "@/components/ui/toast-provider";

const STATE_DISCOMS = [
  { id: "mppkvvcl", name: "MPPKVVCL (Madhya Pradesh)", rate: 8.5 },
  { id: "bescom", name: "BESCOM (Bangalore / Karnataka)", rate: 8.15 },
  { id: "bses", name: "BSES Yamuna/Rajdhani (Delhi)", rate: 7.5 },
  { id: "msedcl", name: "MSEDCL (Pune / Mumbai)", rate: 9.2 },
  { id: "custom", name: "Custom Rate / Unit", rate: 9.0 },
];

export function SubmeterBillingCalculator() {
  const [activeTab, setActiveTab] = React.useState<"electricity" | "checklist">("electricity");

  // Electricity Billing Form States
  const [roomNumber, setRoomNumber] = React.useState("Room 204 (Double Sharing)");
  const [tenantName, setTenantName] = React.useState("Siddharth & Prashant");
  const [selectedDiscom, setSelectedDiscom] = React.useState("mppkvvcl");
  const [unitRate, setUnitRate] = React.useState(8.5);
  const [prevReading, setPrevReading] = React.useState(1420);
  const [currReading, setCurrReading] = React.useState(1514);
  const [occupants, setOccupants] = React.useState(2);
  const [monthName, setMonthName] = React.useState("November 2026");

  // Checklist States
  const [checklistItems, setChecklistItems] = React.useState([
    { id: "c1", item: "Geyser & Heating Coil", status: "Verified Working", condition: "good" },
    { id: "c2", item: "Ceiling Fan & Speed Regulator", status: "Verified Working", condition: "good" },
    { id: "c3", item: "Room Wall Paint & Nails", status: "No Unapproved Drilling", condition: "good" },
    { id: "c4", item: "Wooden Bedframe & Mattress", status: "Clean & Intact", condition: "good" },
    { id: "c5", item: "Door Iron Lock & Biometric Key", status: "Functional Key Handed", condition: "good" },
  ]);

  const unitsConsumed = Math.max(0, currReading - prevReading);
  const totalPowerBill = Math.round(unitsConsumed * unitRate);
  const perTenantShare = Math.round(totalPowerBill / Math.max(1, occupants));

  const handleDiscomChange = (id: string) => {
    setSelectedDiscom(id);
    const found = STATE_DISCOMS.find((d) => d.id === id);
    if (found) setUnitRate(found.rate);
  };

  const handleShareWhatsApp = () => {
    const text = encodeURIComponent(
      `*⚡ StayConnect Sub-Meter Electricity Invoice*\n\n` +
      `Room: ${roomNumber}\n` +
      `Tenant(s): ${tenantName}\n` +
      `Billing Month: ${monthName}\n` +
      `-------------------------\n` +
      `Previous Reading: ${prevReading} kWh\n` +
      `Current Reading: ${currReading} kWh\n` +
      `Units Consumed: ${unitsConsumed} units\n` +
      `Tariff Rate: ₹${unitRate}/unit\n` +
      `-------------------------\n` +
      `*Total Power Bill: ₹${totalPowerBill}*\n` +
      `*Per Person Share (${occupants} occupants): ₹${perTenantShare}*\n\n` +
      `Please clear via UPI to: stayconnect.owner@upi\n` +
      `Generated transparently on StayConnect Host Portal.`
    );
    window.open(`https://wa.me/?text=${text}`, "_blank");
    triggerToast("WhatsApp invoice formatted and opened!", "success");
  };

  return (
    <div className="rounded-3xl border border-[#E5E7EB] bg-white p-5 sm:p-7 shadow-2xs space-y-6">
      {/* Tab Switcher */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-[#E5E7EB]">
        <div>
          <h3 className="text-lg font-black text-[#202520] tracking-tight">
            Host Utility &amp; Deposit Compliance Tools
          </h3>
          <p className="text-xs text-[#6B7280]">
            Automate sub-meter electricity splitting and room condition audits to eliminate tenant disputes.
          </p>
        </div>

        <div className="inline-flex p-1 bg-[#F7F6F1] border border-[#E5E7EB] rounded-2xl self-start sm:self-auto">
          <button
            type="button"
            onClick={() => setActiveTab("electricity")}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
              activeTab === "electricity" ? "bg-white text-[#164E3B] shadow-xs" : "text-[#6B7280]"
            }`}
          >
            ⚡ Sub-Meter Billing
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("checklist")}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
              activeTab === "checklist" ? "bg-white text-[#164E3B] shadow-xs" : "text-[#6B7280]"
            }`}
          >
            📋 Move-In/Out Audit
          </button>
        </div>
      </div>

      {activeTab === "electricity" ? (
        <div className="space-y-6">
          {/* Input Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-[#202520]">Target Room &amp; Tier</label>
              <input
                type="text"
                value={roomNumber}
                onChange={(e) => setRoomNumber(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-[#E5E7EB] bg-[#FAF9F6] text-xs font-bold text-[#202520] focus:outline-none focus:border-[#164E3B]"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-[#202520]">Tenant Name(s)</label>
              <input
                type="text"
                value={tenantName}
                onChange={(e) => setTenantName(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-[#E5E7EB] bg-[#FAF9F6] text-xs font-bold text-[#202520] focus:outline-none focus:border-[#164E3B]"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-[#202520]">State DISCOM Tariff</label>
              <select
                value={selectedDiscom}
                onChange={(e) => handleDiscomChange(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-[#E5E7EB] bg-[#FAF9F6] text-xs font-bold text-[#202520] focus:outline-none focus:border-[#164E3B] cursor-pointer"
              >
                {STATE_DISCOMS.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.name} (₹{d.rate}/u)
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-[#202520]">Number of Occupants</label>
              <input
                type="number"
                min="1"
                max="6"
                value={occupants}
                onChange={(e) => setOccupants(Number(e.target.value))}
                className="w-full px-3 py-2 rounded-xl border border-[#E5E7EB] bg-[#FAF9F6] text-xs font-bold text-[#202520] focus:outline-none focus:border-[#164E3B]"
              />
            </div>
          </div>

          {/* Reading Inputs */}
          <div className="p-4 rounded-2xl bg-[#FAF9F6] border border-[#E5E7EB] grid grid-cols-1 sm:grid-cols-3 gap-4 items-center">
            <div className="space-y-1">
              <label className="text-[11px] font-bold text-[#6B7280] block">Previous Meter Reading (kWh)</label>
              <input
                type="number"
                value={prevReading}
                onChange={(e) => setPrevReading(Number(e.target.value))}
                className="w-full px-3 py-2 rounded-xl border border-[#E5E7EB] bg-white text-sm font-black font-mono text-[#202520] focus:outline-none focus:border-[#164E3B]"
              />
            </div>

            <div className="space-y-1">
              <label className="text-[11px] font-bold text-[#6B7280] block">Current Meter Reading (kWh)</label>
              <input
                type="number"
                value={currReading}
                onChange={(e) => setCurrReading(Number(e.target.value))}
                className="w-full px-3 py-2 rounded-xl border border-[#E5E7EB] bg-white text-sm font-black font-mono text-[#202520] focus:outline-none focus:border-[#164E3B]"
              />
            </div>

            <div className="space-y-1">
              <label className="text-[11px] font-bold text-[#6B7280] block">Net Units Consumed</label>
              <div className="px-3 py-2 rounded-xl bg-emerald-50 border border-emerald-200 text-sm font-black font-mono text-[#164E3B]">
                {unitsConsumed} Units (kWh)
              </div>
            </div>
          </div>

          {/* Calculation Breakdown Card */}
          <div className="p-5 rounded-2xl bg-[#E7F0E8] border border-[#C8DEC9] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <span className="text-[10px] uppercase font-extrabold tracking-wider text-[#164E3B]">
                Monthly Sub-Meter Breakdown ({monthName})
              </span>
              <div className="text-2xl sm:text-3xl font-black text-[#164E3B] font-mono">
                Total: ₹{totalPowerBill}
              </div>
              <p className="text-xs text-[#103C2E]">
                Split equally among {occupants} room occupant(s):{" "}
                <strong className="font-bold underline">₹{perTenantShare} per tenant</strong>
              </p>
            </div>

            <div className="flex items-center gap-2">
              <Button
                onClick={handleShareWhatsApp}
                className="bg-[#164E3B] hover:bg-[#103C2E] text-white text-xs font-bold rounded-xl h-10 px-5 shadow-xs cursor-pointer"
              >
                <MessageSquare className="h-4 w-4 mr-1.5" />
                <span>Send Bill on WhatsApp</span>
              </Button>
            </div>
          </div>
        </div>
      ) : (
        /* Move-In / Move-Out Inspection Audit */
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-[#202520]">
              Room Inventory &amp; Condition Checklist
            </span>
            <span className="text-[11px] font-bold text-[#164E3B] bg-[#E7F0E8] px-2.5 py-0.5 rounded-full border border-[#C8DEC9]">
              5/5 Verified Intact
            </span>
          </div>

          <div className="divide-y divide-[#E5E7EB] border border-[#E5E7EB] rounded-2xl overflow-hidden">
            {checklistItems.map((chk, idx) => (
              <div
                key={chk.id}
                className="p-3.5 sm:p-4 bg-white flex items-center justify-between gap-3 text-xs"
              >
                <div className="flex items-center gap-3">
                  <div className="h-6 w-6 rounded-full bg-[#E7F0E8] text-[#164E3B] flex items-center justify-center font-bold text-xs shrink-0">
                    {idx + 1}
                  </div>
                  <div>
                    <span className="font-bold text-[#202520] block">{chk.item}</span>
                    <span className="text-[11px] text-[#6B7280]">{chk.status}</span>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-800 bg-emerald-100 px-2.5 py-1 rounded-md">
                    <Check className="h-3 w-3" />
                    <span>Passed</span>
                  </span>
                </div>
              </div>
            ))}
          </div>

          <div className="p-3.5 rounded-2xl bg-[#FAF9F6] border border-[#E5E7EB] flex items-center justify-between text-xs text-[#6B7280]">
            <span>This checklist ensures zero-dispute deposit clearance upon 30-day move-out notice.</span>
            <Button
              size="sm"
              variant="outline"
              onClick={() => triggerToast("Move-in condition audit report PDF exported!", "success")}
              className="text-xs font-bold border-[#E5E7EB] bg-white h-8"
            >
              Export Report
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
