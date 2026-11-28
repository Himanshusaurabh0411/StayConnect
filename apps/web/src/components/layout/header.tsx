"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X, Heart, Bell, Home, Plus, ShieldCheck, Fingerprint, Search, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { AadhaarVerificationModal } from "@/components/verification/aadhaar-verification-modal";
import { IndiaStateDistrictPicker } from "@/components/location/india-state-district-picker";
import { CommandPalette } from "@/components/search/command-palette";
import { useShortlist } from "@/context/shortlist-context";
import { cn } from "@/lib/utils";

export function Header() {
  const pathname = usePathname();
  const { savedCount, openDrawer } = useShortlist();
  const [mobileMenuOpen, setMobileMenuOpen] = React.useState(false);
  const [aadhaarModalOpen, setAadhaarModalOpen] = React.useState(false);
  const [isAadhaarVerified, setIsAadhaarVerified] = React.useState(false);
  const [indiaPickerOpen, setIndiaPickerOpen] = React.useState(false);
  const [isCommandPaletteOpen, setIsCommandPaletteOpen] = React.useState(false);
  const [isScrolled, setIsScrolled] = React.useState(false);

  // Smooth scroll listener for frosted-glass header transition past 40px
  React.useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 40);
    };
    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // Global Cmd+K / Ctrl+K keyboard shortcut listener
  React.useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === "k") {
        e.preventDefault();
        setIsCommandPaletteOpen((prev) => !prev);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  // Sync Aadhaar verification status from localStorage
  React.useEffect(() => {
    const checkAadhaar = () => {
      try {
        setIsAadhaarVerified(localStorage.getItem("stayconnect_aadhaar_verified") === "true");
      } catch {}
    };

    checkAadhaar();
    window.addEventListener("stayconnect_aadhaar_updated", checkAadhaar);
    return () => window.removeEventListener("stayconnect_aadhaar_updated", checkAadhaar);
  }, []);

  const navLinks = [
    { label: "Find Stays", href: "/properties" },
    { label: "Roommates", href: "/roommates" },
    { label: "Host Dashboard", href: "/dashboard" },
  ];

  return (
    <>
      <header
        className={cn(
          "sticky top-0 z-40 w-full transition-[background-color,border-color,box-shadow,backdrop-filter] duration-300",
          isScrolled
            ? "border-b border-[#E5E7EB] bg-white/95 backdrop-blur-md shadow-xs"
            : "border-b border-transparent bg-[#F7F6F1]/85 backdrop-blur-xs"
        )}
      >
      <div className="container-app flex h-16 items-center justify-between">
        {/* Brand Logo with Forest Green House Icon */}
        <Link href="/" className="flex items-center gap-2.5 group">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#164E3B] text-white shadow-xs group-hover:bg-[#103C2E] transition-colors">
            <Home className="h-5 w-5 text-white" />
          </div>
          <div className="flex flex-col">
            <span className="text-xl font-extrabold tracking-[-0.025em] text-[#202520] leading-none">
              Stay<span className="text-[#164E3B]">Connect</span>
            </span>
            <span className="text-[10px] font-semibold text-[#6B7280] tracking-wider uppercase mt-0.5">
              Verified Stays • India
            </span>
          </div>
        </Link>

        {/* Center Desktop Navigation */}
        <nav className="hidden md:flex items-center gap-1 lg:gap-2">
          {navLinks.map((link) => {
            const isActive =
              link.href === "/" ? pathname === "/" : pathname.startsWith(link.href);
            return (
              <Link
                key={link.href}
                href={link.href}
                className={cn(
                  "px-3.5 py-1.5 rounded-xl text-sm font-semibold transition-all relative flex items-center gap-1.5",
                  isActive
                    ? "text-[#164E3B] bg-[#E7F0E8] font-bold"
                    : "text-[#6B7280] hover:text-[#202520] hover:bg-[#F7F6F1]"
                )}
              >
                <span>{link.label}</span>
              </Link>
            );
          })}
        </nav>

        {/* Right Action Controls: Search, Heart, Bell, Sign In */}
        <div className="hidden sm:flex items-center gap-2">
          {/* Global Search Cmd+K Quick Trigger */}
          <button
            type="button"
            onClick={() => setIsCommandPaletteOpen(true)}
            className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl text-xs font-semibold text-[#6B7280] bg-[#FAF9F6] border border-[#E5E7EB] hover:border-[#164E3B]/40 hover:text-[#202520] hover:bg-white transition-all cursor-pointer shadow-2xs"
            title="Global search across cities and budget (Cmd+K)"
          >
            <Search className="h-3.5 w-3.5 text-[#164E3B]" />
            <span className="hidden xl:inline">Search Stays &amp; Hubs</span>
            <span className="xl:hidden">Search</span>
            <kbd className="px-1.5 py-0.5 rounded text-[10px] font-mono font-bold bg-white border border-[#E5E7EB] text-[#6B7280]">
              ⌘K
            </kbd>
          </button>

          {/* AI Search Agent Trigger */}
          <button
            type="button"
            onClick={() => {
              window.dispatchEvent(new KeyboardEvent("keydown", { key: "j", metaKey: true }));
            }}
            className="hidden xl:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold text-[#164E3B] bg-emerald-50 border border-emerald-200 hover:bg-emerald-100 transition-all cursor-pointer shadow-2xs"
            title="Ask AI Search Agent (Cmd+J)"
          >
            <Sparkles className="h-3.5 w-3.5 text-amber-500 animate-pulse" />
            <span>AI Search</span>
            <kbd className="px-1 py-0.2 rounded text-[9px] font-mono font-bold bg-white border border-emerald-200 text-[#164E3B]">
              ⌘J
            </kbd>
          </button>

          {/* All India State & District Directory Quick Button */}
          <button
            type="button"
            onClick={() => setIndiaPickerOpen(true)}
            className="hidden lg:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold text-[#164E3B] bg-[#E7F0E8] border border-[#C8DEC9] hover:bg-[#D8EADB] transition-all cursor-pointer shadow-2xs active:scale-95"
            title="Explore All 28 States & 8 UTs Districts"
          >
            <span className="text-sm">🇮🇳</span>
            <span>36 States</span>
          </button>

          {/* Shortlist Drawer Trigger with dynamic counter */}
          <button
            type="button"
            onClick={openDrawer}
            className="relative flex h-9 w-9 items-center justify-center rounded-xl border border-[#E5E7EB] text-[#202520] hover:bg-[#F7F6F1] hover:text-[#164E3B] transition-colors cursor-pointer"
            aria-label="Open saved shortlist drawer"
          >
            <Heart className={cn("h-4 w-4", savedCount > 0 ? "fill-[#F4A261] text-[#F4A261]" : "text-[#202520]")} />
            {savedCount > 0 && (
              <span className="absolute -top-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-[#164E3B] text-[9px] font-bold text-white shadow-2xs animate-in zoom-in">
                {savedCount}
              </span>
            )}
          </button>

          {/* Notifications button */}
          <button
            type="button"
            className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#E5E7EB] text-[#202520] hover:bg-[#F7F6F1] hover:text-[#164E3B] transition-colors cursor-pointer"
            aria-label="Notifications"
          >
            <Bell className="h-4 w-4 text-[#202520]" />
          </button>

          {/* Aadhaar Verification Pill */}
          {isAadhaarVerified ? (
            <button
              type="button"
              onClick={() => setAadhaarModalOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#E7F0E8] border border-[#C8DEC9] px-2.5 py-1.5 text-xs font-extrabold text-[#164E3B] hover:bg-[#d8e8da] transition-colors cursor-pointer shadow-2xs"
              title="Aadhaar KYC Verified"
            >
              <ShieldCheck className="h-4 w-4 text-[#164E3B]" />
              <span className="hidden md:inline">Aadhaar Verified</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setAadhaarModalOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-300 bg-white px-2.5 py-1.5 text-xs font-bold text-[#164E3B] hover:bg-[#E7F0E8] transition-colors shadow-2xs cursor-pointer"
              title="Verify your Aadhaar with UIDAI"
            >
              <Fingerprint className="h-4 w-4 text-[#164E3B]" />
              <span className="hidden md:inline">Verify Aadhaar</span>
            </button>
          )}

          {/* Sign In Pill Button */}
          <Button
            size="sm"
            asChild
            className="bg-[#164E3B] hover:bg-[#103C2E] text-white font-bold text-xs h-9 px-4 rounded-xl shadow-xs transition-colors"
          >
            <Link href="/auth/login">Sign In</Link>
          </Button>
        </div>

        {/* Mobile Menu Toggle Button */}
        <div className="flex items-center gap-1 sm:hidden">
          <button
            type="button"
            onClick={openDrawer}
            className="relative flex h-11 w-11 items-center justify-center rounded-xl border border-[#E5E7EB] text-[#202520] active:scale-95 transition-transform cursor-pointer"
            aria-label="Open saved shortlist drawer"
          >
            <Heart className={cn("h-4 w-4", savedCount > 0 ? "fill-[#F4A261] text-[#F4A261]" : "text-[#202520]")} />
            {savedCount > 0 && (
              <span className="absolute top-1.5 right-1.5 flex h-4 w-4 items-center justify-center rounded-full bg-[#164E3B] text-[9px] font-bold text-white shadow-2xs">
                {savedCount}
              </span>
            )}
          </button>
          <button
            type="button"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="h-11 w-11 flex items-center justify-center rounded-xl text-[#202520] hover:bg-[#F7F6F1] active:scale-95 transition-transform cursor-pointer"
            aria-label="Toggle mobile menu"
            aria-expanded={mobileMenuOpen}
          >
            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer Navigation */}
      {mobileMenuOpen && (
        <div className="sm:hidden border-t border-[#E5E7EB] bg-white px-4 py-4 space-y-3 animate-in slide-in-from-top-2">
          {/* Quick Search trigger in mobile drawer */}
          <button
            type="button"
            onClick={() => {
              setMobileMenuOpen(false);
              setIsCommandPaletteOpen(true);
            }}
            className="w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl bg-[#FAF9F6] border border-[#E5E7EB] text-xs font-semibold text-[#6B7280]"
          >
            <span className="flex items-center gap-2">
              <Search className="h-4 w-4 text-[#164E3B]" />
              <span>Search localities, stays, budget...</span>
            </span>
            <kbd className="px-1.5 py-0.5 rounded text-[10px] font-mono font-bold bg-white border border-[#E5E7EB]">
              ⌘K
            </kbd>
          </button>

          <nav className="flex flex-col space-y-1">
            {navLinks.map((link) => {
              const isActive =
                link.href === "/" ? pathname === "/" : pathname.startsWith(link.href);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className={cn(
                    "px-3 py-2 rounded-lg text-sm font-semibold transition-colors flex items-center justify-between",
                    isActive ? "text-[#164E3B] bg-[#E7F0E8] font-bold" : "text-[#6B7280] hover:text-[#202520]"
                  )}
                >
                  <span>{link.label}</span>
                </Link>
              );
            })}
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                openDrawer();
              }}
              className="w-full text-left px-3 py-2 rounded-lg text-sm font-semibold text-[#6B7280] hover:text-[#202520] flex items-center justify-between cursor-pointer"
            >
              <span>Saved Shortlist</span>
              {savedCount > 0 && (
                <span className="text-xs font-bold text-white bg-[#164E3B] px-2 py-0.5 rounded-full">
                  {savedCount}
                </span>
              )}
            </button>
            <Link
              href="/safety"
              onClick={() => setMobileMenuOpen(false)}
              className="px-3 py-2 rounded-lg text-sm font-semibold text-[#6B7280] hover:text-[#202520]"
            >
              Trust &amp; Safety
            </Link>
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                setIndiaPickerOpen(true);
              }}
              className="w-full text-left px-3 py-2 rounded-lg text-sm font-semibold text-[#164E3B] bg-[#E7F0E8] flex items-center justify-between"
            >
              <span>🇮🇳 Browse All 36 States &amp; Districts</span>
              <span className="text-xs bg-[#164E3B] text-white px-1.5 py-0.5 rounded font-mono">780+</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                setAadhaarModalOpen(true);
              }}
              className="w-full text-left px-3 py-2 rounded-lg text-sm font-semibold text-[#164E3B] bg-[#E7F0E8] flex items-center justify-between"
            >
              <span>{isAadhaarVerified ? "✓ Aadhaar Verified" : "Verify Aadhaar with UIDAI"}</span>
              <ShieldCheck className="h-4 w-4" />
            </button>
          </nav>

          <div className="pt-2 border-t border-[#E5E7EB] flex flex-col gap-2">
            <Button
              asChild
              className="w-full bg-[#164E3B] hover:bg-[#103C2E] text-white font-bold text-xs h-9 rounded-xl justify-center"
            >
              <Link href="/auth/login" onClick={() => setMobileMenuOpen(false)}>
                Sign In
              </Link>
            </Button>
            <Button
              variant="outline"
              asChild
              className="w-full border-[#E5E7EB] text-[#202520] font-bold text-xs h-9 rounded-xl justify-center"
            >
              <Link href="/owner" onClick={() => setMobileMenuOpen(false)}>
                <Plus className="mr-1 h-3.5 w-3.5 text-[#164E3B]" />
                Post Property (Free)
              </Link>
            </Button>
          </div>
        </div>
      )}

      </header>

      {/* India 28 States & 8 UTs District Navigator Modal */}
      <IndiaStateDistrictPicker
        isOpen={indiaPickerOpen}
        onClose={() => setIndiaPickerOpen(false)}
      />

      {/* Aadhaar Verification Modal */}
      <AadhaarVerificationModal
        isOpen={aadhaarModalOpen}
        onClose={() => setAadhaarModalOpen(false)}
      />
      {/* Global Command Search (Cmd+K) Modal */}
      <CommandPalette
        isOpen={isCommandPaletteOpen}
        onClose={() => setIsCommandPaletteOpen(false)}
      />
    </>
  );
}
