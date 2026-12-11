"use client";

export type StayConnectViewRole = "student" | "owner" | null;

const STORAGE_KEY = "stayconnect_view_role";
const EVENT_NAME = "stayconnect_view_role_updated";

export function setStoredViewRole(role: StayConnectViewRole): void {
  if (typeof window === "undefined") return;
  try {
    if (role) {
      localStorage.setItem(STORAGE_KEY, role);
    } else {
      localStorage.removeItem(STORAGE_KEY);
    }
    window.dispatchEvent(new Event(EVENT_NAME));
  } catch {}
}

export function getStoredViewRole(): StayConnectViewRole {
  if (typeof window === "undefined") return null;
  try {
    const val = localStorage.getItem(STORAGE_KEY);
    return val === "student" || val === "owner" ? val : null;
  } catch {
    return null;
  }
}

export function resolveActiveViewRole(pathname: string): StayConnectViewRole {
  if (pathname === "/") return null;
  if (pathname === "/owner" || pathname.startsWith("/owner/")) return "owner";
  if (
    pathname === "/student" ||
    pathname.startsWith("/student/") ||
    pathname === "/properties" ||
    pathname.startsWith("/properties/") ||
    pathname === "/roommates" ||
    pathname.startsWith("/roommates/") ||
    pathname === "/my-stays" ||
    pathname.startsWith("/saved") ||
    pathname.startsWith("/verify")
  ) {
    if (typeof window === "undefined") return "student";
    const stored = getStoredViewRole();
    return stored === "owner" && !pathname.startsWith("/student") ? "owner" : "student";
  }
  return getStoredViewRole();
}

export const VIEW_ROLE_EVENT = EVENT_NAME;
