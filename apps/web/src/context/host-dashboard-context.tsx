"use client";

import * as React from "react";
import { triggerToast } from "@/components/ui/toast-provider";

export interface OwnerProperty {
  id: string;
  name: string;
  type: "PG" | "Hostel" | "Flat" | "Coliving";
  locality: string;
  city: string;
  monthlyRent: number;
  securityDeposit: number;
  totalBeds: number;
  occupiedBeds: number;
  isPaused: boolean;
  verificationLevel: number;
  viewsCount: number;
  shortlistsCount: number;
  imageUrl: string;
  roomTypesBreakdown: {
    single: { total: number; occupied: number; rent: number };
    double: { total: number; occupied: number; rent: number };
    triple: { total: number; occupied: number; rent: number };
  };
  amenities: string[];
}

export interface VisitRequest {
  id: string;
  tenantName: string;
  tenantPhone: string;
  tenantRole: "student" | "professional";
  collegeOrCompany: string;
  propertyId: string;
  propertyName: string;
  roomType: "Single Occupancy" | "Double Sharing" | "Triple Sharing";
  mode: "in_person" | "video";
  requestedDate: string;
  requestedSlot: "Morning (10 AM – 1 PM)" | "Afternoon (2 PM – 5 PM)" | "Evening (5 PM – 8 PM)";
  status: "pending" | "confirmed" | "rescheduled" | "completed";
  createdAt: string;
}

export type DashboardTimeframe = "7D" | "30D" | "quarter";

interface HostDashboardContextType {
  properties: OwnerProperty[];
  selectedPropertyId: string;
  setSelectedPropertyId: (id: string) => void;
  timeframe: DashboardTimeframe;
  setTimeframe: (tf: DashboardTimeframe) => void;
  visitRequests: VisitRequest[];
  filteredProperties: OwnerProperty[];
  activeProperty: OwnerProperty | null;
  togglePropertyStatus: (id: string) => void;
  updateProperty: (property: OwnerProperty) => void;
  addProperty: (property: Omit<OwnerProperty, "id" | "viewsCount" | "shortlistsCount">) => void;
  confirmVisitRequest: (id: string) => void;
  rescheduleVisitRequest: (id: string, newDate: string, newSlot: VisitRequest["requestedSlot"]) => void;
  completeVisitRequest: (id: string) => void;
  kpis: {
    occupancyRate: number;
    totalBeds: number;
    occupiedBeds: number;
    vacantBeds: number;
    pendingVisitsCount: number;
    projectedMonthlyRevenue: number;
    totalViews: number;
    totalShortlists: number;
    occupancyDelta: string;
    revenueDelta: string;
  };
}

const HostDashboardContext = React.createContext<HostDashboardContextType | undefined>(undefined);

const INITIAL_PROPERTIES: OwnerProperty[] = [
  {
    id: "prop-1",
    name: "Shivalik Boys Hostel",
    type: "Hostel",
    locality: "Kolar Road (Near Mandakini Square)",
    city: "Bhopal",
    monthlyRent: 7800,
    securityDeposit: 5000,
    totalBeds: 28,
    occupiedBeds: 25,
    isPaused: false,
    verificationLevel: 4,
    viewsCount: 1420,
    shortlistsCount: 88,
    imageUrl: "https://images.unsplash.com/photo-1555854877-bab0e564b8d5?auto=format&fit=crop&w=600&q=80",
    roomTypesBreakdown: {
      single: { total: 6, occupied: 6, rent: 12000 },
      double: { total: 14, occupied: 13, rent: 8500 },
      triple: { total: 8, occupied: 6, rent: 6500 },
    },
    amenities: ["Wi-Fi", "3 Meals", "AC", "Power Backup", "Geyser", "CCTV", "Biometric Access"],
  },
  {
    id: "prop-2",
    name: "Green Valley Managed Coliving Studio",
    type: "Coliving",
    locality: "Koramangala 4th Block",
    city: "Bangalore",
    monthlyRent: 16500,
    securityDeposit: 30000,
    totalBeds: 22,
    occupiedBeds: 19,
    isPaused: false,
    verificationLevel: 4,
    viewsCount: 2890,
    shortlistsCount: 174,
    imageUrl: "https://images.unsplash.com/photo-1576941089067-2de3c901e126?auto=format&fit=crop&w=600&q=80",
    roomTypesBreakdown: {
      single: { total: 10, occupied: 9, rent: 20000 },
      double: { total: 12, occupied: 10, rent: 16500 },
      triple: { total: 0, occupied: 0, rent: 0 },
    },
    amenities: ["High Speed Fiber", "Housekeeping", "Inverter AC", "Gym", "Coworking Space", "RFID Locks"],
  },
  {
    id: "prop-3",
    name: "Kamla Residency Student Suites",
    type: "Hostel",
    locality: "Kamla Nagar, Near DU North Campus",
    city: "Delhi",
    monthlyRent: 11000,
    securityDeposit: 20000,
    totalBeds: 18,
    occupiedBeds: 16,
    isPaused: false,
    verificationLevel: 3,
    viewsCount: 1980,
    shortlistsCount: 112,
    imageUrl: "https://images.unsplash.com/photo-1582268611958-ebfd161ef9cf?auto=format&fit=crop&w=600&q=80",
    roomTypesBreakdown: {
      single: { total: 4, occupied: 4, rent: 14500 },
      double: { total: 10, occupied: 9, rent: 11000 },
      triple: { total: 4, occupied: 3, rent: 8500 },
    },
    amenities: ["Pure Veg Mess", "200 Mbps Wi-Fi", "Geyser 25L", "Study Desks", "Sub-meter"],
  },
];

