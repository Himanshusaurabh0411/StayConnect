"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import {
  X,
  Star,
  MapPin,
  ShieldCheck,
  Wifi,
  AirVent,
  Utensils,
  Zap,
  Phone,
  MessageSquare,
  Calendar,
  ChevronLeft,
  ChevronRight,
  CheckCircle2,
  ArrowRight,
  ExternalLink,
  Heart,
  Sparkles,
  Building,
  BedDouble,
  Bath,
  Shield,
  IndianRupee,
  Clock,
  Share2,
} from "lucide-react";
import type { PropertyCardData } from "@/data/types";
import { getPropertySpecifications } from "@/data/demo-data";
import { formatINR, PROPERTY_TYPE_LABELS, GENDER_LABELS } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { triggerToast } from "@/components/ui/toast-provider";

interface StayQuickViewModalProps {
  property: PropertyCardData | null;
  isOpen: boolean;
  onClose: () => void;
  onOpenContact?: (property: PropertyCardData) => void;
}

export function StayQuickViewModal({
  property,
  isOpen,
  onClose,
  onOpenContact,
}: StayQuickViewModalProps) {
  const [activePhotoIndex, setActivePhotoIndex] = React.useState(0);
  const [isSaved, setIsSaved] = React.useState(false);
  const [visitDate, setVisitDate] = React.useState("");
  const [visitTimeSlot, setVisitTimeSlot] = React.useState("Morning (10 AM - 1 PM)");
  const [isVisitScheduled, setIsVisitScheduled] = React.useState(false);

  // Sync wishlist status
  React.useEffect(() => {
    if (!property) return;
    try {
      const saved = localStorage.getItem(`stayconnect_fav_${property.id}`);
      setIsSaved(saved === "true");
    } catch {}
    setActivePhotoIndex(0);
    setIsVisitScheduled(false);
  }, [property]);

  // Lock body scroll when modal is open and handle Esc key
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

  const specs = getPropertySpecifications(property);

  // Photos list
  const photos =
    property.images && property.images.length > 0
      ? property.images
      : property.primaryImageUrl
      ? [property.primaryImageUrl]
      : [
          "https://images.unsplash.com/photo-1555854877-bab0e564b8d5?auto=format&fit=crop&w=1200&q=80",
        ];

  const handlePrevPhoto = (e: React.MouseEvent) => {
    e.stopPropagation();
    setActivePhotoIndex((prev) => (prev === 0 ? photos.length - 1 : prev - 1));
  };

  const handleNextPhoto = (e: React.MouseEvent) => {
    e.stopPropagation();
    setActivePhotoIndex((prev) => (prev === photos.length - 1 ? 0 : prev + 1));
  };

  const handleWishlistToggle = () => {
    const next = !isSaved;
    setIsSaved(next);
    try {
      localStorage.setItem(`stayconnect_fav_${property.id}`, String(next));
      window.dispatchEvent(new Event("storage"));
      triggerToast(next ? "Saved to Wishlist!" : "Removed from Wishlist", "success");
    } catch {}
  };

  const handleShare = () => {
    if (typeof window !== "undefined") {
      const url = `${window.location.origin}/properties/${property.slug}`;
      if (navigator.clipboard) {
        navigator.clipboard.writeText(url);
        triggerToast("Stay link copied to clipboard!", "success");
      }
    }
  };

  const handleScheduleVisit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!visitDate) {
      triggerToast("Please select a date for your visit", "info");
      return;
    }
    setIsVisitScheduled(true);
    triggerToast(
      `Visit scheduled for ${visitDate} (${visitTimeSlot})! Owner notified.`,
      "success"
    );
  };

  // Pricing calculations
  const rent = property.monthlyRentMin;
  const deposit = property.securityDeposit ?? rent * 2;
  const maintenance = 500;
  const electricity = property.electricityEstimate ?? 650;
  const foodCost = property.hasFood ? property.foodCostEstimate ?? 2500 : 0;
  const totalMonthlyCost = rent + maintenance + electricity + foodCost;
  const dailyEquivalent = Math.round(rent / 30);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="quick-view-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 md:p-6 bg-black/60 backdrop-blur-xs animate-in fade-in duration-200"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-4xl max-h-[92vh] flex flex-col bg-white rounded-3xl border border-[#E5E7EB] shadow-2xl overflow-hidden animate-in zoom-in-95 duration-200"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header Bar */}
        <div className="flex items-center justify-between px-5 py-3.5 border-b border-[#E5E7EB] bg-[#FAF9F6] shrink-0">
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold bg-[#E7F0E8] text-[#164E3B] border border-[#C8DEC9]">
              <ShieldCheck className="h-3.5 w-3.5" />
              Verified Stay
            </span>
            <span className="text-xs font-semibold text-[#6B7280]">
              Zero Brokerage • Direct Owner
            </span>
          </div>

          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={handleShare}
              className="p-2 rounded-xl text-[#6B7280] hover:text-[#202520] hover:bg-white transition-colors cursor-pointer min-h-[44px] min-w-[44px] flex items-center justify-center focus-visible:ring-2 focus-visible:ring-[#164E3B]"
              title="Share listing"
              aria-label="Share listing"
            >
              <Share2 className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={handleWishlistToggle}
              className="p-2 rounded-xl text-[#6B7280] hover:text-[#164E3B] hover:bg-white transition-colors cursor-pointer min-h-[44px] min-w-[44px] flex items-center justify-center focus-visible:ring-2 focus-visible:ring-[#164E3B]"
              title={isSaved ? "Saved" : "Save stay"}
              aria-label="Save stay"
            >
              <Heart
                className={`h-4 w-4 ${
                  isSaved ? "fill-[#F4A261] text-[#F4A261]" : "text-[#202520]"
                }`}
              />
            </button>
            <button
              type="button"
              onClick={onClose}
              className="p-2 rounded-xl text-[#6B7280] hover:text-[#202520] hover:bg-white transition-colors cursor-pointer min-h-[44px] min-w-[44px] flex items-center justify-center focus-visible:ring-2 focus-visible:ring-[#164E3B]"
              aria-label="Close details"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Scrollable Modal Content */}
        <div className="overflow-y-auto flex-1 p-5 sm:p-6 space-y-6">
          {/* 1. Image Gallery with Hero + Thumbnail Carousel */}
          <div className="space-y-3">
            <div className="relative aspect-[16/9] sm:aspect-[21/9] w-full rounded-2xl overflow-hidden bg-slate-100 border border-[#E5E7EB]">
              <Image
                src={photos[activePhotoIndex]}
                alt={`${property.name} photo ${activePhotoIndex + 1}`}
                fill
                sizes="(max-width: 768px) 100vw, 900px"
                className="object-cover transition-opacity duration-300"
                priority
              />

              {/* Prev / Next controls */}
              {photos.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={handlePrevPhoto}
                    className="absolute left-3 top-1/2 -translate-y-1/2 p-2 rounded-full bg-white/90 text-[#202520] hover:bg-white shadow-md backdrop-blur-xs transition-transform active:scale-90 min-h-[44px] min-w-[44px] flex items-center justify-center"
                    aria-label="Previous photo"
                  >
                    <ChevronLeft className="h-5 w-5" />
                  </button>
                  <button
                    type="button"
                    onClick={handleNextPhoto}
                    className="absolute right-3 top-1/2 -translate-y-1/2 p-2 rounded-full bg-white/90 text-[#202520] hover:bg-white shadow-md backdrop-blur-xs transition-transform active:scale-90 min-h-[44px] min-w-[44px] flex items-center justify-center"
                    aria-label="Next photo"
                  >
                    <ChevronRight className="h-5 w-5" />
                  </button>
                </>
              )}

              {/* Badges on Hero Image */}
              <div className="absolute top-3 left-3 flex flex-wrap gap-1.5">
                <span className="px-3 py-1 rounded-full text-xs font-bold bg-[#164E3B] text-white shadow-xs">
                  {PROPERTY_TYPE_LABELS[property.type] || property.type.toUpperCase()}
                </span>
                <span className="px-3 py-1 rounded-full text-xs font-bold bg-white/95 text-[#202520] backdrop-blur-xs border border-[#E5E7EB] shadow-xs">
                  {GENDER_LABELS[property.genderPreference] || property.genderPreference}
                </span>
              </div>

              {/* Counter Badge */}
              <div className="absolute bottom-3 right-3 px-2.5 py-1 rounded-full text-xs font-mono font-bold bg-black/70 text-white backdrop-blur-xs">
                {activePhotoIndex + 1} / {photos.length}
              </div>
            </div>

            {/* Thumbnail Strip */}
            {photos.length > 1 && (
              <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-hide">
                {photos.map((photo, idx) => (
                  <button
                    key={photo}
                    type="button"
                    onClick={() => setActivePhotoIndex(idx)}
                    className={`relative h-16 w-24 shrink-0 rounded-xl overflow-hidden border-2 transition-all cursor-pointer ${
                      activePhotoIndex === idx
                        ? "border-[#164E3B] ring-2 ring-[#164E3B]/20 scale-102"
                        : "border-transparent opacity-70 hover:opacity-100"
                    }`}
                  >
                    <Image
                      src={photo}
                      alt={`Thumbnail ${idx + 1}`}
                      fill
                      sizes="96px"
                      className="object-cover"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* 2. Title, Rating, Location, and Quick Specs */}
          <div className="space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
              <div>
                <h2
                  id="quick-view-title"
                  className="text-2xl sm:text-3xl font-black text-[#202520] tracking-tight"
                >
                  {property.name}
                </h2>
                <div className="flex items-center gap-2 text-sm text-[#6B7280] mt-1">
                  <MapPin className="h-4 w-4 text-[#164E3B] shrink-0" />
                  <span className="font-medium">
                    {property.locality}, {property.city}
                  </span>
                  {property.landmarkDistance && (
                    <>
                      <span>•</span>
                      <span className="text-[#164E3B] font-semibold">
                        {property.landmarkDistance}
                      </span>
                    </>
                  )}
                </div>
              </div>

              {/* Rating Pill */}
              <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#FAF9F6] border border-[#E5E7EB] shrink-0">
                <Star className="h-4 w-4 fill-amber-400 text-amber-400" />
                <span className="text-base font-extrabold text-[#202520]">
                  {property.averageRating ? property.averageRating.toFixed(1) : "4.8"}
                </span>
                <span className="text-xs text-[#6B7280]">
                  ({property.reviewCount ?? 24} reviews)
                </span>
              </div>
            </div>

            {/* Quick Metrics Strip */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 pt-2">
              <div className="p-3 rounded-2xl bg-[#FAF9F6] border border-[#E5E7EB]">
                <div className="text-[11px] font-semibold text-[#6B7280] uppercase tracking-wider">
                  Carpet Area
                </div>
                <div className="text-sm font-extrabold text-[#202520] mt-0.5">
                  {specs.carpetAreaSqFt} sq.ft
                </div>
              </div>

              <div className="p-3 rounded-2xl bg-[#FAF9F6] border border-[#E5E7EB]">
                <div className="text-[11px] font-semibold text-[#6B7280] uppercase tracking-wider">
                  Bathroom
                </div>
                <div className="text-sm font-extrabold text-[#202520] mt-0.5">
                  {specs.bathroomType.includes("Attached") ? "Attached" : "Common"} • {specs.geyserCapacity}
                </div>
              </div>

              <div className="p-3 rounded-2xl bg-[#FAF9F6] border border-[#E5E7EB]">
                <div className="text-[11px] font-semibold text-[#6B7280] uppercase tracking-wider">
                  Power Backup
                </div>
                <div className="text-sm font-extrabold text-[#202520] mt-0.5">
                  {specs.powerBackup.split(" ")[0]} Backup
                </div>
              </div>

              <div className="p-3 rounded-2xl bg-[#FAF9F6] border border-[#E5E7EB]">
                <div className="text-[11px] font-semibold text-[#6B7280] uppercase tracking-wider">
                  Wi-Fi Speed
                </div>
                <div className="text-sm font-extrabold text-[#164E3B] mt-0.5">
                  {specs.internetSpeed}
                </div>
              </div>
            </div>
          </div>

          {/* 3. Transparent Cost & Pricing Breakdown */}
          <div className="rounded-2xl border border-[#C8DEC9] bg-[#E7F0E8]/40 p-5 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-[#C8DEC9]/60 pb-3">
              <div>
                <span className="text-xs font-bold text-[#164E3B] tracking-wider uppercase">
                  Transparent Monthly Rent
                </span>
                <div className="flex items-baseline gap-2 mt-0.5">
                  <span className="text-3xl font-black text-[#164E3B] font-mono">
                    {formatINR(rent)}
                  </span>
                  <span className="text-xs font-bold text-[#6B7280]">/ month</span>
                  <span className="text-xs text-[#6B7280] font-mono">
                    (₹{dailyEquivalent}/day)
                  </span>
                </div>
              </div>

              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-white border border-[#C8DEC9] text-xs font-extrabold text-[#164E3B] shadow-2xs">
                <CheckCircle2 className="h-4 w-4 text-[#164E3B]" />
                ₹0 Brokerage Fee
              </div>
            </div>

            {/* Fee Breakdown Rows */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div className="flex items-center justify-between p-2.5 rounded-xl bg-white border border-[#E5E7EB]">
                <span className="text-[#6B7280] font-medium">Refundable Security Deposit:</span>
                <span className="font-extrabold text-[#202520] font-mono">
                  {formatINR(deposit)}
                </span>
              </div>

              <div className="flex items-center justify-between p-2.5 rounded-xl bg-white border border-[#E5E7EB]">
                <span className="text-[#6B7280] font-medium">Electricity Billing:</span>
                <span className="font-extrabold text-[#202520]">
                  {specs.electricityBilling.includes("meter") ? "Sub-meter (Govt rate)" : "Included"}
                </span>
              </div>

              <div className="flex items-center justify-between p-2.5 rounded-xl bg-white border border-[#E5E7EB]">
                <span className="text-[#6B7280] font-medium">Maintenance &amp; Water:</span>
                <span className="font-extrabold text-[#202520]">
                  {maintenance > 0 ? `${formatINR(maintenance)} /mo` : "Included in Rent"}
                </span>
              </div>

              <div className="flex items-center justify-between p-2.5 rounded-xl bg-white border border-[#E5E7EB]">
                <span className="text-[#6B7280] font-medium">Food / Mess Plan:</span>
                <span className="font-extrabold text-[#202520]">
                  {property.hasFood ? "3 Meals Included" : "Self-Cook / Mess Optional"}
                </span>
              </div>
            </div>

            <div className="pt-1 flex items-center justify-between text-xs font-bold text-[#164E3B]">
              <span>Estimated All-In Monthly Budget:</span>
              <span className="font-mono text-sm font-black">
                {formatINR(totalMonthlyCost)} /mo
              </span>
            </div>
          </div>

          {/* 4. Amenities Grid */}
          <div className="space-y-3">
            <h3 className="text-sm font-extrabold text-[#202520] uppercase tracking-wider">
              Included Amenities &amp; Perks
            </h3>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
              {property.amenities.map((amenity) => (
                <div
                  key={amenity}
                  className="flex items-center gap-2 p-2.5 rounded-xl bg-white border border-[#E5E7EB] text-xs font-medium text-[#202520]"
                >
                  <CheckCircle2 className="h-4 w-4 text-[#164E3B] shrink-0" />
                  <span>{amenity}</span>
                </div>
              ))}
            </div>
          </div>

          {/* 5. Verified Host & Owner Profile */}
          <div className="rounded-2xl border border-[#E5E7EB] bg-[#FAF9F6] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="relative h-12 w-12 rounded-2xl overflow-hidden bg-[#E7F0E8] border border-[#C8DEC9] flex items-center justify-center shrink-0">
                <span className="text-base font-black text-[#164E3B]">
                  {property.name.charAt(0)}
                </span>
              </div>
              <div>
                <div className="flex items-center gap-1.5">
                  <span className="text-sm font-extrabold text-[#202520]">
                    Managed by {property.name.split(" ")[0]} Team
                  </span>
                  <ShieldCheck className="h-4 w-4 text-[#164E3B]" />
                </div>
                <p className="text-xs text-[#6B7280] mt-0.5">
                  Verified Resident Host • Typically responds in &lt; 15 mins
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => {
                  if (onOpenContact) {
                    onOpenContact(property);
                    onClose();
                  } else {
                    triggerToast("Opening owner connect window...", "info");
                  }
                }}
                className="rounded-xl border-[#E5E7EB] text-xs font-bold hover:bg-white min-h-[44px]"
              >
                <Phone className="h-3.5 w-3.5 mr-1 text-[#164E3B]" />
                Call Host
              </Button>
            </div>
          </div>

          {/* 6. Schedule a Visit Mini-Widget */}
          <div className="rounded-2xl border border-[#E5E7EB] bg-white p-4 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-xs font-extrabold text-[#202520]">
                <Calendar className="h-4 w-4 text-[#164E3B]" />
                <span>Schedule a Free In-Person Visit</span>
              </div>
              <span className="text-[11px] font-semibold text-[#164E3B] bg-[#E7F0E8] px-2 py-0.5 rounded-full">
                Zero Fees
              </span>
            </div>

            {isVisitScheduled ? (
              <div className="p-3 rounded-xl bg-[#E7F0E8] border border-[#C8DEC9] text-xs text-[#164E3B] font-bold flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-[#164E3B]" />
                <span>Visit confirmed for {visitDate} ({visitTimeSlot}). Owner will reach out!</span>
              </div>
            ) : (
              <form onSubmit={handleScheduleVisit} className="flex flex-col sm:flex-row gap-2">
                <input
                  type="date"
                  value={visitDate}
                  min={new Date().toISOString().split("T")[0]}
                  onChange={(e) => setVisitDate(e.target.value)}
                  className="flex-1 px-3 py-2 rounded-xl border border-[#E5E7EB] text-xs font-bold text-[#202520] focus:outline-none focus:ring-2 focus:ring-[#164E3B]"
                  aria-label="Visit date"
                />
                <select
                  value={visitTimeSlot}
                  onChange={(e) => setVisitTimeSlot(e.target.value)}
                  className="px-3 py-2 rounded-xl border border-[#E5E7EB] text-xs font-bold text-[#202520] focus:outline-none focus:ring-2 focus:ring-[#164E3B]"
                  aria-label="Visit time slot"
                >
                  <option value="Morning (10 AM - 1 PM)">Morning (10 AM - 1 PM)</option>
                  <option value="Afternoon (1 PM - 4 PM)">Afternoon (1 PM - 4 PM)</option>
                  <option value="Evening (4 PM - 7 PM)">Evening (4 PM - 7 PM)</option>
                </select>
                <Button
                  type="submit"
                  className="bg-[#164E3B] hover:bg-[#103C2E] text-white text-xs font-bold px-4 py-2 rounded-xl min-h-[44px]"
                >
                  Confirm Visit
                </Button>
              </form>
            )}
          </div>
        </div>

        {/* Sticky Action Footer */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 p-4 border-t border-[#E5E7EB] bg-[#FAF9F6] shrink-0">
          <div className="hidden sm:block">
            <div className="text-xs text-[#6B7280]">Rent starting at</div>
            <div className="text-xl font-black text-[#164E3B] font-mono">
              {formatINR(rent)}
              <span className="text-xs text-[#6B7280] font-sans font-medium"> / month</span>
            </div>
          </div>

          <div className="flex items-center gap-2 w-full sm:w-auto">
            {/* View Full Page Button */}
            <Button
              asChild
              variant="outline"
              className="flex-1 sm:flex-initial rounded-xl border-[#E5E7EB] hover:bg-white text-xs font-bold min-h-[44px] px-4"
            >
              <Link href={`/properties/${property.slug}`}>
                <span>Full Details</span>
                <ArrowRight className="h-3.5 w-3.5 ml-1.5" />
              </Link>
            </Button>

            {/* Instant WhatsApp / Connect Button */}
            <Button
              onClick={() => {
                if (onOpenContact) {
                  onOpenContact(property);
                  onClose();
                } else {
                  const msg = encodeURIComponent(
                    `Hi, I'm interested in ${property.name} (${property.locality}, ${property.city}) listed on StayConnect for ${formatINR(rent)}/mo. Is it available for move-in?`
                  );
                  window.open(`https://wa.me/919876543210?text=${msg}`, "_blank");
                }
              }}
              className="flex-1 sm:flex-initial bg-[#164E3B] hover:bg-[#103C2E] text-white rounded-xl text-xs font-bold min-h-[44px] px-5 shadow-xs"
            >
              <MessageSquare className="h-4 w-4 mr-1.5 text-emerald-300" />
              <span>Connect on WhatsApp</span>
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
