"use client";

import * as React from "react";
import { createPortal } from "react-dom";
import Image from "next/image";
import Link from "next/link";
import {
  X,
  Heart,
  Calendar,
  Trash2,
  ArrowRight,
  ShieldCheck,
  MapPin,
  IndianRupee,
  Building,
  Scale,
  Sparkles,
  ExternalLink,
} from "lucide-react";
import { useShortlist } from "@/context/shortlist-context";
import { formatINR, PROPERTY_TYPE_LABELS } from "@/lib/utils";
import { Button } from "@/components/ui/button";

export function ShortlistDrawer() {
  const {
    shortlist,
    savedCount,
    isDrawerOpen,
    closeDrawer,
    removeSave,
    clearShortlist,
    openBookingModal,
  } = useShortlist();

  const [mounted, setMounted] = React.useState(false);

  React.useEffect(() => {
    setMounted(true);
  }, []);

  // Handle escape key and lock scroll
  React.useEffect(() => {
    if (!isDrawerOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeDrawer();
    };
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isDrawerOpen, closeDrawer]);

  if (!isDrawerOpen || !mounted) return null;

  // Comparison metrics across shortlisted stays
  const rents = shortlist.map((p) => p.monthlyRentMin);
  const minRent = rents.length > 0 ? Math.min(...rents) : 0;
  const maxRent = rents.length > 0 ? Math.max(...rents) : 0;
  const deposits = shortlist.map((p) => p.securityDeposit);
  const minDeposit = deposits.length > 0 ? Math.min(...deposits) : 0;

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="shortlist-drawer-title"
      className="fixed inset-0 z-[9999] flex justify-end bg-black/60 backdrop-blur-xs animate-in fade-in duration-200"
      onClick={closeDrawer}
    >
      {/* Drawer Container: Full slide-over on desktop, bottom-sheet on mobile (< 640px) */}
      <div
        className="relative w-full sm:max-w-md h-full bg-white shadow-2xl flex flex-col border-l border-[#E5E7EB] animate-in slide-in-from-right duration-300 ease-out sm:rounded-none max-sm:rounded-t-3xl max-sm:h-[92vh] max-sm:mt-auto"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Mobile drag handle indicator */}
        <div className="sm:hidden w-12 h-1.5 bg-[#E5E7EB] rounded-full mx-auto my-3 shrink-0" />

        {/* Drawer Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-[#E5E7EB] bg-[#FAF9F6] shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#E7F0E8] text-[#164E3B] border border-[#C8DEC9]">
              <Heart className="h-4 w-4 fill-[#164E3B] text-[#164E3B]" />
            </div>
            <div>
              <h2 id="shortlist-drawer-title" className="text-base font-extrabold text-[#202520]">
                Saved Shortlist
              </h2>
              <p className="text-xs text-[#6B7280]">
                {savedCount} {savedCount === 1 ? "stay" : "stays"} saved for quick review
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1">
            {savedCount > 0 && (
              <button
                type="button"
                onClick={clearShortlist}
                className="text-xs text-[#6B7280] hover:text-[#DC2626] font-semibold px-2 py-1.5 rounded-lg transition-colors cursor-pointer"
                title="Clear all saved stays"
              >
                Clear all
              </button>
            )}
            <button
              type="button"
              onClick={closeDrawer}
              className="p-2 rounded-xl text-[#6B7280] hover:text-[#202520] hover:bg-white transition-colors cursor-pointer min-h-[44px] min-w-[44px] flex items-center justify-center focus-visible:ring-2 focus-visible:ring-[#164E3B]"
              aria-label="Close shortlist drawer"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Quick Comparison Strip (if 2 or more stays saved) */}
        {savedCount >= 2 && (
          <div className="px-5 py-3 bg-[#E7F0E8]/50 border-b border-[#C8DEC9] shrink-0">
            <div className="flex items-center justify-between text-xs font-bold text-[#164E3B] mb-1.5">
              <span className="flex items-center gap-1">
                <Scale className="h-3.5 w-3.5" />
                Quick Metric Comparison
              </span>
              <span className="text-[11px] font-normal text-[#6B7280]">
                Across {savedCount} stays
              </span>
            </div>
            <div className="grid grid-cols-2 gap-2 text-xs">
              <div className="p-2 rounded-xl bg-white border border-[#C8DEC9]">
                <div className="text-[10px] text-[#6B7280] uppercase tracking-wider font-semibold">
                  Rent Range
                </div>
                <div className="text-xs font-black text-[#202520] font-mono mt-0.5">
                  {formatINR(minRent)} – {formatINR(maxRent)}
                </div>
              </div>
              <div className="p-2 rounded-xl bg-white border border-[#C8DEC9]">
                <div className="text-[10px] text-[#6B7280] uppercase tracking-wider font-semibold">
                  Lowest Deposit
                </div>
                <div className="text-xs font-black text-[#164E3B] font-mono mt-0.5">
                  {formatINR(minDeposit)}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Scrollable Shortlist Items */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-3 divide-y divide-[#E5E7EB]">
          {shortlist.length > 0 ? (
            shortlist.map((property) => {
              const photo =
                property.images && property.images.length > 0
                  ? property.images[0]
                  : property.primaryImageUrl ||
                    "https://images.unsplash.com/photo-1555854877-bab0e564b8d5?auto=format&fit=crop&w=400&q=80";

              return (
                <div
                  key={property.id}
                  className="pt-3 first:pt-0 flex gap-3 group items-start justify-between"
                >
                  {/* Thumbnail Photo */}
                  <Link
                    href={`/properties/${property.slug}`}
                    onClick={closeDrawer}
                    className="relative h-20 w-24 rounded-xl overflow-hidden shrink-0 bg-slate-100 border border-[#E5E7EB] group-hover:opacity-90 transition-opacity"
                  >
                    <Image
                      src={photo}
                      alt={property.name}
                      fill
                      sizes="96px"
                      className="object-cover"
                    />
                    <div className="absolute top-1 left-1 px-1.5 py-0.5 rounded text-[9px] font-bold bg-[#164E3B] text-white">
                      {PROPERTY_TYPE_LABELS[property.type] || property.type.toUpperCase()}
                    </div>
                  </Link>

                  {/* Stay Details */}
                  <div className="flex-1 min-w-0 pr-1">
                    <Link
                      href={`/properties/${property.slug}`}
                      onClick={closeDrawer}
                      className="text-sm font-extrabold text-[#202520] hover:text-[#164E3B] line-clamp-1 transition-colors"
                    >
                      {property.name}
                    </Link>

                    <div className="flex items-center gap-1 text-[11px] text-[#6B7280] mt-0.5">
                      <MapPin className="h-3 w-3 text-[#164E3B] shrink-0" />
                      <span className="truncate">
                        {property.locality}, {property.city}
                      </span>
                    </div>

                    <div className="flex items-baseline gap-1.5 mt-1.5">
                      <span className="text-sm font-black text-[#164E3B] font-mono">
                        {formatINR(property.monthlyRentMin)}
                      </span>
                      <span className="text-[10px] text-[#6B7280]">/mo</span>
                      <span className="text-[10px] text-[#6B7280] font-mono">
                        • ₹{property.securityDeposit} dep
                      </span>
                    </div>

                    {/* Action Buttons: Schedule Visit + Remove */}
                    <div className="flex items-center gap-2 mt-2">
                      <button
                        type="button"
                        onClick={() => {
                          openBookingModal(property);
                          closeDrawer();
                        }}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#164E3B] hover:bg-[#103C2E] text-white text-[11px] font-bold transition-colors cursor-pointer shadow-2xs"
                      >
                        <Calendar className="h-3 w-3" />
                        <span>Schedule Visit</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => removeSave(property.id)}
                        className="p-1 rounded-lg text-[#6B7280] hover:text-[#DC2626] hover:bg-slate-50 transition-colors cursor-pointer"
                        title="Remove from shortlist"
                        aria-label={`Remove ${property.name} from shortlist`}
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })
          ) : (
            /* Empty State */
            <div className="py-16 text-center space-y-4">
              <div className="h-16 w-16 rounded-full bg-[#FAF9F6] border border-[#E5E7EB] flex items-center justify-center mx-auto text-[#6B7280]">
                <Heart className="h-8 w-8 stroke-1 text-[#6B7280]" />
              </div>
              <div className="space-y-1 max-w-xs mx-auto">
                <h3 className="text-base font-extrabold text-[#202520]">
                  Your shortlist is empty
                </h3>
                <p className="text-xs text-[#6B7280] leading-relaxed">
                  Tap the heart icon on any stay to save and compare pricing, deposits, and visit slots in one place.
                </p>
              </div>
              <Button
                asChild
                onClick={closeDrawer}
                className="bg-[#164E3B] hover:bg-[#103C2E] text-white text-xs font-bold rounded-xl h-10 px-5"
              >
                <Link href="/properties">
                  <span>Browse Verified Stays</span>
                  <ArrowRight className="h-3.5 w-3.5 ml-1.5" />
                </Link>
              </Button>
            </div>
          )}
        </div>

        {/* Drawer Footer */}
        {shortlist.length > 0 && (
          <div className="p-4 border-t border-[#E5E7EB] bg-[#FAF9F6] space-y-2 shrink-0">
            <Button
              asChild
              onClick={closeDrawer}
              className="w-full bg-[#164E3B] hover:bg-[#103C2E] text-white text-xs font-bold rounded-xl h-11 justify-center shadow-xs"
            >
              <Link href="/properties">
                <span>Continue Browsing Stays</span>
                <ArrowRight className="h-3.5 w-3.5 ml-1.5" />
              </Link>
            </Button>
            <p className="text-[10px] text-center text-[#6B7280]">
              Zero Brokerage • 100% Direct Owner Contacts
            </p>
          </div>
        )}
      </div>
    </div>,
    document.body
  );
}
