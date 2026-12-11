"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home } from "lucide-react";
import {
  resolveActiveViewRole,
  type StayConnectViewRole,
  VIEW_ROLE_EVENT,
} from "@/lib/view-role";

export function Footer() {
  const pathname = usePathname();
  const [viewRole, setViewRole] = React.useState<StayConnectViewRole>(() =>
    resolveActiveViewRole(pathname)
  );

  React.useEffect(() => {
    const syncRole = () => setViewRole(resolveActiveViewRole(pathname));
    syncRole();
    window.addEventListener(VIEW_ROLE_EVENT, syncRole);
    return () => window.removeEventListener(VIEW_ROLE_EVENT, syncRole);
  }, [pathname]);

  const isStudentMode = viewRole === "student";
  return (
    <footer className="border-t border-[#164E3B] bg-[#103C2E] text-white">
      <div className="container-app py-10">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-8">
          {/* Brand Info */}
          <div className="lg:col-span-2 space-y-3">
            <Link href="/" className="flex items-center gap-2.5">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#164E3B] text-white">
                <Home className="h-4 w-4 text-white" />
              </div>
              <span className="text-lg font-bold tracking-[-0.02em] text-white">
                Stay<span className="text-[#F4A261]">Connect</span>
              </span>
            </Link>
            <p className="text-sm text-emerald-100/80 max-w-sm leading-relaxed">
              Verified PGs, hostels, and shared flats listed directly by property owners across India.
            </p>
          </div>

          <div className="space-y-2.5">
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#F4A261]">
              Cities
            </h3>
            <ul className="space-y-1.5 text-sm text-emerald-100/80">
              <li><Link href="/properties?city=delhi" className="hover:text-white transition-colors">Delhi</Link></li>
              <li><Link href="/properties?city=noida" className="hover:text-white transition-colors">Noida</Link></li>
              <li><Link href="/properties?city=bhopal" className="hover:text-white transition-colors">Bhopal</Link></li>
              <li><Link href="/properties?city=bangalore" className="hover:text-white transition-colors">Bangalore</Link></li>
              <li><Link href="/properties?city=mumbai" className="hover:text-white transition-colors">Mumbai</Link></li>
              <li><Link href="/properties?city=pune" className="hover:text-white transition-colors">Pune</Link></li>
            </ul>
          </div>

          <div className="space-y-2.5">
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#F4A261]">
              Explore
            </h3>
            <ul className="space-y-1.5 text-sm text-emerald-100/80">
              <li><Link href="/properties?type=pg" className="hover:text-white transition-colors">PGs &amp; Hostels</Link></li>
              <li><Link href="/properties?type=flat" className="hover:text-white transition-colors">Shared Flats</Link></li>
              <li><Link href="/properties?type=coliving" className="hover:text-white transition-colors">Co-living</Link></li>
              <li><Link href="/roommates" className="hover:text-white transition-colors">Roommates</Link></li>
              {!isStudentMode && (
                <li><Link href="/owner" className="hover:text-white transition-colors">List your property</Link></li>
              )}
              <li><Link href="/admin" className="hover:text-white transition-colors">Admin portal</Link></li>
            </ul>
          </div>

          <div className="space-y-2.5">
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#F4A261]">
              Support
            </h3>
            <ul className="space-y-1.5 text-sm text-emerald-100/80">
              <li><Link href="/safety" className="hover:text-white transition-colors">Safety standards</Link></li>
              <li><Link href="/safety#verification" className="hover:text-white transition-colors">How we verify</Link></li>
              <li><Link href="/saved" className="hover:text-white transition-colors">Saved stays</Link></li>
              <li><Link href="/properties" className="hover:text-white transition-colors">All stays</Link></li>
            </ul>
          </div>
        </div>

        <div className="mt-8 pt-6 border-t border-emerald-800/40 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-emerald-200/60">
          <p>© 2026 StayConnect</p>
          <p>Zero-brokerage student housing across India</p>
        </div>
      </div>
    </footer>
  );
}