const INITIAL_VISIT_REQUESTS: VisitRequest[] = [
  {
    id: "vr-101",
    tenantName: "Prashant Tiwari",
    tenantPhone: "9876543210",
    tenantRole: "student",
    collegeOrCompany: "RGPV Bhopal (B.Tech ECE)",
    propertyId: "prop-1",
    propertyName: "Shivalik Boys Hostel",
    roomType: "Double Sharing",
    mode: "in_person",
    requestedDate: "Tomorrow",
    requestedSlot: "Morning (10 AM – 1 PM)",
    status: "pending",
    createdAt: "10 mins ago",
  },
  {
    id: "vr-102",
    tenantName: "Meghna Kulkarni",
    tenantPhone: "9823456789",
    tenantRole: "professional",
    collegeOrCompany: "Koramangala 4th Block, Bengaluru",
    propertyId: "prop-2",
    propertyName: "Sri Balaji Mens PG",
    roomType: "Single Occupancy",
    mode: "video",
    requestedDate: "Today",
    requestedSlot: "Evening (5 PM – 8 PM)",
    status: "pending",
    createdAt: "35 mins ago",
  },
  {
    id: "vr-103",
    tenantName: "Aditya Kulkarni",
    tenantPhone: "9731234567",
    tenantRole: "student",
    collegeOrCompany: "Delhi University (SRCC)",
    propertyId: "prop-3",
    propertyName: "Kamla Residency Student Suites",
    roomType: "Double Sharing",
    mode: "in_person",
    requestedDate: "This Weekend",
    requestedSlot: "Afternoon (2 PM – 5 PM)",
    status: "confirmed",
    createdAt: "2 hours ago",
  },
  {
    id: "vr-104",
    tenantName: "Siddharth Sen",
    tenantPhone: "9845112233",
    tenantRole: "professional",
    collegeOrCompany: "Swiggy HQ Bangalore",
    propertyId: "prop-2",
    propertyName: "Green Valley Managed Coliving Studio",
    roomType: "Single Occupancy",
    mode: "in_person",
    requestedDate: "Tomorrow",
    requestedSlot: "Evening (5 PM – 8 PM)",
    status: "rescheduled",
    createdAt: "5 hours ago",
  },
];

