"use client";

import * as React from "react";
import Image from "next/image";
import {
  X,
  Building,
  Bed,
  IndianRupee,
  ShieldCheck,
  Check,
  Upload,
  Plus,
  Trash2,
  Sparkles,
  ChevronRight,
  ChevronLeft,
} from "lucide-react";
import { useHostDashboard, OwnerProperty } from "@/context/host-dashboard-context";
import { formatINR } from "@/lib/utils";
import { Button } from "@/components/ui/button";

interface EditListingDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  editingProperty: OwnerProperty | null;
}

const ALL_AMENITIES = [
  "Wi-Fi",
  "3 Meals",
  "Inverter AC",
  "Power Backup",
  "Geyser",
  "Daily Housekeeping",
  "Washing Machine",
  "CCTV",
  "Biometric Access",
  "Study Desk",
  "Gym Access",
  "RO Drinking Water",
];

export function EditListingDrawer({
  isOpen,
  onClose,
  editingProperty,
}: EditListingDrawerProps) {
  const { updateProperty, addProperty } = useHostDashboard();

  // Mode: "edit" or "add"
  const isEditing = Boolean(editingProperty);

  // Form States
  const [step, setStep] = React.useState<1 | 2 | 3>(1);

  // Step 1: Info
  const [name, setName] = React.useState("");
  const [type, setType] = React.useState<OwnerProperty["type"]>("PG");
  const [locality, setLocality] = React.useState("");
  const [city, setCity] = React.useState("Bhopal");
  const [imageUrl, setImageUrl] = React.useState("");

  // Step 2: Inventory & Pricing
  const [monthlyRent, setMonthlyRent] = React.useState(8500);
  const [securityDeposit, setSecurityDeposit] = React.useState(15000);
  const [totalBeds, setTotalBeds] = React.useState(20);
  const [occupiedBeds, setOccupiedBeds] = React.useState(16);

  // Single / Double / Triple breakdown
  const [singleTotal, setSingleTotal] = React.useState(4);
  const [singleOcc, setSingleOcc] = React.useState(4);
  const [singleRent, setSingleRent] = React.useState(12000);

  const [doubleTotal, setDoubleTotal] = React.useState(12);
  const [doubleOcc, setDoubleOcc] = React.useState(10);
  const [doubleRent, setDoubleRent] = React.useState(8500);

  const [tripleTotal, setTripleTotal] = React.useState(4);
  const [tripleOcc, setTripleOcc] = React.useState(2);
  const [tripleRent, setTripleRent] = React.useState(6500);

  // Step 3: Amenities
  const [selectedAmenities, setSelectedAmenities] = React.useState<string[]>([]);

  // Hydrate form when editingProperty changes
  React.useEffect(() => {
    if (editingProperty) {
      setName(editingProperty.name);
      setType(editingProperty.type);
      setLocality(editingProperty.locality);
      setCity(editingProperty.city);
      setImageUrl(editingProperty.imageUrl);
      setMonthlyRent(editingProperty.monthlyRent);
      setSecurityDeposit(editingProperty.securityDeposit);
      setTotalBeds(editingProperty.totalBeds);
      setOccupiedBeds(editingProperty.occupiedBeds);

      const b = editingProperty.roomTypesBreakdown;
      setSingleTotal(b.single.total);
      setSingleOcc(b.single.occupied);
      setSingleRent(b.single.rent);

      setDoubleTotal(b.double.total);
      setDoubleOcc(b.double.occupied);
      setDoubleRent(b.double.rent);

      setTripleTotal(b.triple.total);
      setTripleOcc(b.triple.occupied);
      setTripleRent(b.triple.rent);

      setSelectedAmenities(editingProperty.amenities || []);
    } else {
      // Defaults for adding new stay
      setName("");
      setType("PG");
      setLocality("");
      setCity("Bhopal");
      setImageUrl(
        "https://images.unsplash.com/photo-1555854877-bab0e564b8d5?auto=format&fit=crop&w=800&q=80"
      );
      setMonthlyRent(9000);
      setSecurityDeposit(18000);
      setTotalBeds(20);
      setOccupiedBeds(14);
      setSelectedAmenities(["Wi-Fi", "3 Meals", "Power Backup", "Geyser"]);
      setStep(1);
    }
  }, [editingProperty, isOpen]);

  // Lock scroll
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

  if (!isOpen) return null;

  const toggleAmenity = (amenity: string) => {
    setSelectedAmenities((prev) =>
      prev.includes(amenity) ? prev.filter((a) => a !== amenity) : [...prev, amenity]
    );
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();

    const roomTypesBreakdown = {
      single: { total: singleTotal, occupied: singleOcc, rent: singleRent },
      double: { total: doubleTotal, occupied: doubleOcc, rent: doubleRent },
      triple: { total: tripleTotal, occupied: tripleOcc, rent: tripleRent },
    };

    const computedTotal = singleTotal + doubleTotal + tripleTotal;
    const computedOcc = singleOcc + doubleOcc + tripleOcc;

    if (isEditing && editingProperty) {
      updateProperty({
        ...editingProperty,
        name,
        type,
        locality,
        city,
        imageUrl,
        monthlyRent,
        securityDeposit,
        totalBeds: computedTotal || totalBeds,
        occupiedBeds: computedOcc || occupiedBeds,
        roomTypesBreakdown,
        amenities: selectedAmenities,
      });
    } else {
      addProperty({
        name,
        type,
        locality,
        city,
        imageUrl,
        monthlyRent,
        securityDeposit,
        totalBeds: computedTotal || totalBeds,
        occupiedBeds: computedOcc || occupiedBeds,
        isPaused: false,
        verificationLevel: 4,
        roomTypesBreakdown,
        amenities: selectedAmenities,
      });
    }

    onClose();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="edit-drawer-title"
      className="fixed inset-0 z-50 flex justify-end bg-black/60 backdrop-blur-xs animate-in fade-in duration-200"
      onClick={onClose}
    >
      <div
        className="relative w-full sm:max-w-lg h-full bg-white shadow-2xl flex flex-col border-l border-[#E5E7EB] animate-in slide-in-from-right duration-300 max-sm:rounded-t-3xl max-sm:h-[92vh] max-sm:mt-auto"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Mobile drag handle */}
        <div className="sm:hidden w-12 h-1.5 bg-[#E5E7EB] rounded-full mx-auto my-3 shrink-0" />

        {/* Drawer Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#E5E7EB] bg-[#FAF9F6] shrink-0">
          <div>
            <span className="text-[10px] font-extrabold text-[#164E3B] bg-[#E7F0E8] border border-[#C8DEC9] px-2 py-0.5 rounded-full">
              {isEditing ? "Edit Stay" : "New Property"}
            </span>
            <h2 id="edit-drawer-title" className="text-base font-black text-[#202520] mt-0.5">
              {isEditing ? `Editing "${editingProperty?.name}"` : "Add New Accommodation"}
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-xl text-[#6B7280] hover:text-[#202520] hover:bg-white transition-colors cursor-pointer min-h-[44px] min-w-[44px] flex items-center justify-center focus-visible:ring-2 focus-visible:ring-[#164E3B]"
            aria-label="Close drawer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSave} className="flex-1 overflow-y-auto p-6 space-y-6">
          {/* Section 1: Basic Stay Information */}
          <div className="space-y-4">
            <h3 className="text-xs font-black text-[#202520] uppercase tracking-wider border-b border-[#E5E7EB] pb-2">
              1. Basic Property Details
            </h3>

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-[#202520]">
                Property Name <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                required
                placeholder="e.g. Sunrise Scholar PG for Boys"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#E5E7EB] text-xs font-bold text-[#202520] focus:ring-2 focus:ring-[#164E3B] focus:outline-none min-h-[44px]"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-[#202520]">Stay Type</label>
                <select
                  value={type}
                  onChange={(e) => setType(e.target.value as any)}
                  className="w-full px-3 py-2.5 rounded-xl border border-[#E5E7EB] text-xs font-bold text-[#202520] focus:ring-2 focus:ring-[#164E3B] min-h-[44px]"
                >
                  <option value="PG">Student PG</option>
                  <option value="Hostel">Hostel</option>
                  <option value="Coliving">Coliving Studio</option>
                  <option value="Flat">Full Flat</option>
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-[#202520]">City</label>
                <select
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl border border-[#E5E7EB] text-xs font-bold text-[#202520] focus:ring-2 focus:ring-[#164E3B] min-h-[44px]"
                >
                  <option value="Bhopal">Bhopal</option>
                  <option value="Bangalore">Bangalore</option>
                  <option value="Delhi">Delhi NCR</option>
                  <option value="Pune">Pune</option>
                  <option value="Mumbai">Mumbai</option>
                  <option value="Hyderabad">Hyderabad</option>
                </select>
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-[#202520]">
                Locality / Landmark <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                required
                placeholder="e.g. Kolar Road, 800m from MANIT Campus"
                value={locality}
                onChange={(e) => setLocality(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#E5E7EB] text-xs font-bold text-[#202520] focus:ring-2 focus:ring-[#164E3B] min-h-[44px]"
              />
            </div>
          </div>

          {/* Section 2: Room Inventory & Vacancies */}
          <div className="space-y-4">
            <h3 className="text-xs font-black text-[#202520] uppercase tracking-wider border-b border-[#E5E7EB] pb-2">
              2. Room Tiers &amp; Bed Vacancy Matrix
            </h3>

            {/* Single Occupancy */}
            <div className="p-3.5 rounded-2xl bg-[#FAF9F6] border border-[#E5E7EB] space-y-2">
              <div className="text-xs font-extrabold text-[#202520]">Single Occupancy Rooms</div>
              <div className="grid grid-cols-3 gap-2 text-xs">
                <div>
                  <label className="text-[10px] text-[#6B7280]">Total Beds</label>
                  <input
                    type="number"
                    min={0}
                    value={singleTotal}
                    onChange={(e) => setSingleTotal(Number(e.target.value))}
                    className="w-full px-2.5 py-1.5 rounded-lg border text-xs font-bold"
                  />
                </div>
                <div>
                  <label className="text-[10px] text-[#6B7280]">Occupied</label>
                  <input
                    type="number"
                    min={0}
                    max={singleTotal}
                    value={singleOcc}
                    onChange={(e) => setSingleOcc(Number(e.target.value))}
                    className="w-full px-2.5 py-1.5 rounded-lg border text-xs font-bold"
                  />
                </div>
                <div>
                  <label className="text-[10px] text-[#6B7280]">Rent (₹/mo)</label>
                  <input
                    type="number"
                    step={500}
                    value={singleRent}
                    onChange={(e) => setSingleRent(Number(e.target.value))}
                    className="w-full px-2.5 py-1.5 rounded-lg border text-xs font-bold"
                  />
                </div>
              </div>
            </div>

            {/* Double Sharing */}
            <div className="p-3.5 rounded-2xl bg-[#FAF9F6] border border-[#E5E7EB] space-y-2">
              <div className="text-xs font-extrabold text-[#202520]">Double Sharing Rooms</div>
              <div className="grid grid-cols-3 gap-2 text-xs">
                <div>
                  <label className="text-[10px] text-[#6B7280]">Total Beds</label>
                  <input
                    type="number"
                    min={0}
                    value={doubleTotal}
                    onChange={(e) => setDoubleTotal(Number(e.target.value))}
                    className="w-full px-2.5 py-1.5 rounded-lg border text-xs font-bold"
                  />
                </div>
                <div>
                  <label className="text-[10px] text-[#6B7280]">Occupied</label>
                  <input
                    type="number"
                    min={0}
                    max={doubleTotal}
                    value={doubleOcc}
                    onChange={(e) => setDoubleOcc(Number(e.target.value))}
                    className="w-full px-2.5 py-1.5 rounded-lg border text-xs font-bold"
                  />
                </div>
                <div>
                  <label className="text-[10px] text-[#6B7280]">Rent (₹/mo)</label>
                  <input
                    type="number"
                    step={500}
                    value={doubleRent}
                    onChange={(e) => setDoubleRent(Number(e.target.value))}
                    className="w-full px-2.5 py-1.5 rounded-lg border text-xs font-bold"
                  />
                </div>
              </div>
            </div>

            {/* Triple Sharing */}
            <div className="p-3.5 rounded-2xl bg-[#FAF9F6] border border-[#E5E7EB] space-y-2">
              <div className="text-xs font-extrabold text-[#202520]">Triple Sharing Rooms</div>
              <div className="grid grid-cols-3 gap-2 text-xs">
                <div>
                  <label className="text-[10px] text-[#6B7280]">Total Beds</label>
                  <input
                    type="number"
                    min={0}
                    value={tripleTotal}
                    onChange={(e) => setTripleTotal(Number(e.target.value))}
                    className="w-full px-2.5 py-1.5 rounded-lg border text-xs font-bold"
                  />
                </div>
                <div>
                  <label className="text-[10px] text-[#6B7280]">Occupied</label>
                  <input
                    type="number"
                    min={0}
                    max={tripleTotal}
                    value={tripleOcc}
                    onChange={(e) => setTripleOcc(Number(e.target.value))}
                    className="w-full px-2.5 py-1.5 rounded-lg border text-xs font-bold"
                  />
                </div>
                <div>
                  <label className="text-[10px] text-[#6B7280]">Rent (₹/mo)</label>
                  <input
                    type="number"
                    step={500}
                    value={tripleRent}
                    onChange={(e) => setTripleRent(Number(e.target.value))}
                    className="w-full px-2.5 py-1.5 rounded-lg border text-xs font-bold"
                  />
                </div>
              </div>
            </div>

            {/* Deposit */}
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-[#202520]">Starting Rent (₹/mo)</label>
                <input
                  type="number"
                  step={500}
                  value={monthlyRent}
                  onChange={(e) => setMonthlyRent(Number(e.target.value))}
                  className="w-full px-3 py-2 rounded-xl border text-xs font-bold"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-[#202520]">Security Deposit (₹)</label>
                <input
                  type="number"
                  step={1000}
                  value={securityDeposit}
                  onChange={(e) => setSecurityDeposit(Number(e.target.value))}
                  className="w-full px-3 py-2 rounded-xl border text-xs font-bold"
                />
              </div>
            </div>
          </div>

          {/* Section 3: Amenities Checklist */}
          <div className="space-y-3">
            <h3 className="text-xs font-black text-[#202520] uppercase tracking-wider border-b border-[#E5E7EB] pb-2">
              3. Verified Amenities
            </h3>
            <div className="grid grid-cols-2 gap-2">
              {ALL_AMENITIES.map((amenity) => {
                const isSelected = selectedAmenities.includes(amenity);
                return (
                  <button
                    key={amenity}
                    type="button"
                    onClick={() => toggleAmenity(amenity)}
                    className={`p-2.5 rounded-xl border text-left text-xs font-semibold flex items-center justify-between transition-colors cursor-pointer min-h-[44px] ${
                      isSelected
                        ? "bg-[#E7F0E8] border-[#164E3B] text-[#164E3B] font-bold"
                        : "bg-white border-[#E5E7EB] text-[#202520] hover:bg-[#FAF9F6]"
                    }`}
                  >
                    <span>{amenity}</span>
                    {isSelected && <Check className="h-3.5 w-3.5 text-[#164E3B]" />}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Action Buttons */}
          <div className="pt-4 border-t border-[#E5E7EB] flex items-center gap-3">
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
              className="flex-1 rounded-xl h-11 text-xs font-bold"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              className="flex-1 bg-[#164E3B] hover:bg-[#103C2E] text-white rounded-xl h-11 text-xs font-bold shadow-xs"
            >
              {isEditing ? "Save Changes" : "Publish Listing"}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
