"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X, Heart, Home, Plus, ShieldCheck, Fingerprint, Search, MapPin } from "lucide-react";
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
  const [scrollY, setScrollY] = React.useState(0);

  const isHomePage = pathname === "/";
  const isOverDarkHero = isHomePage && scrollY < 320;
  const isScrolled = scrollY > 40;

  React.useEffect(() => {
    const handleScroll = () => {
      setScrollY(window.scrollY || 0);
    };
    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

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
          "z-40 w-full transition-[background-color,border-color,box-shadow,color] duration-300",
          isHomePage ? "fixed top-0 left-0 right-0" : "sticky top-0",
          isOverDarkHero
            ? "border-b border-white/10 bg-[#070d0b]/55 backdrop-blur-md text-white"
            : isScrolled || !isHomePage
            ? "border-b border-[#E5E7EB] bg-white/95 backdrop-blur-md shadow-xs text-[#202520]"
            : "border-b border-[#E5E7EB] bg-[#FAF9F5]/90 backdrop-blur-md text-[#202520]"
        )}
      >
        <div className="container-app flex h-16 items-center justify-between">
          {/* Brand Logo */}
          <Link href="/" className="flex items-center gap-2.5 group">
            <div
              className={cn(
                "flex h-8 w-8 items-center justify-center rounded-lg transition-colors",
                isOverDarkHero
                  ? "bg-emerald-500/20 border border-emerald-400/30 text-emerald-400"
                  : "bg-[#164E3B] text-white group-hover:bg-[#103C2E]"
              )}
            >
              <Home className="h-4 w-4" />
            </div>
            <span
              className={cn(
                "text-lg font-extrabold tracking-[-0.025em] transition-colors",
                isOverDarkHero ? "text-white" : "text-[#202520]"
              )}
            >
              Stay
              <span className={isOverDarkHero ? "text-emerald-400" : "text-[#164E3B]"}>
                Connect
              </span>
            </span>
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
                    isOverDarkHero
                      ? isActive
                        ? "text-emerald-400 bg-white/10 font-bold"
                        : "text-white/85 hover:text-white hover:bg-white/10"
                      : isActive
                      ? "text-[#164E3B] bg-[#E7F0E8] font-bold"
                      : "text-[#6B7280] hover:text-[#202520] hover:bg-[#F7F6F1]"
                  )}
                >
                  <span>{link.label}</span>
                </Link>
              );
            })}
          </nav>

          {/* Right Action Controls */}
          <div className="hidden sm:flex items-center gap-2">
            <button
              type="button"
              onClick={() => setIsCommandPaletteOpen(true)}
              className={cn(
                "inline-flex items-center gap-2 px-3 py-1.5 rounded-xl text-xs font-semibold border transition-colors cursor-pointer",
                isOverDarkHero
                  ? "text-white/90 bg-white/10 border-white/15 hover:bg-white/20"
                  : "text-[#6B7280] bg-white border-[#E5E7EB] hover:border-[#164E3B]/40 hover:text-[#202520]"
              )}
              title="Search stays and hubs"
            >
              <Search className={cn("h-3.5 w-3.5", isOverDarkHero ? "text-emerald-400" : "text-[#164E3B]")} />
              <span className="hidden xl:inline">Search Stays &amp; Hubs</span>
              <span className="xl:hidden">Search</span>
            </button>

            <button
              type="button"
              onClick={() => setIndiaPickerOpen(true)}
              className={cn(
                "hidden lg:inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl text-xs font-semibold transition-colors cursor-pointer",
                isOverDarkHero
                  ? "text-white/90 hover:bg-white/10"
                  : "text-[#202520] hover:bg-[#F7F6F1]"
              )}
              title="Browse states and districts across India"
            >
              <MapPin className={cn("h-3.5 w-3.5", isOverDarkHero ? "text-emerald-400" : "text-[#164E3B]")} />
              <span>All India</span>
            </button>

            <button
              type="button"
              onClick={openDrawer}
              className={cn(
                "relative flex h-9 w-9 items-center justify-center rounded-xl border transition-colors cursor-pointer",
                isOverDarkHero
                  ? "border-white/15 text-white hover:bg-white/10"
                  : "border-[#E5E7EB] text-[#202520] hover:bg-[#F7F6F1] hover:text-[#164E3B]"
              )}
              aria-label="Open saved shortlist drawer"
            >
              <Heart
                className={cn(
                  "h-4 w-4",
                  savedCount > 0
                    ? "fill-[#F4A261] text-[#F4A261]"
                    : isOverDarkHero
                    ? "text-white"
                    : "text-[#202520]"
                )}
              />
              {savedCount > 0 && (
                <span className="absolute -top-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-emerald-500 text-[9px] font-bold text-[#070d0b]">
                  {savedCount}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={() => setAadhaarModalOpen(true)}
              className={cn(
                "inline-flex items-center gap-1.5 rounded-xl border px-2.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer",
                isOverDarkHero
                  ? "border-white/15 bg-white/10 text-white hover:bg-white/20"
                  : "border-[#E5E7EB] bg-white text-[#202520] hover:bg-[#F7F6F1]"
              )}
              title={isAadhaarVerified ? "Aadhaar Verified" : "Verify Aadhaar"}
            >
              {isAadhaarVerified ? (
                <ShieldCheck className={cn("h-3.5 w-3.5", isOverDarkHero ? "text-emerald-400" : "text-[#164E3B]")} />
              ) : (
                <Fingerprint className={cn("h-3.5 w-3.5", isOverDarkHero ? "text-emerald-400" : "text-[#164E3B]")} />
              )}
              <span className="hidden md:inline">
                {isAadhaarVerified ? "Verified" : "Verify ID"}
              </span>
            </button>

            <Button
              size="sm"
              asChild
              className={cn(
                "font-bold text-xs h-9 px-4 rounded-xl transition-colors",
                isOverDarkHero
                  ? "bg-emerald-400 hover:bg-emerald-300 text-[#070d0b]"
                  : "bg-[#164E3B] hover:bg-[#103C2E] text-white"
              )}
            >
              <Link href="/auth/login">Sign In</Link>
            </Button>
          </div>

          {/* Mobile Menu Toggle Button */}
          <div className="flex items-center gap-1 sm:hidden">
            <button
              type="button"
              onClick={openDrawer}
              className={cn(
                "relative flex h-11 w-11 items-center justify-center rounded-xl border active:scale-95 transition-transform cursor-pointer",
                isOverDarkHero ? "border-white/15 text-white" : "border-[#E5E7EB] text-[#202520]"
              )}
              aria-label="Open saved shortlist drawer"
            >
              <Heart
                className={cn(
                  "h-4 w-4",
                  savedCount > 0
                    ? "fill-[#F4A261] text-[#F4A261]"
                    : isOverDarkHero
                    ? "text-white"
                    : "text-[#202520]"
                )}
              />
              {savedCount > 0 && (
                <span className="absolute top-1.5 right-1.5 flex h-4 w-4 items-center justify-center rounded-full bg-emerald-500 text-[9px] font-bold text-[#070d0b]">
                  {savedCount}
                </span>
              )}
            </button>
            <button
              type="button"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className={cn(
                "h-11 w-11 flex items-center justify-center rounded-xl active:scale-95 transition-transform cursor-pointer",
                isOverDarkHero ? "text-white hover:bg-white/10" : "text-[#202520] hover:bg-[#F7F6F1]"
              )}
              aria-label="Toggle mobile menu"
              aria-expanded={mobileMenuOpen}
            >
              {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Drawer Navigation */}
        {mobileMenuOpen && (
          <div className="sm:hidden border-t border-[#E5E7EB] bg-white text-[#202520] px-4 py-4 space-y-3 animate-in slide-in-from-top-2">
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                setIsCommandPaletteOpen(true);
              }}
              className="w-full flex items-center gap-2 px-3.5 py-2.5 rounded-xl bg-[#FAF9F6] border border-[#E5E7EB] text-xs font-semibold text-[#6B7280]"
            >
              <Search className="h-4 w-4 text-[#164E3B]" />
              <span>Search localities, stays, budget...</span>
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
                <span>Browse all 36 states &amp; districts</span>
                <MapPin className="h-4 w-4" />
              </button>

              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  setAadhaarModalOpen(true);
                }}
                className="w-full text-left px-3 py-2 rounded-lg text-sm font-semibold text-[#164E3B] bg-[#E7F0E8] flex items-center justify-between"
              >
                <span>{isAadhaarVerified ? "Aadhaar Verified" : "Verify Aadhaar with UIDAI"}</span>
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

      <IndiaStateDistrictPicker
        isOpen={indiaPickerOpen}
        onClose={() => setIndiaPickerOpen(false)}
      />

      <AadhaarVerificationModal
        isOpen={aadhaarModalOpen}
        onClose={() => setAadhaarModalOpen(false)}
      />

      <CommandPalette
        isOpen={isCommandPaletteOpen}
        onClose={() => setIsCommandPaletteOpen(false)}
      />
    </>
  );
}
