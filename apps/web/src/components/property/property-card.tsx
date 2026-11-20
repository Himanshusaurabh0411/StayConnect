"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import {
  MapPin,
  ShieldCheck,
  Star,
  Heart,
  ChevronLeft,
  ChevronRight,
  Wifi,
  AirVent,
  Utensils,
  Shirt,
  Zap,
  Car,
  Shield,
  Dumbbell,
  Building,
  BookOpen,
  Info,
  Phone,
  Check,
  Clock,
  Sparkles,
} from "lucide-react";
import { formatINR, PROPERTY_TYPE_LABELS, GENDER_LABELS } from "@/lib/utils";
import type { PropertyCardData } from "@/data/types";
import { triggerToast } from "@/components/ui/toast-provider";

interface PropertyCardProps {
  property: PropertyCardData;
  showTrueCost?: boolean;
  isComparing?: boolean;
  onCompareToggle?: (property: PropertyCardData) => void;
  onOpenContact?: (property: PropertyCardData) => void;
  onHover?: (id: string | null) => void;
  isHoveredOnMap?: boolean;
}

// Icon mapper for verified property amenities
const AMENITY_ICONS: Record<string, React.ReactNode> = {
  "Wi-Fi": <Wifi className="h-3 w-3 shrink-0" />,
  "WiFi": <Wifi className="h-3 w-3 shrink-0" />,
  "AC": <AirVent className="h-3 w-3 shrink-0" />,
  "Meals": <Utensils className="h-3 w-3 shrink-0" />,
  "Food": <Utensils className="h-3 w-3 shrink-0" />,
  "Laundry": <Shirt className="h-3 w-3 shrink-0" />,
  "Power Backup": <Zap className="h-3 w-3 shrink-0" />,
  "Parking": <Car className="h-3 w-3 shrink-0" />,
  "CCTV": <Shield className="h-3 w-3 shrink-0" />,
  "Gym": <Dumbbell className="h-3 w-3 shrink-0" />,
  "Lift": <Building className="h-3 w-3 shrink-0" />,
  "Security": <Shield className="h-3 w-3 shrink-0" />,
  "Study Room": <BookOpen className="h-3 w-3 shrink-0" />,
  "Study Table": <BookOpen className="h-3 w-3 shrink-0" />,
};

