"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X, Heart, Home, Plus, ShieldCheck, Search, MapPin, LogOut, UserCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { AadhaarVerificationModal } from "@/components/verification/aadhaar-verification-modal";
import { IndiaStateDistrictPicker } from "@/components/location/india-state-district-picker";
import { CommandPalette } from "@/components/search/command-palette";
import { useShortlist } from "@/context/shortlist-context";
import { cn } from "@/lib/utils";
import {
  resolveActiveViewRole,
  type StayConnectViewRole,
  VIEW_ROLE_EVENT,
} from "@/lib/view-role";

interface HeaderAuthUser {
  id: string;
  phone: string;
  role: string;
  profile?: {
    displayName?: string | null;
  } | null;
}

export function Header() {
  const pathname = usePathname();
  const { savedCount, openDrawer } = useShortlist();
  const [mobileMenuOpen, setMobileMenuOpen] = React.useState(false);
  const [aadhaarModalOpen, setAadhaarModalOpen] = React.useState(false);
  const [isAadhaarVerified, setIsAadhaarVerified] = React.useState(false);
  const [indiaPickerOpen, setIndiaPickerOpen] = React.useState(false);
  const [isCommandPaletteOpen, setIsCommandPaletteOpen] = React.useState(false);
  const [isScrolled, setIsScrolled] = React.useState(false);
  const [authUser, setAuthUser] = React.useState<HeaderAuthUser | null>(null);
  const [viewRole, setViewRole] = React.useState<StayConnectViewRole>(() =>
    resolveActiveViewRole(pathname)
  );

  React.useEffect(() => {
    const syncRole = () => setViewRole(resolveActiveViewRole(pathname));
    syncRole();
    window.addEventListener(VIEW_ROLE_EVENT, syncRole);
    return () => window.removeEventListener(VIEW_ROLE_EVENT, syncRole);
  }, [pathname]);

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

  // Sync authenticated user session (/api/auth/me)
  React.useEffect(() => {
    let active = true;
    const loadSession = async () => {
      try {
        const res = await fetch("/api/auth/me", { cache: "no-store" });
        if (!res.ok) return;
        const data = await res.json();
        if (active) {
          setAuthUser(data.authenticated && data.user ? data.user : null);
        }
      } catch {}
    };

    loadSession();
    window.addEventListener("stayconnect_auth_updated", loadSession);
    return () => {
      active = false;
      window.removeEventListener("stayconnect_auth_updated", loadSession);
    };
  }, [pathname]);

  const handleSignOut = async () => {
    try {
      await fetch("/api/auth/logout", { method: "POST" });
      setAuthUser(null);
      window.dispatchEvent(new Event("stayconnect_auth_updated"));
    } catch {}
  };

  const isStudentMode = viewRole === "student";
  const isEntryGateway = pathname === "/";

  const navLinks = isEntryGateway
    ? [
        { label: "Find Stays", href: "/properties" },
        { label: "Admin Portal", href: "/admin" },
      ]
    : isStudentMode
    ? [
        { label: "Home", href: "/student" },
        { label: "Find Stays", href: "/properties" },
        { label: "Roommates", href: "/roommates" },
        ...(authUser ? [{ label: "My Stays", href: "/my-stays" }] : []),
      ]
    : [
        { label: "Owner Portal", href: "/owner" },
        { label: "Find Stays", href: "/properties" },
        { label: "Admin Portal", href: "/admin" },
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
        {/* Brand Logo */}
        <Link href="/" className="flex items-center gap-2.5 group">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#164E3B] text-white group-hover:bg-[#103C2E] transition-colors">
            <Home className="h-4 w-4 text-white" />
          </div>
          <span className="text-lg font-bold tracking-[-0.02em] text-[#202520]">
            Stay<span className="text-[#164E3B]">Connect</span>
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
                  "px-3 py-1.5 rounded-xl text-sm font-semibold whitespace-nowrap transition-all relative flex items-center gap-1.5",
                  isActive
                    ? "text-[#113829] bg-[#E7F0E8] font-bold"
                    : "text-[#6B7280] hover:text-[#113829] hover:bg-[#FAF9F5]"
                )}
              >
                <span>{link.label}</span>
              </Link>
            );
          })}
        </nav>

        {/* Right Action Controls */}
        <div className="hidden sm:flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setIsCommandPaletteOpen(true)}
            className="inline-flex items-center gap-2 h-9 px-3 rounded-xl text-xs font-semibold text-[#6B7280] bg-white border border-[#E5E7EB] hover:border-[#113829]/40 hover:text-[#113829] transition-colors cursor-pointer whitespace-nowrap"
            title="Quick search (⌘K)"
          >
            <Search className="h-3.5 w-3.5 text-[#113829] shrink-0" />
            <span>Search</span>
            <kbd className="hidden lg:inline-flex items-center rounded border border-[#E5E7EB] bg-[#FAF9F5] px-1.5 py-0.5 text-[10px] font-mono text-[#6B7280]">
              ⌘K
            </kbd>
          </button>

          <button
            type="button"
            onClick={openDrawer}
            className="relative flex h-9 w-9 items-center justify-center rounded-xl border border-[#E5E7EB] bg-white text-[#113829] hover:bg-[#FAF9F5] hover:text-[#113829] transition-colors cursor-pointer shrink-0"
            aria-label="Open saved shortlist drawer"
          >
            <Heart className={cn("h-4 w-4", savedCount > 0 ? "fill-[#F4A261] text-[#F4A261]" : "text-[#202520]")} />
            {savedCount > 0 && (
              <span className="absolute -top-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-[#113829] text-[9px] font-bold text-white">
                {savedCount}
              </span>
            )}
          </button>

          {authUser ? (
            <div className="flex items-center gap-1.5">
              <Link
                href="/verify"
                title="KYC & Verification Center"
                className={cn(
                  "inline-flex items-center gap-1 rounded-xl border px-2.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap",
                  isAadhaarVerified
                    ? "bg-[#E7F0E8] border-[#C8DEC9] text-[#113829]"
                    : "bg-white border-[#E5E7EB] text-[#6B7280] hover:text-[#113829]"
                )}
              >
                <ShieldCheck className="h-3.5 w-3.5 text-[#164E3B]" />
                <span className="hidden xl:inline">{isAadhaarVerified ? "KYC Verified" : "Verify ID"}</span>
              </Link>
              <Link
                href={
                  authUser.role === "admin"
                    ? "/admin"
                    : authUser.role === "owner" || authUser.role === "staff"
                    ? "/owner"
                    : "/my-stays"
                }
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#E7F0E8] border border-[#C8DEC9] px-3 py-1.5 text-xs font-bold text-[#113829] hover:bg-[#D8EADB] transition-colors"
              >
                <UserCheck className="h-3.5 w-3.5" />
                <span className="max-w-[110px] truncate">
                  {authUser.profile?.displayName || authUser.phone}
                </span>
                <span className="text-[10px] uppercase px-1.5 py-0.5 rounded bg-[#113829] text-white">
                  {authUser.role}
                </span>
              </Link>
              <button
                type="button"
                onClick={handleSignOut}
                title="Sign Out"
                className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-[#E5E7EB] text-[#6B7280] hover:text-red-600 hover:border-red-200 hover:bg-red-50 transition-colors cursor-pointer"
              >
                <LogOut className="h-3.5 w-3.5" />
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-1.5">
              <Button
                size="sm"
                variant="outline"
                asChild
                className="border-[#E5E7EB] bg-white hover:bg-[#FAF9F5] text-[#113829] font-bold text-xs h-9 px-3.5 rounded-xl whitespace-nowrap transition-colors"
              >
                <Link href={isStudentMode ? "/auth/login?role=student" : "/auth/login"}>Login</Link>
              </Button>
              <Button
                size="sm"
                asChild
                className="bg-[#113829] hover:bg-[#0D2C20] text-white font-bold text-xs h-9 px-3.5 rounded-xl whitespace-nowrap transition-colors"
              >
                <Link href={isStudentMode ? "/auth/register?role=student" : "/auth/register"}>Create Account</Link>
              </Button>
            </div>
          )}
        </div>

        {/* Mobile Menu Toggle Button */}
        <div className="flex items-center gap-1 sm:hidden">
          <button
            type="button"
            onClick={openDrawer}
            className="relative flex h-11 w-11 items-center justify-center rounded-xl border border-[#E5E7EB] text-[#113829] active:scale-95 transition-transform cursor-pointer"
            aria-label="Open saved shortlist drawer"
          >
            <Heart className={cn("h-4 w-4", savedCount > 0 ? "fill-[#F4A261] text-[#F4A261]" : "text-[#202520]")} />
            {savedCount > 0 && (
              <span className="absolute top-1.5 right-1.5 flex h-4 w-4 items-center justify-center rounded-full bg-[#113829] text-[9px] font-bold text-white shadow-2xs">
                {savedCount}
              </span>
            )}
          </button>
          <button
            type="button"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="h-11 w-11 flex items-center justify-center rounded-xl text-[#113829] hover:bg-[#FAF9F5] active:scale-95 transition-transform cursor-pointer"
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
            className="w-full flex items-center gap-2 px-3.5 py-2.5 rounded-xl bg-[#FAF9F5] border border-[#E5E7EB] text-xs font-semibold text-[#6B7280]"
          >
            <Search className="h-4 w-4 text-[#113829]" />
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
                    isActive ? "text-[#113829] bg-[#E7F0E8] font-bold" : "text-[#6B7280] hover:text-[#113829]"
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
              className="w-full text-left px-3 py-2 rounded-lg text-sm font-semibold text-[#6B7280] hover:text-[#113829] flex items-center justify-between cursor-pointer"
            >
              <span>Saved Shortlist</span>
              {savedCount > 0 && (
                <span className="text-xs font-bold text-white bg-[#113829] px-2 py-0.5 rounded-full">
                  {savedCount}
                </span>
              )}
            </button>
            {authUser && (
              <>
                <Link
                  href="/roommates/dashboard"
                  onClick={() => setMobileMenuOpen(false)}
                  className="px-3 py-2 rounded-lg text-sm font-semibold text-[#6B7280] hover:text-[#113829]"
                >
                  Roommate Hub
                </Link>
                <Link
                  href="/verify"
                  onClick={() => setMobileMenuOpen(false)}
                  className="px-3 py-2 rounded-lg text-sm font-semibold text-[#6B7280] hover:text-[#113829]"
                >
                  Verification Center
                </Link>
              </>
            )}
            <Link
              href="/safety"
              onClick={() => setMobileMenuOpen(false)}
              className="px-3 py-2 rounded-lg text-sm font-semibold text-[#6B7280] hover:text-[#113829]"
            >
              Trust &amp; Safety
            </Link>
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                setIndiaPickerOpen(true);
              }}
              className="w-full text-left px-3 py-2 rounded-lg text-sm font-semibold text-[#113829] bg-[#E7F0E8] flex items-center justify-between"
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
              className="w-full text-left px-3 py-2 rounded-lg text-sm font-semibold text-[#113829] bg-[#E7F0E8] flex items-center justify-between"
            >
              <span>{isAadhaarVerified ? "✓ Aadhaar Verified" : "Verify Aadhaar with UIDAI"}</span>
              <ShieldCheck className="h-4 w-4" />
            </button>
          </nav>

          <div className="pt-2 border-t border-[#E5E7EB] flex flex-col gap-2">
            {authUser ? (
              <>
                <div className="flex items-center justify-between px-3 py-2 rounded-xl bg-[#E7F0E8] border border-[#C8DEC9] text-xs font-bold text-[#113829]">
                  <span>{authUser.profile?.displayName || authUser.phone}</span>
                  <span className="uppercase text-[10px] px-2 py-0.5 rounded bg-[#113829] text-white">
                    {authUser.role}
                  </span>
                </div>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => {
                    handleSignOut();
                    setMobileMenuOpen(false);
                  }}
                  className="w-full border-red-200 text-red-700 font-bold text-xs h-9 rounded-xl justify-center"
                >
                  <LogOut className="mr-1.5 h-3.5 w-3.5" />
                  Sign Out
                </Button>
              </>
            ) : (
              <div className="grid grid-cols-2 gap-2">
                <Button
                  variant="outline"
                  asChild
                  className="w-full border-[#E5E7EB] text-[#113829] font-bold text-xs h-9 rounded-xl justify-center"
                >
                  <Link href={isStudentMode ? "/auth/login?role=student" : "/auth/login"} onClick={() => setMobileMenuOpen(false)}>
                    Login
                  </Link>
                </Button>
                <Button
                  asChild
                  className="w-full bg-[#113829] hover:bg-[#0D2C20] text-white font-bold text-xs h-9 rounded-xl justify-center"
                >
                  <Link href={isStudentMode ? "/auth/register?role=student" : "/auth/register"} onClick={() => setMobileMenuOpen(false)}>
                    Create Account
                  </Link>
                </Button>
              </div>
            )}
            {!isStudentMode && (
              <Button
                variant="outline"
                asChild
                className="w-full border-[#E5E7EB] text-[#113829] font-bold text-xs h-9 rounded-xl justify-center"
              >
                <Link href="/owner" onClick={() => setMobileMenuOpen(false)}>
                  <Plus className="mr-1 h-3.5 w-3.5 text-[#113829]" />
                  Owner Portal (Register &amp; List Free)
                </Link>
              </Button>
            )}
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
