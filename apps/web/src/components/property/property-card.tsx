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
  ArrowRight,
  Sparkles,
  Flame,
  Scale,
  MessageCircle,
  Eye,
} from "lucide-react";
import { formatINR, PROPERTY_TYPE_LABELS, GENDER_LABELS } from "@/lib/utils";
import type { PropertyCardData } from "@/data/types";
import { triggerToast } from "@/components/ui/toast-provider";

interface PropertyCardProps {
  property: PropertyCardData;
  layout?: "horizontal" | "vertical";
  showTrueCost?: boolean;
  isComparing?: boolean;
  onCompareToggle?: (property: PropertyCardData) => void;
  onOpenContact?: (property: PropertyCardData) => void;
  onQuickView?: (property: PropertyCardData) => void;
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
  layout = "horizontal",
  showTrueCost = false,
  isComparing = false,
  onCompareToggle,
  onOpenContact,
  onQuickView,
  onHover,
  isHoveredOnMap = false,
}: PropertyCardProps) {
  const [isSaved, setIsSaved] = React.useState(false);
  const [isHeartBursting, setIsHeartBursting] = React.useState(false);
  const [currentImageIndex, setCurrentImageIndex] = React.useState(0);

  // Sync wishlist from localStorage
  React.useEffect(() => {
    try {
      const saved = localStorage.getItem(`stayconnect_fav_${property.id}`);
      if (saved === "true") setIsSaved(true);
    } catch {}
  }, [property.id]);

  // Collect photos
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
    if (next) {
      setIsHeartBursting(true);
      setTimeout(() => setIsHeartBursting(false), 350);
    }
    try {
      localStorage.setItem(`stayconnect_fav_${property.id}`, String(next));
      window.dispatchEvent(new Event("storage"));
      triggerToast(next ? "Saved to Wishlist!" : "Removed from Wishlist", "success");
    } catch {}
  };

  // Deduplicate amenity tags
  const displayAmenities = React.useMemo(() => {
    const rawAmenities = property.amenities || [];
    const foodKeywords = ["food", "meals", "food included"];
    const filtered = rawAmenities.filter(
      (item) => !foodKeywords.includes(item.toLowerCase().trim())
    );
    // ensure meals is displayed if hasFood
    if (property.hasFood && !filtered.includes("Meals")) {
      filtered.unshift("Meals");
    }
    return filtered;
  }, [property.amenities, property.hasFood]);

  // True cost calculation
  const elecAddon = property.electricityEstimate ?? 600;
  const foodAddon = property.hasFood ? (property.foodCostEstimate ?? 2000) : 0;
  const trueAllInCost = property.monthlyRentMin + elecAddon + foodAddon;

  // Sharing text
  const sharingText = property.roomSharingTypes && property.roomSharingTypes.length > 0
    ? property.roomSharingTypes[0]
    : "2 sharing";

  const isHorizontal = layout === "horizontal";

  return (
    <div
      onMouseEnter={() => onHover?.(property.id)}
      onMouseLeave={() => onHover?.(null)}
      className={`group relative rounded-2xl border bg-white overflow-hidden transition-all duration-240 ease-spring card-hover-system active:scale-[0.99] ${
        isHoveredOnMap
          ? "border-[#164E3B] shadow-xl ring-2 ring-[#164E3B]/20 scale-[1.01]"
          : "border-[#E5E7EB] hover:border-[#164E3B]/40"
      } ${isHorizontal ? "flex flex-col sm:flex-row" : "flex flex-col justify-between"}`}
    >
      {/* Clickable Overlay Link covering whole card */}
      <Link
        href={`/properties/${property.slug}`}
        className="absolute inset-0 z-0"
        aria-label={`View details for ${property.name}`}
      >
        <span className="sr-only">View {property.name}</span>
      </Link>

      {/* ── Photo Area ── */}
      <div
        className={`relative bg-[#F7F6F1] overflow-hidden select-none shrink-0 ${
          isHorizontal
            ? "w-full sm:w-[220px] lg:w-[240px] aspect-[16/10] sm:aspect-auto sm:min-h-[180px]"
            : "w-full aspect-[16/10]"
        }`}
      >
        <div className="relative h-full w-full">
          <Image
            src={photos[currentImageIndex] || photos[0]}
            alt={`${property.name} - Photo ${currentImageIndex + 1}`}
            fill
            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
            className="object-cover transition-transform duration-320 ease-spring group-hover:scale-[1.03]"
            priority={false}
          />
        </div>

        {/* Subtle dark gradient overlay for top badge contrast */}
        <div className="pointer-events-none absolute inset-x-0 top-0 h-14 bg-gradient-to-b from-black/50 via-black/20 to-transparent z-10" />

        {/* Top Left Badge: Verified Stay or Popular */}
        <div className="absolute top-2.5 left-2.5 flex items-center gap-1.5 z-20">
          {property.isVerified ? (
            <span className="inline-flex items-center gap-1 rounded-md bg-white/95 backdrop-blur-md px-2 py-0.5 text-[10px] font-extrabold text-[#164E3B] shadow-xs border border-emerald-100">
              <ShieldCheck className="h-3 w-3 text-[#164E3B]" />
              Verified Stay
            </span>
          ) : (
            <span className="inline-flex items-center gap-1 rounded-md bg-[#F4A261] text-[#202520] px-2 py-0.5 text-[10px] font-extrabold shadow-xs">
              <Flame className="h-3 w-3 text-[#202520]" />
              Popular
            </span>
          )}
        </div>

        {/* Top Right Wishlist & Compare Buttons */}
        <div className="absolute top-2.5 right-2.5 z-20 flex items-center gap-1.5">
          {onCompareToggle && (
            <button
              type="button"
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                onCompareToggle(property);
              }}
              className={`flex h-7 px-2.5 items-center gap-1 rounded-full text-[10px] font-extrabold shadow-xs backdrop-blur-md transition-all active:scale-90 cursor-pointer ${
                isComparing
                  ? "bg-[#164E3B] text-white ring-2 ring-white shadow-md"
                  : "bg-white/90 text-[#202520] hover:bg-white hover:text-[#164E3B]"
              }`}
              aria-label={isComparing ? "Remove from comparison" : "Add to comparison"}
            >
              <Scale className="h-3.5 w-3.5" />
              <span>{isComparing ? "Comparing" : "Compare"}</span>
            </button>
          )}

          <button
            type="button"
            onClick={handleWishlistToggle}
            className="flex h-7 w-7 items-center justify-center rounded-full bg-white/90 backdrop-blur-md text-[#202520] shadow-xs hover:bg-white hover:text-[#F4A261] active:scale-90 transition-all cursor-pointer relative"
            aria-label="Save to wishlist"
          >
            {isHeartBursting && (
              <span className="absolute inset-0 rounded-full bg-[#F4A261]/30 animate-pulse-ring pointer-events-none" />
            )}
            <Heart
              className={`h-3.5 w-3.5 transition-colors ${
                isHeartBursting ? "animate-heart-burst" : ""
              } ${
                isSaved ? "fill-[#F4A261] text-[#F4A261]" : "text-[#202520]"
              }`}
            />
          </button>
        </div>

        {/* Bottom Left Photo Tag: Accommodation Type + Sharing */}
        <div className="absolute bottom-2.5 left-2.5 z-20 flex items-center gap-1.5">
          <span className="inline-flex items-center gap-1 rounded-md bg-black/60 backdrop-blur-md px-2 py-0.5 text-[10px] font-bold text-white shadow-xs">
            <span>
              {property.type === "pg"
                ? "🏠 PG"
                : property.type === "hostel"
                ? "🛏️ Hostel"
                : property.type === "flat"
                ? "🏢 Flat"
                : "✨ Co-living"}
            </span>
            <span className="text-white/60">•</span>
            <span className="capitalize">{sharingText}</span>
          </span>
        </div>

        {/* Quick View Floating Pill on Image (Visible on hover) */}
        {onQuickView && (
          <div className="absolute inset-0 z-20 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none">
            <button
              type="button"
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                onQuickView(property);
              }}
              className="pointer-events-auto inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/95 backdrop-blur-md text-[#164E3B] text-xs font-extrabold shadow-lg hover:bg-white hover:scale-105 active:scale-95 transition-all cursor-pointer border border-[#C8DEC9]"
              aria-label={`Quick view ${property.name}`}
            >
              <Eye className="h-3.5 w-3.5 text-[#164E3B]" />
              <span>Quick View</span>
            </button>
          </div>
        )}

        {/* Carousel Next / Prev Controls (Visible on hover if multi-photo) */}
        {photos.length > 1 && (
          <>
            <button
              type="button"
              onClick={handlePrevImage}
              className="absolute left-2 top-1/2 -translate-y-1/2 z-20 flex h-6 w-6 items-center justify-center rounded-full bg-white/90 text-[#202520] shadow-md opacity-0 group-hover:opacity-100 hover:bg-white hover:scale-110 active:scale-90 transition-all duration-150 cursor-pointer"
              aria-label="Previous photo"
            >
              <ChevronLeft className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={handleNextImage}
              className="absolute right-2 top-1/2 -translate-y-1/2 z-20 flex h-6 w-6 items-center justify-center rounded-full bg-white/90 text-[#202520] shadow-md opacity-0 group-hover:opacity-100 hover:bg-white hover:scale-110 active:scale-90 transition-all duration-150 cursor-pointer"
              aria-label="Next photo"
            >
              <ChevronRight className="h-3.5 w-3.5" />
            </button>

            {/* Dots with Smooth Spring Expansion */}
            <div className="absolute bottom-2.5 right-2.5 z-20 flex items-center gap-1.5 p-1 rounded-full bg-black/30 backdrop-blur-xs">
              {photos.map((_, idx) => (
                <span
                  key={idx}
                  className={`h-1.5 rounded-full transition-all duration-240 ease-spring ${
                    idx === currentImageIndex ? "w-4 bg-white shadow-xs" : "w-1.5 bg-white/50"
                  }`}
                />
              ))}
            </div>
          </>
        )}
      </div>

      {/* ── Content Details ── */}
      <div className="p-3.5 sm:p-4 flex-1 flex flex-col justify-between space-y-2">
        {/* Row 1: Title + Zero Brokerage Pill */}
        <div>
          <div className="flex items-start justify-between gap-2">
            <h3 className="font-extrabold text-sm sm:text-base text-[#202520] leading-snug line-clamp-1 tracking-tight group-hover:text-[#164E3B] transition-colors">
              {property.name}
            </h3>
            <span className="inline-flex items-center gap-1 text-[10px] font-extrabold text-[#164E3B] bg-[#E7F0E8] border border-[#C8DEC9] px-2 py-0.5 rounded-full shrink-0">
              <ShieldCheck className="h-3 w-3 text-[#164E3B]" />
              Zero Brokerage
            </span>
          </div>

          {/* Row 2: Location + Distance + Student Proximity Badge */}
          <div className="flex items-center flex-wrap gap-1.5 text-xs text-[#6B7280] mt-1">
            <div className="flex items-center gap-1 truncate">
              <MapPin className="h-3.5 w-3.5 text-[#164E3B] shrink-0" />
              <span className="font-semibold text-[#202520]">{property.locality}, {property.city}</span>
            </div>
            {property.landmarkDistance && (
              <span className="inline-flex items-center gap-1 text-[10px] font-bold text-[#164E3B] bg-[#E7F0E8] border border-[#C8DEC9] px-2 py-0.5 rounded-md shrink-0">
                <span>📍 {property.landmarkDistance.replace("from ", "").slice(0, 30)}</span>
              </span>
            )}
          </div>

          {/* Row 3: Rating */}
          <div className="flex items-center gap-1 mt-1 text-xs font-bold text-[#202520] tabular-nums font-mono">
            <Star className="h-3.5 w-3.5 fill-[#F4A261] text-[#F4A261]" />
            <span>{property.averageRating ? property.averageRating.toFixed(1) : "4.5"}</span>
            <span className="text-[11px] text-[#6B7280] font-normal font-sans">
              ({property.reviewCount || 120} reviews)
            </span>
          </div>
        </div>

        {/* Row 4: Pricing & Deposit + CTA Action Buttons */}
        <div className="pt-2 border-t border-[#E5E7EB] flex items-center justify-between gap-2">
          {/* Price */}
          <div>
            <div className="flex items-baseline gap-1">
              <span className="text-base sm:text-lg font-black text-[#164E3B] tabular-nums font-mono tracking-tight">
                {formatINR(showTrueCost ? trueAllInCost : property.monthlyRentMin)}
              </span>
              <span className="text-xs text-[#6B7280] font-medium">/ mo</span>
              {showTrueCost && (
                <span className="text-[9px] font-extrabold text-[#164E3B] bg-[#E7F0E8] border border-[#C8DEC9] px-1.5 py-0.5 rounded ml-1 animate-in fade-in">
                  All-In
                </span>
              )}
            </div>
            <p className="text-[10px] text-[#6B7280] tabular-nums font-mono">
              ₹{property.securityDeposit} deposit • {sharingText}
            </p>
          </div>

          {/* Action Buttons: Quick Connect + View Details */}
          <div className="flex items-center gap-1.5 relative z-10 shrink-0">
            {onOpenContact && (
              <button
                type="button"
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  onOpenContact(property);
                }}
                className="inline-flex items-center gap-1 rounded-xl border border-[#C8DEC9] bg-[#E7F0E8] hover:bg-[#D8EADB] text-[#164E3B] px-2.5 py-1.5 text-xs font-bold transition-all active:scale-95 cursor-pointer shadow-2xs"
                title="Connect directly with verified owner (No Brokerage)"
              >
                <MessageCircle className="h-3.5 w-3.5" />
                <span className="hidden md:inline">Connect</span>
              </button>
            )}

            {onQuickView && (
              <button
                type="button"
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  onQuickView(property);
                }}
                className="inline-flex items-center gap-1 rounded-xl border border-[#E5E7EB] bg-white hover:bg-[#FAF9F6] text-[#202520] px-2.5 py-1.5 text-xs font-bold transition-all active:scale-95 cursor-pointer shadow-2xs"
                title="Quick preview stay details"
              >
                <Eye className="h-3.5 w-3.5 text-[#164E3B]" />
                <span className="hidden sm:inline">Quick View</span>
              </button>
            )}

            <button
              type="button"
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                window.location.assign(`/properties/${property.slug}`);
              }}
              className="inline-flex items-center gap-1 rounded-xl bg-[#164E3B] px-3 py-1.5 text-xs font-bold text-white shadow-2xs hover:bg-[#103C2E] active:scale-95 transition-all cursor-pointer"
            >
              <span>View Details</span>
              <ArrowRight className="h-3 w-3" />
            </button>
          </div>
        </div>

        {/* Row 5: Amenities Icons Row */}
        <div className="flex items-center gap-3 pt-1 border-t border-[#F7F6F1] text-[11px] text-[#6B7280]">
          {displayAmenities.slice(0, 5).map((amenity) => (
            <span key={amenity} className="inline-flex items-center gap-1">
              {AMENITY_ICONS[amenity] || null}
              <span className="text-[10px] hidden sm:inline">{amenity}</span>
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}