export function PropertyCard({
  property,
  showTrueCost = false,
  isComparing = false,
  onCompareToggle,
  onOpenContact,
  onHover,
  isHoveredOnMap = false,
}: PropertyCardProps) {
  const [isSaved, setIsSaved] = React.useState(false);
  const [currentImageIndex, setCurrentImageIndex] = React.useState(0);
  const [showCostTooltip, setShowCostTooltip] = React.useState(false);

  // Sync wishlist from localStorage
  React.useEffect(() => {
    try {
      const saved = localStorage.getItem(`stayconnect_fav_${property.id}`);
      if (saved === "true") setIsSaved(true);
    } catch {}
  }, [property.id]);

  // Collect photos from images array or fallback to primary image
  const photos = React.useMemo(() => {
    if (property.images && property.images.length > 0) {
      return property.images;
    }
    if (property.primaryImageUrl) {
      return [property.primaryImageUrl];
    }
    return [
      "https://images.unsplash.com/photo-1555854877-bab0e564b8d5?auto=format&fit=crop&w=800&q=80",
    ];
  }, [property.images, property.primaryImageUrl]);

  const handlePrevImage = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setCurrentImageIndex((prev) => (prev === 0 ? photos.length - 1 : prev - 1));
  };

  const handleNextImage = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setCurrentImageIndex((prev) => (prev === photos.length - 1 ? 0 : prev + 1));
  };

  const handleWishlistToggle = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    const next = !isSaved;
    setIsSaved(next);
    try {
      localStorage.setItem(`stayconnect_fav_${property.id}`, String(next));
      triggerToast(next ? "Saved to Wishlist!" : "Removed from Wishlist", "success");
    } catch {}
  };

  // Deduplicate amenity tags: remove generic "Food"/"Meals" if hasFood is true
  const displayAmenities = React.useMemo(() => {
    const rawAmenities = property.amenities || [];
    const foodKeywords = ["food", "meals", "food included"];
    const filtered = rawAmenities.filter(
      (item) => !foodKeywords.includes(item.toLowerCase().trim())
    );
    return filtered;
  }, [property.amenities]);

  // Dynamic singular/plural and availability urgency styling
  const unitLabel = property.type === "flat" ? "flat" : "bed";
  const unitsLabel = property.type === "flat" ? "flats" : "beds";
  const isSingleUnit = property.availableBeds === 1;
  const isUrgent = property.availableBeds <= 3;

  // True cost calculation
  const elecAddon = property.electricityEstimate ?? 600;
  const foodAddon = property.hasFood ? (property.foodCostEstimate ?? 2200) : 0;
  const trueAllInCost = property.monthlyRentMin + elecAddon + foodAddon;

  // Dealbreaker highlight badge
  const dealbreakerTag = React.useMemo(() => {
    if (property.curfewTiming?.includes("None")) return "No Curfew (24x7)";
    if (property.lockInMonths && property.lockInMonths <= 1) return "1-Mo Lock-in";
    if (property.securityDeposit <= property.monthlyRentMin * 1.5) return "Low Deposit";
    if (property.hasFood) return "Meals Included";
    return null;
  }, [property]);

  return (
    <div
      onMouseEnter={() => onHover?.(property.id)}
      onMouseLeave={() => onHover?.(null)}
      className={`group relative rounded-2xl border bg-white overflow-hidden transition-all duration-200 flex flex-col justify-between shadow-[0_4px_20px_-4px_rgba(0,0,0,0.05)] active:scale-[0.99] ${
        isHoveredOnMap
          ? "border-emerald-500 shadow-xl ring-2 ring-emerald-500/20 scale-[1.01]"
          : "border-[#E2E8F0] hover:border-slate-300 hover:shadow-xl"
      }`}
    >
      {/* Clickable Overlay Link covering whole card */}
      <Link
        href={`/properties/${property.slug}`}
        className="absolute inset-0 z-0"
        aria-label={`View details for ${property.name}`}
      >
        <span className="sr-only">View {property.name}</span>
      </Link>

      <div>
        {/* Photo Area with Multi-Photo Carousel */}
        <div className="relative aspect-[16/10] w-full bg-slate-100 overflow-hidden select-none">
          {/* Photos */}
          <div className="relative h-full w-full">
            <Image
              src={photos[currentImageIndex] || photos[0]}
              alt={`${property.name} - Photo ${currentImageIndex + 1}`}
              fill
              sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
              className="object-cover transition-transform duration-500 group-hover:scale-105"
              priority={false}
            />
          </div>

          {/* Dark gradient overlays for high text & badge contrast */}
          <div className="pointer-events-none absolute inset-x-0 top-0 h-16 bg-gradient-to-b from-black/65 via-black/25 to-transparent z-10" />
          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-black/85 via-black/35 to-transparent z-10" />

          {/* Top Left Badges: 4-Tier Verified + Gender */}
          <div className="absolute top-3 left-3 flex flex-wrap gap-1.5 z-20">
            {property.isVerified && (
              <span className="inline-flex items-center gap-1 rounded-md bg-white/95 backdrop-blur-md px-2 py-0.5 text-[10px] font-extrabold text-[#059669] shadow-xs border border-emerald-100">
                <ShieldCheck className="h-3 w-3 text-[#059669]" />
                4-Tier Verified
              </span>
            )}
            <span className="inline-flex items-center rounded-md bg-slate-900/85 backdrop-blur-md px-2 py-0.5 text-[10px] font-bold text-white shadow-xs border border-white/10">
              {GENDER_LABELS[property.genderPreference]}
            </span>
          </div>

          {/* Top Right Wishlist Button */}
          <button
            type="button"
            onClick={handleWishlistToggle}
            className="absolute top-3 right-3 z-20 flex h-8 w-8 items-center justify-center rounded-full bg-white/90 backdrop-blur-md text-slate-700 shadow-xs hover:bg-white hover:text-[#EA580C] hover:scale-110 active:scale-95 transition-all cursor-pointer"
            aria-label="Save to wishlist"
          >
            <Heart
              className={`h-4 w-4 transition-colors ${
                isSaved ? "fill-[#EA580C] text-[#EA580C]" : ""
              }`}
            />
          </button>

          {/* Carousel Next / Prev Controls (Visible on hover when multi-photo) */}
          {photos.length > 1 && (
            <>
              <button
                type="button"
                onClick={handlePrevImage}
                className="absolute left-2.5 top-1/2 -translate-y-1/2 z-20 flex h-7 w-7 items-center justify-center rounded-full bg-white/90 text-slate-800 shadow-md opacity-0 group-hover:opacity-100 hover:bg-white hover:scale-110 active:scale-90 transition-all duration-150 cursor-pointer"
                aria-label="Previous photo"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={handleNextImage}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 z-20 flex h-7 w-7 items-center justify-center rounded-full bg-white/90 text-slate-800 shadow-md opacity-0 group-hover:opacity-100 hover:bg-white hover:scale-110 active:scale-90 transition-all duration-150 cursor-pointer"
                aria-label="Next photo"
              >
                <ChevronRight className="h-4 w-4" />
              </button>

              {/* Dots Indicator */}
              <div className="absolute bottom-2.5 right-3 z-20 flex items-center gap-1">
                {photos.map((_, idx) => (
                  <span
                    key={idx}
                    className={`h-1.5 rounded-full transition-all duration-200 ${
                      idx === currentImageIndex
                        ? "w-3 bg-white"
                        : "w-1.5 bg-white/60"
                    }`}
                  />
                ))}
              </div>
            </>
          )}

          {/* Bottom Left: Dynamic Availability Pill */}
          <div className="absolute bottom-2.5 left-3 z-20">
            {isSingleUnit ? (
              <span className="inline-flex items-center gap-1.5 rounded-md bg-rose-600/95 backdrop-blur-md px-2 py-0.5 text-[11px] font-extrabold text-white shadow-sm ring-1 ring-rose-400/50">
                <span className="relative flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-white opacity-75" />
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-white" />
                </span>
                Only 1 {unitLabel} left!
              </span>
            ) : isUrgent ? (
              <span className="inline-flex items-center gap-1.5 rounded-md bg-amber-500/95 backdrop-blur-md px-2 py-0.5 text-[11px] font-bold text-white shadow-sm ring-1 ring-amber-300/40">
                <span className="h-1.5 w-1.5 rounded-full bg-white" />
                Only <span className="tabular-nums font-mono">{property.availableBeds}</span> {unitsLabel} left
              </span>
            ) : (
              <span className="inline-flex items-center gap-1.5 rounded-md bg-slate-900/85 backdrop-blur-md px-2 py-0.5 text-[11px] font-semibold text-white shadow-xs">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                <span className="tabular-nums font-mono">{property.availableBeds}</span> {unitsLabel} vacant
              </span>
            )}
          </div>
        </div>

        {/* Content Details: Scannable 3-Row Layout */}
        <div className="p-4 sm:p-5 space-y-2.5">
          {/* Row 1: Locality + Landmark Distance + Rating */}
          <div className="flex items-center justify-between text-xs gap-2">
            <div className="flex items-center gap-1 text-[#475569] truncate max-w-[70%]">
              <MapPin className="h-3.5 w-3.5 text-[#EA580C] shrink-0" />
              <span className="truncate font-semibold text-[#0F172A]">{property.locality}</span>
              {property.landmarkDistance ? (
                <span className="truncate text-[#64748B] text-[11px] hidden sm:inline">
                  • {property.landmarkDistance}
                </span>
              ) : (
                <span className="text-[#64748B] text-[11px]">, {property.city}</span>
              )}
            </div>

            {property.averageRating ? (
              <div className="flex items-center gap-1 font-bold text-[#0F172A] tabular-nums font-mono shrink-0">
                <Star className="h-3.5 w-3.5 fill-amber-500 text-amber-500" />
                <span>{property.averageRating.toFixed(1)}</span>
                <span className="text-[11px] text-[#64748B] font-normal font-sans">
                  ({property.reviewCount})
                </span>
              </div>
            ) : (
              <span className="text-[11px] text-[#64748B] font-medium shrink-0">Fresh</span>
            )}
          </div>

          {/* Row 2: Property Name + Room Sharing Types */}
          <div className="flex items-baseline justify-between gap-2">
            <h3 className="font-extrabold text-base text-[#0F172A] leading-snug line-clamp-1 tracking-[-0.03em] group-hover:text-[#EA580C] transition-colors flex-1">
              {property.name}
            </h3>
            {property.roomSharingTypes && property.roomSharingTypes.length > 0 && (
              <span className="text-[10px] font-bold text-[#64748B] bg-slate-100 px-2 py-0.5 rounded-md shrink-0">
                {property.roomSharingTypes.join(", ")}
              </span>
            )}
          </div>

          {/* Row 3: Deduplicated Amenities + Dealbreaker Highlight */}
          <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
            {dealbreakerTag && (
              <span className="inline-flex items-center gap-1 text-[10px] font-extrabold text-[#059669] bg-emerald-50 border border-emerald-200/80 px-2 py-0.5 rounded-md">
                <Sparkles className="h-2.5 w-2.5 text-[#059669]" />
                <span>{dealbreakerTag}</span>
              </span>
            )}

            {displayAmenities.slice(0, 3).map((amenity) => (
              <span
                key={amenity}
                className="inline-flex items-center gap-1 text-[11px] font-medium text-[#475569] bg-slate-50 border border-[#E2E8F0] px-2 py-0.5 rounded-md"
              >
                {AMENITY_ICONS[amenity] || null}
                <span>{amenity}</span>
              </span>
            ))}

            {displayAmenities.length > 3 && (
              <span className="text-[10px] font-semibold text-[#64748B] bg-slate-100 px-1.5 py-0.5 rounded-md">
                +{displayAmenities.length - 3}
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Action Footer: Price (Base vs True All-In) on Left, Compare + Contact on Right */}
      <div className="px-4 pb-4 sm:px-5 sm:pb-5 pt-3 border-t border-[#E2E8F0] flex items-center justify-between gap-2">
        {/* Left: Monthly Rent (Dynamic to showTrueCost) */}
        <div className="relative">
          {showTrueCost ? (
            <div>
              <div className="flex items-baseline gap-1">
                <span className="text-lg font-black text-[#059669] tabular-nums font-mono tracking-tight">
                  {formatINR(trueAllInCost)}
                </span>
                <span className="text-xs text-[#059669] font-semibold">/mo</span>
                <span className="ml-1 text-[9px] font-black uppercase tracking-wider text-[#059669] bg-emerald-50 border border-emerald-200 px-1.5 py-0.5 rounded">
                  All-In
                </span>
              </div>

              {/* Breakdown Tooltip */}
              <div
                className="relative inline-block mt-0.5 z-20 cursor-pointer"
                onMouseEnter={() => setShowCostTooltip(true)}
                onMouseLeave={() => setShowCostTooltip(false)}
              >
                <span className="text-[10px] text-[#475569] border-b border-dashed border-slate-400 font-mono">
                  ₹{property.monthlyRentMin} Rent + ₹{foodAddon} Food + ₹{elecAddon} Elec
                </span>

                {showCostTooltip && (
                  <div className="absolute bottom-full left-0 mb-2 w-52 rounded-xl bg-[#0F172A] p-2.5 text-[11px] leading-snug text-slate-200 shadow-xl border border-slate-700 z-30 pointer-events-none">
                    <p className="font-bold text-white pb-1 mb-1 border-b border-slate-800">
                      All-In True Cost Breakdown
                    </p>
                    <div className="space-y-1 text-slate-300">
                      <div className="flex justify-between">
                        <span>Base Rent:</span>
                        <span className="font-mono font-semibold text-white">
                          {formatINR(property.monthlyRentMin)}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span>Estimated Electricity:</span>
                        <span className="font-mono font-semibold text-white">
                          +{formatINR(elecAddon)}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span>Food / Mess Meals:</span>
                        <span className="font-mono font-semibold text-white">
                          +{formatINR(foodAddon)}
                        </span>
                      </div>
                      <div className="flex justify-between border-t border-slate-800 pt-1 text-white font-extrabold">
                        <span>Total Net Monthly:</span>
                        <span className="font-mono text-emerald-400">
                          {formatINR(trueAllInCost)}
                        </span>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          ) : (
            <div>
              <div className="flex items-baseline gap-1">
                <span className="text-lg font-black text-[#0F172A] tabular-nums font-mono tracking-tight">
                  {formatINR(property.monthlyRentMin)}
                </span>
                {property.monthlyRentMax > property.monthlyRentMin && (
                  <span className="text-xs text-[#64748B] font-normal tabular-nums font-mono">
                    – {formatINR(property.monthlyRentMax)}
                  </span>
                )}
                <span className="text-xs text-[#475569] font-semibold">/mo</span>
              </div>
              <p className="text-[10px] text-[#64748B] mt-0.5 tabular-nums">
                Deposit: <span className="font-mono font-medium text-[#334155]">{formatINR(property.securityDeposit)}</span> • Zero Brokerage
              </p>
            </div>
          )}
        </div>

        {/* Right: Compare Checkbox + Contact Owner CTA */}
        <div className="flex items-center gap-2 relative z-10 shrink-0">
          {/* Compare Checkbox */}
          {onCompareToggle && (
            <label
              onClick={(e) => e.stopPropagation()}
              className="inline-flex items-center gap-1.5 text-xs text-[#475569] hover:text-[#0F172A] cursor-pointer select-none bg-slate-50 border border-[#E2E8F0] px-2 py-1.5 rounded-lg transition-colors"
            >
              <input
                type="checkbox"
                checked={isComparing}
                onChange={() => onCompareToggle(property)}
                className="h-3.5 w-3.5 rounded border-[#E2E8F0] text-[#EA580C] focus:ring-[#EA580C] cursor-pointer"
              />
              <span className="text-[11px] font-bold">Compare</span>
            </label>
          )}

          {/* Contact Owner CTA */}
          <button
            type="button"
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              onOpenContact ? onOpenContact(property) : window.location.assign(`/properties/${property.slug}#contact`);
            }}
            className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-[#EA580C] px-3 py-1.5 text-xs font-bold text-white shadow-2xs hover:bg-[#C2410C] active:scale-95 transition-all cursor-pointer"
          >
            <Phone className="h-3 w-3 shrink-0" />
            <span>Contact</span>
          </button>
        </div>
      </div>
    </div>
  );
}
