"use client";

import * as React from "react";
import type { PropertyCardData } from "@/data/types";
import { DEMO_PROPERTIES } from "@/data/demo-data";
import { triggerToast } from "@/components/ui/toast-provider";

interface ShortlistContextType {
  shortlist: PropertyCardData[];
  savedCount: number;
  isSaved: (id: string) => boolean;
  toggleSave: (property: PropertyCardData) => boolean;
  removeSave: (id: string) => void;
  clearShortlist: () => void;
  isDrawerOpen: boolean;
  openDrawer: () => void;
  closeDrawer: () => void;
  bookingProperty: PropertyCardData | null;
  openBookingModal: (property: PropertyCardData) => void;
  closeBookingModal: () => void;
}

const ShortlistContext = React.createContext<ShortlistContextType | undefined>(undefined);

const SHORTLIST_STORAGE_KEY = "stayconnect_shortlist_ids";

export function ShortlistProvider({ children }: { children: React.ReactNode }) {
  const [shortlist, setShortlist] = React.useState<PropertyCardData[]>([]);
  const [isDrawerOpen, setIsDrawerOpen] = React.useState(false);
  const [bookingProperty, setBookingProperty] = React.useState<PropertyCardData | null>(null);
  const [isHydrated, setIsHydrated] = React.useState(false);

  // Hydrate shortlist from localStorage
  const hydrateShortlist = React.useCallback(() => {
    try {
      const savedIds = new Set<string>();

      // 1. Read consolidated array key
      const storedArray = localStorage.getItem(SHORTLIST_STORAGE_KEY);
      if (storedArray) {
        try {
          const parsed = JSON.parse(storedArray);
          if (Array.isArray(parsed)) {
            parsed.forEach((id: string) => savedIds.add(id));
          }
        } catch {}
      }

      // 2. Read legacy/standalone keys: stayconnect_fav_<id>
      for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i);
        if (key && key.startsWith("stayconnect_fav_")) {
          if (localStorage.getItem(key) === "true") {
            const id = key.replace("stayconnect_fav_", "");
            savedIds.add(id);
          }
        }
      }

      // Map IDs to PropertyCardData
      const items: PropertyCardData[] = [];
      savedIds.forEach((id) => {
        const found = DEMO_PROPERTIES.find((p) => p.id === id || p.slug === id);
        if (found) {
          items.push(found);
        }
      });

      setShortlist(items);
    } catch {}
  }, []);

  React.useEffect(() => {
    hydrateShortlist();
    setIsHydrated(true);

    const handleStorageChange = () => hydrateShortlist();
    window.addEventListener("storage", handleStorageChange);
    window.addEventListener("stayconnect_shortlist_updated", handleStorageChange);

    return () => {
      window.removeEventListener("storage", handleStorageChange);
      window.removeEventListener("stayconnect_shortlist_updated", handleStorageChange);
    };
  }, [hydrateShortlist]);

  // Persist shortlist changes
  const persistShortlist = (updated: PropertyCardData[]) => {
    setShortlist(updated);
    try {
      const ids = updated.map((p) => p.id);
      localStorage.setItem(SHORTLIST_STORAGE_KEY, JSON.stringify(ids));

      // Sync legacy individual keys
      DEMO_PROPERTIES.forEach((p) => {
        const isPresent = ids.includes(p.id);
        localStorage.setItem(`stayconnect_fav_${p.id}`, String(isPresent));
      });

      window.dispatchEvent(new Event("storage"));
      window.dispatchEvent(new CustomEvent("stayconnect_shortlist_updated"));
    } catch {}
  };

  const isSaved = React.useCallback(
    (id: string) => {
      return shortlist.some((p) => p.id === id || p.slug === id);
    },
    [shortlist]
  );

  const toggleSave = React.useCallback(
    (property: PropertyCardData) => {
      const alreadySaved = shortlist.some((p) => p.id === property.id);
      let next: PropertyCardData[];
      if (alreadySaved) {
        next = shortlist.filter((p) => p.id !== property.id);
        persistShortlist(next);
        triggerToast(`Removed ${property.name} from Shortlist`, "info");
        return false;
      } else {
        next = [property, ...shortlist.filter((p) => p.id !== property.id)];
        persistShortlist(next);
        triggerToast(`Saved ${property.name} to Shortlist!`, "success");
        return true;
      }
    },
    [shortlist]
  );

  const removeSave = React.useCallback(
    (id: string) => {
      const target = shortlist.find((p) => p.id === id);
      const next = shortlist.filter((p) => p.id !== id);
      persistShortlist(next);
      if (target) {
        triggerToast(`Removed ${target.name} from Shortlist`, "info");
      }
    },
    [shortlist]
  );

  const clearShortlist = React.useCallback(() => {
    persistShortlist([]);
    triggerToast("Cleared all saved stays", "info");
  }, []);

  const openDrawer = React.useCallback(() => setIsDrawerOpen(true), []);
  const closeDrawer = React.useCallback(() => setIsDrawerOpen(false), []);

  const openBookingModal = React.useCallback((property: PropertyCardData) => {
    setBookingProperty(property);
  }, []);

  const closeBookingModal = React.useCallback(() => {
    setBookingProperty(null);
  }, []);

  const value = React.useMemo(
    () => ({
      shortlist,
      savedCount: shortlist.length,
      isSaved,
      toggleSave,
      removeSave,
      clearShortlist,
      isDrawerOpen,
      openDrawer,
      closeDrawer,
      bookingProperty,
      openBookingModal,
      closeBookingModal,
    }),
    [
      shortlist,
      isSaved,
      toggleSave,
      removeSave,
      clearShortlist,
      isDrawerOpen,
      openDrawer,
      closeDrawer,
      bookingProperty,
      openBookingModal,
      closeBookingModal,
    ]
  );

  return <ShortlistContext.Provider value={value}>{children}</ShortlistContext.Provider>;
}

export function useShortlist() {
  const context = React.useContext(ShortlistContext);
  if (!context) {
    throw new Error("useShortlist must be used within a ShortlistProvider");
  }
  return context;
}
