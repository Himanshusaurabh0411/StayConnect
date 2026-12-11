"use client";

import * as React from "react";
import { createPortal } from "react-dom";
import { useRouter, usePathname } from "next/navigation";
import {
  Search,
  MapPin,
  Home,
  Building,
  IndianRupee,
  Users,
  Heart,
  ShieldCheck,
  ArrowRight,
  Sparkles,
  Command,
  X,
} from "lucide-react";
import { useShortlist } from "@/context/shortlist-context";
import { resolveActiveViewRole } from "@/lib/view-role";

interface CommandItem {
  id: string;
  category: "Localities & Hubs" | "Budget & Filters" | "Quick Actions";
  icon: React.ElementType;
  title: string;
  subtitle?: string;
  badge?: string;
  onSelect: () => void;
}

interface CommandPaletteProps {
  isOpen: boolean;
  onClose: () => void;
}

export function CommandPalette({ isOpen, onClose }: CommandPaletteProps) {
  const router = useRouter();
  const pathname = usePathname();
  const { savedCount, openDrawer } = useShortlist();
  const [query, setQuery] = React.useState("");
  const [selectedIndex, setSelectedIndex] = React.useState(0);
  const [mounted, setMounted] = React.useState(false);
  const inputRef = React.useRef<HTMLInputElement>(null);
  const isStudentMode = mounted ? resolveActiveViewRole(pathname) === "student" : false;

  React.useEffect(() => {
    setMounted(true);
  }, []);

  // Command items dictionary
  const items: CommandItem[] = React.useMemo(
    () => [
      // AI Search Agent
      {
        id: "ai-search-agent",
        category: "Quick Actions",
        icon: Sparkles,
        title: "Ask AI Housing Search Agent",
        subtitle: "Type or speak in Hindi/English to find your stay using AI (Cmd+J)",
        badge: "AI Concierge",
        onSelect: () => {
          onClose();
          window.dispatchEvent(new KeyboardEvent("keydown", { key: "j", metaKey: true }));
        },
      },
      // Quick Actions & Shortlist
      {
        id: "shortlist",
        category: "Quick Actions",
        icon: Heart,
        title: `Open Saved Shortlist (${savedCount} stays)`,
        subtitle: "Review pricing, deposits, and schedule visits",
        badge: "Shortlist",
        onSelect: () => {
          onClose();
          openDrawer();
        },
      },
      {
        id: "roommates",
        category: "Quick Actions",
        icon: Users,
        title: "Find Compatible Roommates",
        subtitle: "Match by study hours, dietary preference, and budget",
        badge: "Roommates",
        onSelect: () => {
          onClose();
          router.push("/roommates");
        },
      },
      ...(!isStudentMode
        ? [
            {
              id: "owner-portal",
              category: "Quick Actions" as const,
              icon: Building,
              title: "Owner Portal",
              subtitle: "List properties, manage visits, and handle direct tenant inquiries",
              badge: "Owner",
              onSelect: () => {
                onClose();
                router.push("/owner");
              },
            },
          ]
        : []),
      {
        id: "admin-portal",
        category: "Quick Actions",
        icon: ShieldCheck,
        title: "Admin Portal",
        subtitle: "Moderate stays, KYC verifications, safety reports, and user roles",
        badge: "Admin",
        onSelect: () => {
          onClose();
          router.push("/admin");
        },
      },
      {
        id: "roommate-quiz",
        category: "Quick Actions",
        icon: Sparkles,
        title: "Roommate Compatibility Matchmaker",
        subtitle: "Filter by sleep schedule, diet, study vibe, and AC split",
        badge: "Matchmaker",
        onSelect: () => {
          onClose();
          router.push("/roommates");
        },
      },
      ...(!isStudentMode
        ? [
            {
              id: "post-stay",
              category: "Quick Actions" as const,
              icon: Home,
              title: "List a Property (Direct Owner)",
              subtitle: "Publish student PG or apartment with zero brokerage",
              badge: "Host",
              onSelect: () => {
                onClose();
                router.push("/owner");
              },
            },
          ]
        : []),

      // Popular Localities & Education Hubs
      {
        id: "loc-bhopal-mpnagar",
        category: "Localities & Hubs",
        icon: MapPin,
        title: "MP Nagar Zone 2, Bhopal",
        subtitle: "Near Coaching Hubs, MANIT & Bansal College • 28 Verified Stays",
        badge: "Bhopal",
        onSelect: () => {
          onClose();
          router.push("/properties?city=bhopal&q=MP+Nagar");
        },
      },
      {
        id: "loc-bhopal-kolar",
        category: "Localities & Hubs",
        icon: MapPin,
        title: "Kolar Road & Danish Kunj, Bhopal",
        subtitle: "LNCT, Sagar Group campus corridor • 85+ Stays",
        badge: "Bhopal",
        onSelect: () => {
          onClose();
          router.push("/properties?city=bhopal&q=Kolar+Road");
        },
      },
      {
        id: "loc-bhopal-indrapuri",
        category: "Localities & Hubs",
        icon: MapPin,
        title: "Indrapuri Sector C, Bhopal",
        subtitle: "BHEL & engineering students hub • 95+ Stays",
        badge: "Bhopal",
        onSelect: () => {
          onClose();
          router.push("/properties?city=bhopal&q=Indrapuri");
        },
      },
      {
        id: "loc-blr-koramangala",
        category: "Localities & Hubs",
        icon: MapPin,
        title: "Koramangala 5th Block, Bangalore",
        subtitle: "Jyoti Nivas College & Sony World Signal • 65 verified stays",
        badge: "Bangalore",
        onSelect: () => {
          onClose();
          router.push("/properties?city=bangalore&q=Koramangala");
        },
      },
      {
        id: "loc-noida-sec126",
        category: "Localities & Hubs",
        icon: MapPin,
        title: "Sector 125 & 126 (Amity University), Noida",
        subtitle: "Amity Gate 2 & Logix Techno Park • 54 verified stays",
        badge: "Noida",
        onSelect: () => {
          onClose();
          router.push("/properties?city=noida&q=Sector+12");
        },
      },
      {
        id: "loc-noida-sec62",
        category: "Localities & Hubs",
        icon: MapPin,
        title: "Sector 62 & Sector 15 Metro, Noida",
        subtitle: "JSS Academy, Electronic City & Blue Line Metro",
        badge: "Noida",
        onSelect: () => {
          onClose();
          router.push("/properties?city=noida");
        },
      },
      {
        id: "loc-del-north-campus",
        category: "Localities & Hubs",
        icon: MapPin,
        title: "Kamla Nagar & Mukherjee Nagar, Delhi",
        subtitle: "DU North Campus, Vishwavidyalaya & GTB Nagar Metro • 68 verified stays",
        badge: "Delhi",
        onSelect: () => {
          onClose();
          router.push("/properties?city=delhi");
        },
      },
      {
        id: "loc-del-laxmi-nagar",
        category: "Localities & Hubs",
        icon: MapPin,
        title: "Laxmi Nagar & Green Park, Delhi",
        subtitle: "Laxmi Nagar Metro Gate 1 & Green Park Metro Gate 2",
        badge: "Delhi",
        onSelect: () => {
          onClose();
          router.push("/properties?city=delhi&q=Green+Park");
        },
      },
      {
        id: "loc-pune-viman",
        category: "Localities & Hubs",
        icon: MapPin,
        title: "Viman Nagar & Phoenix Hub, Pune",
        subtitle: "Symbiosis International, IT park • 90+ Stays",
        badge: "Pune",
        onSelect: () => {
          onClose();
          router.push("/properties?city=pune&q=Viman+Nagar");
        },
      },
      {
        id: "loc-pune-kothrud",
        category: "Localities & Hubs",
        icon: MapPin,
        title: "Kothrud & Karve Nagar, Pune",
        subtitle: "MIT World Peace University, Cummins • 115+ Stays",
        badge: "Pune",
        onSelect: () => {
          onClose();
          router.push("/properties?city=pune&q=Kothrud");
        },
      },

      // Budget & Quick Filters
      {
        id: "budget-under-8k",
        category: "Budget & Filters",
        icon: IndianRupee,
        title: "Budget Stays: Under ₹8,000/month",
        subtitle: "Triple & Double sharing student rooms with meals",
        badge: "Under 8k",
        onSelect: () => {
          onClose();
          router.push("/properties?maxPrice=8000");
        },
      },
      {
        id: "budget-under-12k",
        category: "Budget & Filters",
        icon: IndianRupee,
        title: "Comfort Stays: Under ₹12,000/month",
        subtitle: "Double sharing with AC, Wi-Fi, and 3 home-style meals",
        badge: "Under 12k",
        onSelect: () => {
          onClose();
          router.push("/properties?maxPrice=12000");
        },
      },
      {
        id: "filter-single-rooms",
        category: "Budget & Filters",
        icon: Sparkles,
        title: "Private Single Rooms Only",
        subtitle: "Attached washroom, private desk, zero roommate lock-in",
        badge: "Single",
        onSelect: () => {
          onClose();
          router.push("/properties?room=single");
        },
      },
      {
        id: "filter-zero-deposit",
        category: "Budget & Filters",
        icon: ShieldCheck,
        title: "Zero-Deposit Stays Only",
        subtitle: "Move in with 1st month rent only; no hefty security advance",
        badge: "Zero Deposit",
        onSelect: () => {
          onClose();
          router.push("/properties?deposit=zero");
        },
      },
      {
        id: "filter-coliving-studios",
        category: "Budget & Filters",
        icon: Building,
        title: "Managed Co-Living Studios",
        subtitle: "Furnished for tech professionals with coworking & gym access",
        badge: "Co-Living",
        onSelect: () => {
          onClose();
          router.push("/properties?type=coliving");
        },
      },
    ],
    [isStudentMode, onClose, openDrawer, router, savedCount]
  );

  // Filter items based on user query
  const filtered = React.useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return items;
    return items.filter(
      (item) =>
        item.title.toLowerCase().includes(q) ||
        (item.subtitle && item.subtitle.toLowerCase().includes(q)) ||
        (item.badge && item.badge.toLowerCase().includes(q)) ||
        item.category.toLowerCase().includes(q)
    );
  }, [items, query]);

  // Keyboard navigation & Focus management
  React.useEffect(() => {
    if (!isOpen) return;
    setQuery("");
    setSelectedIndex(0);
    setTimeout(() => inputRef.current?.focus(), 50);

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onClose();
      } else if (e.key === "ArrowDown") {
        e.preventDefault();
        setSelectedIndex((prev) => (prev + 1) % (filtered.length || 1));
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        setSelectedIndex((prev) => (prev - 1 + (filtered.length || 1)) % (filtered.length || 1));
      } else if (e.key === "Enter" && filtered.length > 0) {
        e.preventDefault();
        const selected = filtered[selectedIndex];
        if (selected) {
          selected.onSelect();
        }
      }
    };

    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen, onClose, filtered, selectedIndex]);

  if (!isOpen || !mounted) return null;

  const content = (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="cmd-search-input"
      className="fixed inset-0 z-[9999] overflow-y-auto bg-black/75 backdrop-blur-sm animate-in fade-in duration-200"
      onClick={onClose}
    >
      <div className="min-h-full w-full flex items-start sm:items-center justify-center p-3 sm:p-6 py-8 sm:py-12">
        <div
          className="relative w-full max-w-2xl bg-white rounded-3xl border border-[#E5E7EB] shadow-2xl overflow-hidden flex flex-col max-h-[85vh] animate-in zoom-in-95 duration-200 my-auto"
          onClick={(e) => e.stopPropagation()}
        >
        {/* Search Bar Input */}
        <div className="flex items-center px-4 py-3.5 border-b border-[#E5E7EB] bg-[#FAF9F6] shrink-0 gap-3">
          <Search className="h-5 w-5 text-[#164E3B] shrink-0" />
          <input
            id="cmd-search-input"
            ref={inputRef}
            type="text"
            placeholder="Type a locality, budget (e.g. Under 10k), college, or action..."
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setSelectedIndex(0);
            }}
            className="w-full bg-transparent text-sm font-bold text-[#202520] placeholder:text-[#6B7280] placeholder:font-normal focus:outline-none"
          />
          {query ? (
            <button
              type="button"
              onClick={() => setQuery("")}
              className="p-1 rounded-md text-[#6B7280] hover:text-[#202520]"
              aria-label="Clear search"
            >
              <X className="h-4 w-4" />
            </button>
          ) : (
            <kbd className="hidden sm:inline-flex items-center px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-white border border-[#E5E7EB] text-[#6B7280]">
              ESC
            </kbd>
          )}
        </div>

        {/* Results List */}
        <div className="flex-1 overflow-y-auto p-2 divide-y divide-[#E5E7EB]/50">
          {filtered.length === 0 ? (
            <div className="p-8 text-center space-y-2">
              <Search className="h-8 w-8 text-[#9CA3AF] mx-auto" />
              <p className="text-sm font-bold text-[#202520]">No matching locations or shortcuts</p>
              <p className="text-xs text-[#6B7280]">
                Try typing &ldquo;Bhopal&rdquo;, &ldquo;Koramangala&rdquo;, &ldquo;Under 8k&rdquo;, or &ldquo;Single&rdquo;
              </p>
            </div>
          ) : (
            <div>
              {/* Group items by category */}
              {(["Quick Actions", "Localities & Hubs", "Budget & Filters"] as const).map((cat) => {
                const groupItems = filtered.filter((i) => i.category === cat);
                if (groupItems.length === 0) return null;
                return (
                  <div key={cat} className="py-2">
                    <div className="px-3 py-1 text-[10px] font-extrabold uppercase tracking-wider text-[#6B7280]">
                      {cat}
                    </div>
                    <div className="space-y-1 mt-1">
                      {groupItems.map((item) => {
                        const globalIdx = filtered.indexOf(item);
                        const isSelected = globalIdx === selectedIndex;
                        const Icon = item.icon;
                        return (
                          <button
                            key={item.id}
                            type="button"
                            onClick={item.onSelect}
                            onMouseEnter={() => setSelectedIndex(globalIdx)}
                            className={`w-full flex items-center justify-between p-3 rounded-2xl text-left transition-all cursor-pointer ${
                              isSelected
                                ? "bg-[#E7F0E8] text-[#164E3B] font-bold"
                                : "hover:bg-[#FAF9F6] text-[#202520]"
                            }`}
                          >
                            <div className="flex items-center gap-3 min-w-0">
                              <div
                                className={`flex h-8 w-8 items-center justify-center rounded-xl shrink-0 ${
                                  isSelected
                                    ? "bg-[#164E3B] text-white"
                                    : "bg-[#F7F6F1] text-[#6B7280]"
                                }`}
                              >
                                <Icon className="h-4 w-4" />
                              </div>
                              <div className="min-w-0">
                                <div className="text-xs font-bold truncate flex items-center gap-2">
                                  <span>{item.title}</span>
                                  {item.badge && (
                                    <span className="text-[10px] font-mono px-1.5 py-0.2 rounded bg-white border border-[#E5E7EB] text-[#6B7280]">
                                      {item.badge}
                                    </span>
                                  )}
                                </div>
                                {item.subtitle && (
                                  <div className="text-[11px] text-[#6B7280] truncate font-normal">
                                    {item.subtitle}
                                  </div>
                                )}
                              </div>
                            </div>
                            <ArrowRight
                              className={`h-4 w-4 shrink-0 transition-transform ${
                                isSelected ? "translate-x-0.5 text-[#164E3B]" : "opacity-0"
                              }`}
                            />
                          </button>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Footer shortcuts helper */}
        <div className="p-3 bg-[#FAF9F6] border-t border-[#E5E7EB] flex items-center justify-between text-[11px] text-[#6B7280] shrink-0">
          <div className="flex items-center gap-3">
            <span className="inline-flex items-center gap-1">
              <kbd className="px-1.5 py-0.5 rounded text-[9px] font-mono bg-white border border-[#E5E7EB]">↑↓</kbd>
              <span>to navigate</span>
            </span>
            <span className="inline-flex items-center gap-1">
              <kbd className="px-1.5 py-0.5 rounded text-[9px] font-mono bg-white border border-[#E5E7EB]">↵</kbd>
              <span>to select</span>
            </span>
          </div>
          <span className="font-semibold text-[#164E3B]">StayConnect Search</span>
        </div>
      </div>
    </div>
  </div>
  );

  return createPortal(content, document.body);
}
