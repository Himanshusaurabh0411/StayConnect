"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, Search, Users, Heart, User } from "lucide-react";
import { cn } from "@/lib/utils";

export function MobileNav() {
  const pathname = usePathname();
  const [savedCount, setSavedCount] = React.useState(0);

  React.useEffect(() => {
    try {
      let count = 0;
      for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i);
        if (key && key.startsWith("stayconnect_fav_") && localStorage.getItem(key) === "true") {
          count++;
        }
      }
      setSavedCount(count);
    } catch {}
  }, []);

  const items = [
    { label: "Home", href: "/", icon: Home },
    { label: "Stays", href: "/properties", icon: Search },
    { label: "Roommates", href: "/roommates", icon: Users },
    { label: "Saved", href: "/saved", icon: Heart, badge: savedCount },
    { label: "Profile", href: "/auth/login", icon: User },
  ];

  return (
    <nav className="md:hidden fixed bottom-0 left-0 right-0 z-50 bg-white/95 backdrop-blur-md border-t border-[#E5E7EB] shadow-md pb-safe">
      <div className="grid grid-cols-5 h-16">
        {items.map((item) => {
          const isActive =
            item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex flex-col items-center justify-center gap-1 text-xs font-medium transition-colors relative",
                isActive
                  ? "text-[#164E3B] font-bold"
                  : "text-[#6B7280] hover:text-[#202520]"
              )}
            >
              <div
                className={cn(
                  "p-1 rounded-full transition-transform relative",
                  isActive && "bg-[#E7F0E8] text-[#164E3B] scale-105"
                )}
              >
                <Icon className={cn("h-5 w-5", isActive ? "stroke-[2.5]" : "stroke-[1.75]")} />
                {item.badge && item.badge > 0 ? (
                  <span className="absolute -top-1 -right-1 flex h-3.5 w-3.5 items-center justify-center rounded-full bg-[#164E3B] text-[8px] font-bold text-white">
                    {item.badge}
                  </span>
                ) : null}
              </div>
              <span className="text-[10px]">{item.label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