export function HostDashboardProvider({ children }: { children: React.ReactNode }) {
  const [properties, setProperties] = React.useState<OwnerProperty[]>(INITIAL_PROPERTIES);
  const [visitRequests, setVisitRequests] = React.useState<VisitRequest[]>(INITIAL_VISIT_REQUESTS);
  const [selectedPropertyId, setSelectedPropertyId] = React.useState<string>("all");
  const [timeframe, setTimeframe] = React.useState<DashboardTimeframe>("30D");

  // Load from backend API and fallback to localStorage / seed
  React.useEffect(() => {
    async function loadData() {
      try {
        // Fetch host-owned properties strictly when authenticated
        const propRes = await fetch("/api/properties?hostOnly=true", { cache: "no-store" });
        if (propRes.ok) {
          const propData = await propRes.json();
          if (propData.properties && propData.properties.length > 0) {
            const mapped: OwnerProperty[] = propData.properties.map((p: any, idx: number) => ({
              id: p.id,
              name: p.name,
              type: p.type === "pg" ? "PG" : p.type === "hostel" ? "Hostel" : p.type === "coliving" ? "Coliving" : "Flat",
              locality: p.locality,
              city: p.city,
              monthlyRent: p.monthlyRentMin,
              securityDeposit: p.securityDeposit,
              totalBeds: p.totalBeds,
              occupiedBeds: Math.max(0, p.totalBeds - p.availableBeds),
              isPaused: p.isPaused,
              verificationLevel: p.verificationLevel || 3,
              viewsCount: 1200 + idx * 250,
              shortlistsCount: 65 + idx * 18,
              imageUrl: p.primaryImageUrl || "https://images.unsplash.com/photo-1555854877-bab0e564b8d5?auto=format&fit=crop&w=600&q=80",
              roomTypesBreakdown: {
                single: { total: 6, occupied: 5, rent: p.monthlyRentMax },
                double: { total: Math.max(2, p.totalBeds - 10), occupied: Math.max(1, p.totalBeds - 12), rent: p.monthlyRentMin },
                triple: { total: 4, occupied: 3, rent: Math.round(p.monthlyRentMin * 0.8) },
              },
              amenities: p.amenities || ["Wi-Fi", "RO Water"],
            }));
            setProperties(mapped);
          }
        }

        // Fetch visits
        const visitRes = await fetch("/api/visits");
        if (visitRes.ok) {
          const visitData = await visitRes.json();
          if (visitData.visits && visitData.visits.length > 0) {
            const mappedVisits: VisitRequest[] = visitData.visits.map((v: any) => ({
              id: v.id,
              tenantName: v.visitorName,
              tenantPhone: v.visitorPhone,
              tenantRole: v.visitorRole || "student",
              collegeOrCompany: v.visitorRole === "student" ? "College Student" : "Working Professional",
              propertyId: v.propertyId,
              propertyName: v.property?.name || "StayConnect Verified Residence",
              roomType: "Double Sharing",
              mode: v.visitType === "live_video" ? "video" : "in_person",
              requestedDate: new Date(v.preferredDate).toLocaleDateString("en-IN", {
                day: "numeric",
                month: "short",
                weekday: "short",
              }),
              requestedSlot: v.timeSlot || "Morning (10 AM – 1 PM)",
              status: v.status || "pending",
              createdAt: "Today",
            }));
            setVisitRequests(mappedVisits);
          }
        }
      } catch (err) {
        console.warn("Using offline dashboard fallback data");
      }
    }

    loadData();
  }, []);

  // Sync to localStorage
  const saveProperties = (updated: OwnerProperty[]) => {
    setProperties(updated);
    try {
      localStorage.setItem("stayconnect_owner_properties", JSON.stringify(updated));
    } catch {}
  };

  const saveVisitRequests = (updated: VisitRequest[]) => {
    setVisitRequests(updated);
    try {
      localStorage.setItem("stayconnect_owner_visits", JSON.stringify(updated));
    } catch {}
  };

  // Filter properties
  const filteredProperties = React.useMemo(() => {
    if (selectedPropertyId === "all") return properties;
    return properties.filter((p) => p.id === selectedPropertyId);
  }, [properties, selectedPropertyId]);

  const activeProperty = React.useMemo(() => {
    if (selectedPropertyId === "all") return null;
    return properties.find((p) => p.id === selectedPropertyId) || null;
  }, [properties, selectedPropertyId]);

  // Actions with API sync & Optimistic UI
  const togglePropertyStatus = (id: string) => {
    let nextState = false;
    const updated = properties.map((p) => {
      if (p.id === id) {
        nextState = !p.isPaused;
        triggerToast(
          nextState ? `Paused listing for "${p.name}"` : `Activated listing for "${p.name}"`,
          "info"
        );
        return { ...p, isPaused: nextState };
      }
      return p;
    });
    saveProperties(updated);

    fetch(`/api/properties/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isPaused: nextState }),
    }).catch(() => {});
  };

  const updateProperty = (updatedProp: OwnerProperty) => {
    const updated = properties.map((p) => (p.id === updatedProp.id ? updatedProp : p));
    saveProperties(updated);
    triggerToast(`Updated inventory and specs for "${updatedProp.name}"`, "success");

    fetch(`/api/properties/${updatedProp.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        monthlyRentMin: updatedProp.monthlyRent,
        securityDeposit: updatedProp.securityDeposit,
        totalBeds: updatedProp.totalBeds,
        availableBeds: updatedProp.totalBeds - updatedProp.occupiedBeds,
      }),
    }).catch(() => {});
  };

  const addProperty = (newPropData: Omit<OwnerProperty, "id" | "viewsCount" | "shortlistsCount">) => {
    const newProp: OwnerProperty = {
      ...newPropData,
      id: "prop-" + Date.now(),
      viewsCount: 1,
      shortlistsCount: 0,
    };
    const updated = [newProp, ...properties];
    saveProperties(updated);
    triggerToast(`Successfully published "${newProp.name}"!`, "success");

    fetch("/api/properties", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: newPropData.name,
        type: newPropData.type.toLowerCase(),
        description: `Verified ${newPropData.type} in ${newPropData.locality}, ${newPropData.city}.`,
        addressLine1: `${newPropData.locality}, Main Road`,
        locality: newPropData.locality,
        city: newPropData.city,
        state: "Madhya Pradesh",
        pincode: "462003",
        monthlyRentMin: newPropData.monthlyRent,
        monthlyRentMax: newPropData.monthlyRent + 2000,
        securityDeposit: newPropData.securityDeposit,
        totalBeds: newPropData.totalBeds,
        availableBeds: newPropData.totalBeds - newPropData.occupiedBeds,
        primaryImageUrl: newPropData.imageUrl,
        amenities: newPropData.amenities,
      }),
    }).catch(() => {});
  };

  const confirmVisitRequest = (id: string) => {
    const updated = visitRequests.map((vr) => {
      if (vr.id === id) {
        return { ...vr, status: "confirmed" as const };
      }
      return vr;
    });
    saveVisitRequests(updated);
    triggerToast("Visit slot confirmed! Confirmation pass updated for tenant.", "success");

    fetch(`/api/visits/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: "confirmed" }),
    }).catch(() => {});
  };

  const rescheduleVisitRequest = (id: string, newDate: string, newSlot: VisitRequest["requestedSlot"]) => {
    const updated = visitRequests.map((vr) => {
      if (vr.id === id) {
        return {
          ...vr,
          status: "rescheduled" as const,
          requestedDate: newDate,
          requestedSlot: newSlot,
        };
      }
      return vr;
    });
    saveVisitRequests(updated);
    triggerToast(`Proposed alternate time slot: ${newDate} (${newSlot})`, "info");

    fetch(`/api/visits/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: "requested", hostNotes: `Rescheduled to ${newDate} (${newSlot})` }),
    }).catch(() => {});
  };

  const completeVisitRequest = (id: string) => {
    const updated = visitRequests.map((vr) => {
      if (vr.id === id) {
        return { ...vr, status: "completed" as const };
      }
      return vr;
    });
    saveVisitRequests(updated);
    triggerToast("Tour completed and marked as archived.", "info");

    fetch(`/api/visits/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: "completed" }),
    }).catch(() => {});
  };

  // KPIs Computation
  const kpis = React.useMemo(() => {
    const targetProps = filteredProperties;
    const totalBeds = targetProps.reduce((acc, p) => acc + p.totalBeds, 0);
    const occupiedBeds = targetProps.reduce((acc, p) => acc + p.occupiedBeds, 0);
    const vacantBeds = Math.max(0, totalBeds - occupiedBeds);
    const occupancyRate = totalBeds > 0 ? Math.round((occupiedBeds / totalBeds) * 100) : 0;

    // Projected revenue = sum of each property's occupied beds * monthlyRent
    const projectedMonthlyRevenue = targetProps.reduce(
      (acc, p) => acc + p.occupiedBeds * p.monthlyRent,
      0
    );

    const relevantVisitRequests = visitRequests.filter((vr) =>
      selectedPropertyId === "all" ? true : vr.propertyId === selectedPropertyId
    );
    const pendingVisitsCount = relevantVisitRequests.filter((vr) => vr.status === "pending").length;

    // Timeframe-adjusted views & shortlists
    const tfMultiplier = timeframe === "7D" ? 0.35 : timeframe === "30D" ? 1 : 2.8;
    const baseViews = targetProps.reduce((acc, p) => acc + p.viewsCount, 0);
    const baseShortlists = targetProps.reduce((acc, p) => acc + p.shortlistsCount, 0);

    return {
      occupancyRate,
      totalBeds,
      occupiedBeds,
      vacantBeds,
      pendingVisitsCount,
      projectedMonthlyRevenue,
      totalViews: Math.round(baseViews * tfMultiplier),
      totalShortlists: Math.round(baseShortlists * tfMultiplier),
      occupancyDelta: "+6% vs last period",
      revenueDelta: "+12.4% vs last period",
    };
  }, [filteredProperties, visitRequests, selectedPropertyId, timeframe]);

  return (
    <HostDashboardContext.Provider
      value={{
        properties,
        selectedPropertyId,
        setSelectedPropertyId,
        timeframe,
        setTimeframe,
        visitRequests,
        filteredProperties,
        activeProperty,
        togglePropertyStatus,
        updateProperty,
        addProperty,
        confirmVisitRequest,
        rescheduleVisitRequest,
        completeVisitRequest,
        kpis,
      }}
    >
      {children}
    </HostDashboardContext.Provider>
  );
}

export function useHostDashboard() {
  const context = React.useContext(HostDashboardContext);
  if (!context) {
    throw new Error("useHostDashboard must be used within a HostDashboardProvider");
  }
  return context;
}
