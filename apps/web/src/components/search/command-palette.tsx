"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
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
  const { savedCount, openDrawer } = useShortlist();
  const [query, setQuery] = React.useState("");
  const [selectedIndex, setSelectedIndex] = React.useState(0);
  const inputRef = React.useRef<HTMLInputElement>(null);

  // Command items dictionary
  const items: CommandItem[] = React.useMemo(
    () => [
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
        subtitle: "Verified student and professional flatmate profiles",
        onSelect: () => {
          onClose();
          router.push("/roommates");
        },
      },
      {
        id: "dashboard",
        category: "Quick Actions",
        icon: Building,
        title: "Property Owner / Host Dashboard",
        subtitle: "Manage occupancy, review visit requests & track revenue",
        badge: "Host Portal",
        onSelect: () => {
          onClose();
          router.push("/dashboard");
        },
      },
      {
        id: "list-property",
        category: "Quick Actions",
        icon: Home,
        title: "List Property for Free (Zero Brokerage)",
        subtitle: "Direct landlord onboarding across all Indian cities",
        badge: "Free",
        onSelect: () => {
          onClose();
          router.push("/owner");
        },
      },

      // Budget & Filter Shortcuts
      {
        id: "budget-10k",
        category: "Budget & Filters",
        icon: IndianRupee,
        title: "Affordable Stays Under ₹10,000 /mo",
        subtitle: "Budget student rooms and shared colony flats",
        badge: "Budget",
        onSelect: () => {
          onClose();
          router.push("/properties?maxBudget=10000");
        },
      },
      {
        id: "budget-15k",
        category: "Budget & Filters",
        icon: IndianRupee,
        title: "Stays Between ₹10,000 – ₹15,000 /mo",
        subtitle: "Private rooms, attached washrooms, and food included",
        onSelect: () => {
          onClose();
          router.push("/properties?maxBudget=15000");
        },
      },
      {
        id: "filter-pg",
        category: "Budget & Filters",
        icon: Home,
        title: "Student PGs & Hostels with Meals",
        subtitle: "3 daily home meals, Wi-Fi, laundry & housekeeping",
        badge: "Most Popular",
        onSelect: () => {
          onClose();
          router.push("/properties?type=pg");
        },
      },
      {
        id: "filter-coliving",
        category: "Budget & Filters",
        icon: Sparkles,
        title: "Managed Co-Living Studios",
        subtitle: "Coworking spaces, gym access & flexible leases",
        onSelect: () => {
          onClose();
          router.push("/properties?type=coliving");
        },
      },
      {
        id: "filter-flats",
        category: "Budget & Filters",
        icon: Home,
        title: "1BHK / 2BHK Direct Owner Flats",
        subtitle: "Gated societies with zero broker commissions",
        onSelect: () => {
          onClose();
          router.push("/properties?type=flat");
        },
      },

      // Localities & Student Hubs
      {
        id: "loc-bhopal-manit",
        category: "Localities & Hubs",
        icon: MapPin,
        title: "Kolar Road & Near MANIT",
        subtitle: "Bhopal • Student colony houses and hostels",
        badge: "Bhopal",
        onSelect: () => {
          onClose();
          router.push("/properties?city=bhopal&q=Kolar");
        },
      },
      {
        id: "loc-bhopal-mpnagar",
        category: "Localities & Hubs",
        icon: MapPin,
        title: "MP Nagar & Shivaji Nagar",
        subtitle: "Bhopal • Central coaching and transit hub",
        badge: "Bhopal",
        onSelect: () => {
          onClose();
          router.push("/properties?city=bhopal&q=MP+Nagar");
        },
      },
      {
        id: "loc-blr-koramangala",
        category: "Localities & Hubs",
        icon: MapPin,
        title: "Koramangala & Christ University",
        subtitle: "Bangalore • Startups, cafes, and coliving spaces",
        badge: "Bangalore",
        onSelect: () => {
          onClose();
          router.push("/properties?city=bangalore&q=Koramangala");
        },
      },
      {
        id: "loc-blr-hsr",
        category: "Localities & Hubs",
        icon: MapPin,
        title: "HSR Layout & BTM Layout",
        subtitle: "Bangalore • Tech hubs, studios & 1BHKs",
        badge: "Bangalore",
        onSelect: () => {
          onClose();
          router.push("/properties?city=bangalore&q=HSR");
        },
      },
      {
        id: "loc-delhi-kamlanagar",
        category: "Localities & Hubs",
        icon: MapPin,
        title: "Kamla Nagar & DU North Campus",
        subtitle: "Delhi • University student hostels and PG rooms",
        badge: "Delhi NCR",
        onSelect: () => {
          onClose();
          router.push("/properties?city=delhi&q=Kamla+Nagar");
        },
      },
      {
        id: "loc-pune-vimannagar",
        category: "Localities & Hubs",
        icon: MapPin,
        title: "Viman Nagar & Symbiosis Hub",
        subtitle: "Pune • Student apartments and modern coliving",
        badge: "Pune",
        onSelect: () => {
          onClose();
          router.push("/properties?city=pune&q=Viman+Nagar");
        },
      },
    ],
    [savedCount, onClose, openDrawer, router]
  );

  // Filter items matching query
  const filtered = React.useMemo(() => {
    if (!query.trim()) return items;
    const q = query.toLowerCase().trim();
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

  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="cmd-search-input"
      className="fixed inset-0 z-50 flex items-start sm:items-center justify-center p-3 sm:p-6 bg-black/65 backdrop-blur-xs animate-in fade-in duration-200"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-2xl bg-white rounded-3xl border border-[#E5E7EB] shadow-2xl overflow-hidden flex flex-col max-h-[85vh] animate-in zoom-in-95 duration-200 mt-12 sm:mt-0"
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
          <div className="flex items-center gap-1.5 shrink-0">
            <kbd className="hidden sm:inline-flex items-center gap-0.5 px-2 py-0.5 text-[10px] font-mono font-bold text-[#6B7280] bg-white border border-[#E5E7EB] rounded-lg shadow-2xs">
              ESC
            </kbd>
            <button
              type="button"
              onClick={onClose}
              className="p-1.5 rounded-lg text-[#6B7280] hover:text-[#202520] hover:bg-white transition-colors cursor-pointer"
              aria-label="Close command search"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Results List */}
        <div className="flex-1 overflow-y-auto p-3 space-y-1">
          {filtered.length > 0 ? (
            filtered.map((item, index) => {
              const Icon = item.icon;
              const isSelected = index === selectedIndex;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={item.onSelect}
                  onMouseEnter={() => setSelectedIndex(index)}
                  className={`w-full flex items-center justify-between p-3 rounded-2xl text-left transition-all cursor-pointer min-h-[44px] ${
                    isSelected
                      ? "bg-[#E7F0E8] text-[#164E3B] shadow-2xs"
                      : "hover:bg-[#FAF9F6] text-[#202520]"
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0 pr-2">
                    <div
                      className={`h-9 w-9 rounded-xl flex items-center justify-center shrink-0 border transition-colors ${
                        isSelected
                          ? "bg-[#164E3B] text-white border-[#164E3B]"
                          : "bg-white text-[#164E3B] border-[#E5E7EB]"
                      }`}
                    >
                      <Icon className="h-4 w-4" />
                    </div>

                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="text-xs sm:text-sm font-extrabold truncate">
                          {item.title}
                        </span>
                        {item.badge && (
                          <span className="px-1.5 py-0.5 rounded text-[10px] font-extrabold bg-white border border-[#C8DEC9] text-[#164E3B] shrink-0">
                            {item.badge}
                          </span>
                        )}
                      </div>
                      {item.subtitle && (
                        <p className="text-[11px] text-[#6B7280] truncate mt-0.5">
                          {item.subtitle}
                        </p>
                      )}
                    </div>
                  </div>

                  <ArrowRight
                    className={`h-4 w-4 shrink-0 transition-transform ${
                      isSelected ? "translate-x-0.5 text-[#164E3B]" : "text-[#9CA3AF]"
                    }`}
                  />
                </button>
              );
            })
          ) : (
            <div className="py-12 text-center space-y-2">
              <p className="text-xs font-bold text-[#202520]">
                No matching results for &ldquo;{query}&rdquo;
              </p>
              <p className="text-[11px] text-[#6B7280]">
                Try searching for a city like &ldquo;Bhopal&rdquo;, &ldquo;Bangalore&rdquo;, or &ldquo;PG&rdquo;
              </p>
            </div>
          )}
        </div>

        {/* Footer shortcuts helper */}
        <div className="px-4 py-2.5 border-t border-[#E5E7EB] bg-[#FAF9F6] text-[11px] text-[#6B7280] flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3">
            <span className="flex items-center gap-1">
              <kbd className="px-1.5 py-0.5 bg-white border rounded text-[10px] font-mono">↑</kbd>
              <kbd className="px-1.5 py-0.5 bg-white border rounded text-[10px] font-mono">↓</kbd> to navigate
            </span>
            <span className="flex items-center gap-1">
              <kbd className="px-1.5 py-0.5 bg-white border rounded text-[10px] font-mono">↵</kbd> to select
            </span>
          </div>
          <span>StayConnect Quick Jump</span>
        </div>
      </div>
    </div>
  );
}
