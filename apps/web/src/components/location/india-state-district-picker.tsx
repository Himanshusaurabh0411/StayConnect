"use client";

import * as React from "react";
import { createPortal } from "react-dom";
import { useRouter } from "next/navigation";
import {
  MapPin,
  X,
  Search,
  Check,
  Building,
  GraduationCap,
  Sparkles,
  ChevronRight,
  Filter
} from "lucide-react";
import { INDIA_STATES_AND_DISTRICTS, StateDistrictData } from "@/data/india-states-districts";
import { Button } from "@/components/ui/button";

interface IndiaStateDistrictPickerProps {
  isOpen: boolean;
  onClose: () => void;
  onSelect?: (state: string, district: string) => void;
  onSelectDistrict?: (state: string, district: string) => void;
}

export function IndiaStateDistrictPicker({
  isOpen,
  onClose,
  onSelect,
  onSelectDistrict
}: IndiaStateDistrictPickerProps) {
  const router = useRouter();
  const [mounted, setMounted] = React.useState(false);
  const [selectedState, setSelectedState] = React.useState<StateDistrictData>(
    INDIA_STATES_AND_DISTRICTS.find((s) => s.state === "Madhya Pradesh") || INDIA_STATES_AND_DISTRICTS[0]
  );
  const [districtSearch, setDistrictSearch] = React.useState("");
  const [stateSearch, setStateSearch] = React.useState("");

  React.useEffect(() => {
    setMounted(true);
  }, []);

  // Close on ESC and lock body scroll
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

  if (!isOpen || !mounted) return null;

  // Filter states
  const filteredStates = INDIA_STATES_AND_DISTRICTS.filter((s) =>
    s.state.toLowerCase().includes(stateSearch.toLowerCase().trim())
  );

  // Filter districts of selected state
  const filteredDistricts = selectedState.districts.filter((d) =>
    d.toLowerCase().includes(districtSearch.toLowerCase().trim())
  );

  const handleDistrictClick = (district: string) => {
    if (onSelectDistrict) {
      onSelectDistrict(selectedState.state, district);
    } else if (onSelect) {
      onSelect(selectedState.state, district);
    } else {
      const lower = district.toLowerCase();
      if (lower === "noida" || lower === "gautam buddha nagar") {
        router.push("/properties?city=noida");
      } else if (lower.includes("delhi")) {
        router.push("/properties?city=delhi");
      } else {
        router.push(`/properties?q=${encodeURIComponent(district)}`);
      }
    }
    onClose();
  };

  const modalContent = (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="india-navigator-title"
      className="fixed inset-0 z-[9999] overflow-y-auto bg-black/80 backdrop-blur-sm animate-in fade-in duration-200"
    >
      {/* Backdrop click area */}
      <div
        className="fixed inset-0 -z-10"
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Centering wrapper preventing top clipping on all viewports, especially Safari with toolbars */}
      <div className="min-h-full w-full flex flex-col items-center justify-start sm:justify-center p-3 sm:p-6 pt-12 pb-8 sm:py-8">
        {/* Modal Container */}
        <div
          className="relative w-full max-w-3xl rounded-3xl border border-[#E5E7EB] bg-white shadow-2xl overflow-hidden z-10 animate-in fade-in zoom-in-95 duration-200 ease-spring flex flex-col max-h-[80vh] sm:max-h-[85vh] my-auto shrink-0"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Header */}
          <div className="p-4 sm:p-5 border-b border-[#E5E7EB] bg-[#FAF9F6] flex items-center justify-between shrink-0">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-2xl bg-[#164E3B] text-white flex items-center justify-center shadow-xs shrink-0">
                <span className="text-lg">🇮🇳</span>
              </div>
              <div>
                <h2 id="india-navigator-title" className="text-base sm:text-lg font-black text-[#202520] tracking-tight">
                  All India State &amp; District Navigator
                </h2>
                <p className="text-xs text-[#6B7280]">
                  Explore verified student stays &amp; PGs across all 28 States and 8 Union Territories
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

          {/* 2-Column Split: Left = States/UTs, Right = Districts & Student Hubs */}
          <div className="grid grid-cols-1 md:grid-cols-12 flex-1 overflow-hidden divide-y md:divide-y-0 md:divide-x divide-[#E5E7EB] min-h-0">
            {/* Left Column (5 cols): 36 States & UTs List */}
            <div className="md:col-span-5 flex flex-col p-3 sm:p-4 bg-[#F7F6F1] max-h-[260px] md:max-h-none overflow-hidden">
              {/* State Search Bar */}
              <div className="relative mb-3 shrink-0">
                <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-[#6B7280]" />
                <input
                  type="text"
                  placeholder="Search state or UT..."
                  value={stateSearch}
                  onChange={(e) => setStateSearch(e.target.value)}
                  className="w-full pl-8 pr-3 py-1.5 rounded-xl border border-[#E5E7EB] bg-white text-xs font-semibold text-[#202520] focus:outline-none focus:border-[#164E3B]"
                />
              </div>

              {/* States Scroll List */}
              <div className="flex-1 overflow-y-auto space-y-1 pr-1 scrollbar-hide">
                {filteredStates.map((s) => {
                  const isSelected = selectedState.state === s.state;
                  return (
                    <button
                      key={s.state}
                      type="button"
                      onClick={() => {
                        setSelectedState(s);
                        setDistrictSearch("");
                      }}
                      className={`w-full text-left p-2.5 rounded-xl text-xs transition-all flex items-center justify-between cursor-pointer ${
                        isSelected
                          ? "bg-[#164E3B] text-white font-bold shadow-xs"
                          : "bg-white hover:bg-white/80 text-[#202520] border border-[#E5E7EB]"
                      }`}
                    >
                      <div className="truncate">
                        <span className="block truncate">{s.state}</span>
                        <span className={`text-[10px] ${isSelected ? "text-emerald-200" : "text-[#6B7280]"}`}>
                          {s.districts.length} districts • {s.capital}
                        </span>
                      </div>
                      <ChevronRight className={`h-3.5 w-3.5 shrink-0 ${isSelected ? "text-white" : "text-[#9CA3AF]"}`} />
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Right Column (7 cols): Districts for Selected State */}
            <div className="md:col-span-7 flex flex-col p-4 sm:p-5 bg-white overflow-hidden min-h-0">
              {/* Header info of selected state */}
              <div className="pb-3 border-b border-[#E5E7EB] space-y-1 shrink-0">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-extrabold uppercase tracking-wider text-[#164E3B]">
                    {selectedState.type === "state" ? "State" : "Union Territory"} • {selectedState.districts.length} Districts
                  </span>
                  <span className="text-xs font-mono font-bold text-[#6B7280]">
                    Capital: {selectedState.capital}
                  </span>
                </div>
                <h3 className="text-lg font-black text-[#202520]">{selectedState.state}</h3>

                {/* Popular student hubs in this state */}
                {selectedState.popularStudentHubs && selectedState.popularStudentHubs.length > 0 && (
                  <div className="pt-1 flex flex-wrap items-center gap-1.5 text-[11px]">
                    <span className="text-[#6B7280] font-medium">Top Student Hubs:</span>
                    {selectedState.popularStudentHubs.map((hub) => (
                      <span
                        key={hub}
                        className="bg-[#E7F0E8] text-[#164E3B] px-2 py-0.5 rounded-md font-bold border border-[#C8DEC9]"
                      >
                        {hub}
                      </span>
                    ))}
                  </div>
                )}
              </div>

              {/* District Search input */}
              <div className="relative my-3 shrink-0">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-[#6B7280]" />
                <input
                  type="text"
                  placeholder={`Search among ${selectedState.districts.length} districts in ${selectedState.state}...`}
                  value={districtSearch}
                  onChange={(e) => setDistrictSearch(e.target.value)}
                  className="w-full pl-9 pr-3 py-2 rounded-xl border border-[#E5E7EB] bg-[#F7F6F1] text-xs font-semibold text-[#202520] focus:outline-none focus:border-[#164E3B]"
                />
              </div>

              {/* Districts Grid */}
              <div className="flex-1 overflow-y-auto pr-1">
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {filteredDistricts.map((district) => (
                    <button
                      key={district}
                      type="button"
                      onClick={() => handleDistrictClick(district)}
                      className="p-2.5 rounded-xl border border-[#E5E7EB] bg-[#FAF9F6] hover:bg-[#E7F0E8] hover:border-[#164E3B] hover:text-[#164E3B] text-xs font-semibold text-[#202520] transition-all text-left flex items-center justify-between cursor-pointer active-press"
                    >
                      <span className="truncate">{district}</span>
                      <MapPin className="h-3 w-3 shrink-0 opacity-40" />
                    </button>
                  ))}
                </div>

                {filteredDistricts.length === 0 && (
                  <div className="text-center py-8 text-xs text-[#6B7280]">
                    No district matching &ldquo;{districtSearch}&rdquo; in {selectedState.state}.
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Footer */}
          <div className="p-3 bg-[#FAF9F6] border-t border-[#E5E7EB] flex items-center justify-between text-xs text-[#6B7280] shrink-0">
            <span>Select any district to discover student PGs &amp; verified stays</span>
            <Button
              size="sm"
              variant="outline"
              onClick={onClose}
              className="text-xs font-bold border-[#E5E7EB] bg-white hover:bg-[#F7F6F1] cursor-pointer"
            >
              Close
            </Button>
          </div>
        </div>
      </div>
    </div>
  );

  return createPortal(modalContent, document.body);
}
