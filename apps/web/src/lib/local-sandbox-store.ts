import fs from "fs";
import path from "path";
import { randomInt } from "crypto";
import { DEMO_PROPERTIES } from "@/data/demo-data";
import { getStateForCity } from "@/data/india-states-districts";

export interface SandboxUser {
  id: string;
  phone: string;
  email: string | null;
  role: "admin" | "owner" | "staff" | "student";
  passwordHash: string | null;
  organizationId: string | null;
  tokenVersion: number;
  isPhoneVerified: boolean;
  isEmailVerified: boolean;
  isActive: boolean;
  lastLoginAt: string | null;
  createdAt: string;
  organization?: { id: string; name: string; slug: string } | null;
  profile: {
    displayName: string;
    city: string | null;
    occupation: string;
    collegeName: string | null;
    workplaceName: string | null;
  };
  _count: {
    properties: number;
    bookings: number;
  };
}

export interface SandboxOtp {
  id: string;
  userId: string | null;
  phone: string;
  codeHash: string;
  role: string;
  purpose: string;
  attempts: number;
  expiresAt: string;
  consumedAt: string | null;
  createdAt: string;
}

export interface SandboxProperty {
  id: string;
  name: string;
  slug: string;
  type: string;
  locality: string;
  city: string;
  state: string;
  monthlyRentMin: number;
  totalBeds: number;
  availableBeds: number;
  isVerified: boolean;
  verificationLevel: number;
  isActive: boolean;
  isPaused: boolean;
  createdAt: string;
  owner: {
    id: string;
    phone: string;
    email: string | null;
    profile: { displayName: string | null };
  };
  _count: {
    bookings: number;
    visits: number;
    reviews: number;
    reports: number;
  };
}

export interface SandboxKyc {
  id: string;
  type: string;
  status: "pending" | "verified" | "rejected";
  maskedDocRef: string | null;
  documentRef: string | null;
  auditToken: string | null;
  reviewerNotes: string | null;
  createdAt: string;
  user: {
    id: string;
    phone: string;
    role: string;
    profile: { displayName: string | null };
  } | null;
  property: {
    id: string;
    name: string;
    city: string;
    locality: string;
    verificationLevel: number;
  } | null;
}

export interface SandboxReport {
  id: string;
  targetType: string;
  category: string;
  description: string;
  status: "pending" | "resolved" | "dismissed";
  resolutionNotes: string | null;
  createdAt: string;
  property: {
    id: string;
    name: string;
    city: string;
    isPaused: boolean;
  } | null;
  reporter: {
    phone: string;
    profile: { displayName: string | null };
  } | null;
  reportedUser: {
    phone: string;
    profile: { displayName: string | null };
  } | null;
}

export interface SandboxReview {
  id: string;
  reviewerName: string;
  stayDurationMonths: number;
  overallRating: number;
  comment: string;
  isVerifiedResident: boolean;
  createdAt: string;
  property: {
    id: string;
    name: string;
    city: string;
    locality: string;
    slug: string;
  } | null;
}

export interface SandboxAuditLog {
  id: string;
  action: string;
  entityType: string;
  entityId: string;
  metadataJson: string;
  createdAt: string;
  actor: {
    id: string;
    phone: string;
    role: string;
  } | null;
}

export interface LocalSandboxState {
  users: SandboxUser[];
  otpCodes: SandboxOtp[];
  properties: SandboxProperty[];
  verifications: SandboxKyc[];
  reports: SandboxReport[];
  reviews: SandboxReview[];
  auditLogs: SandboxAuditLog[];
}

const STORE_FILE = path.join("/tmp", "stayconnect-local-sandbox-v1.json");
const globalForSandbox = globalThis as unknown as {
  stayconnectSandbox?: LocalSandboxState;
};

function createInitialState(): LocalSandboxState {
  const now = new Date().toISOString();
  const org = { id: "org_prime", name: "StayConnect Prime Hospitality Group", slug: "stayconnect-prime" };

  const users: SandboxUser[] = [
    {
      id: "user_admin",
      phone: "+91 99999 00000",
      email: "admin@stayconnect.in",
      role: "admin",
      passwordHash: null,
      organizationId: null,
      tokenVersion: 1,
      isPhoneVerified: true,
      isEmailVerified: true,
      isActive: true,
      lastLoginAt: now,
      createdAt: now,
      organization: null,
      profile: {
        displayName: "System Administrator",
        city: "Bangalore",
        occupation: "Platform Admin",
        collegeName: null,
        workplaceName: "StayConnect",
      },
      _count: { properties: 0, bookings: 0 },
    },
    {
      id: "user_host",
      phone: "+91 98450 12894",
      email: "rajesh.sharma@stayconnect.in",
      role: "owner",
      passwordHash: null,
      organizationId: org.id,
      tokenVersion: 1,
      isPhoneVerified: true,
      isEmailVerified: true,
      isActive: true,
      lastLoginAt: now,
      createdAt: now,
      organization: org,
      profile: {
        displayName: "Property Host",
        city: "Noida",
        occupation: "Property Owner",
        collegeName: null,
        workplaceName: org.name,
      },
      _count: { properties: DEMO_PROPERTIES.length, bookings: 12 },
    },
    {
      id: "user_staff",
      phone: "+91 98450 99887",
      email: "suresh.staff@stayconnect.in",
      role: "staff",
      passwordHash: null,
      organizationId: org.id,
      tokenVersion: 1,
      isPhoneVerified: true,
      isEmailVerified: false,
      isActive: true,
      lastLoginAt: null,
      createdAt: now,
      organization: org,
      profile: {
        displayName: "Suresh Kumar",
        city: "Bhopal",
        occupation: "Caretaker",
        collegeName: null,
        workplaceName: org.name,
      },
      _count: { properties: 0, bookings: 0 },
    },
    {
      id: "user_student",
      phone: "+91 98765 43210",
      email: "siddharth.deshmukh@gmail.com",
      role: "student",
      passwordHash: null,
      organizationId: null,
      tokenVersion: 1,
      isPhoneVerified: true,
      isEmailVerified: true,
      isActive: true,
      lastLoginAt: now,
      createdAt: now,
      organization: null,
      profile: {
        displayName: "Siddharth Deshmukh",
        city: "Noida",
        occupation: "student",
        collegeName: "Amity University",
        workplaceName: null,
      },
      _count: { properties: 0, bookings: 1 },
    },
  ];

  const properties: SandboxProperty[] = DEMO_PROPERTIES.map((p, idx) => ({
    id: p.id,
    name: p.name,
    slug: p.slug,
    type: p.type,
    locality: p.locality,
    city: p.city,
    state: getStateForCity(p.city) || "India",
    monthlyRentMin: p.monthlyRentMin,
    totalBeds: p.totalBeds,
    availableBeds: p.availableBeds,
    isVerified: p.isVerified,
    verificationLevel: p.verificationLevel,
    isActive: true,
    isPaused: false,
    createdAt: p.createdAt || now,
    owner: {
      id: "user_host",
      phone: "+91 98450 12894",
      email: "rajesh.sharma@stayconnect.in",
      profile: { displayName: idx % 2 === 0 ? "StayConnect Partner Host" : "Verified Residence Owner" },
    },
    _count: {
      bookings: 2 + (idx % 5),
      visits: 3 + (idx % 7),
      reviews: p.reviewCount || 4,
      reports: idx === 1 ? 1 : 0,
    },
  }));

  const firstProp = properties[0];
  const secondProp = properties[1] || firstProp;

  const verifications: SandboxKyc[] = [
    {
      id: "kyc_1",
      type: "electricity_bill",
      status: "pending",
      maskedDocRef: "UPPCL-****4821",
      documentRef: "uppcl_sector126_2026.pdf",
      auditToken: "AUD-8821",
      reviewerNotes: null,
      createdAt: now,
      user: {
        id: "user_host",
        phone: "+91 98450 12894",
        role: "owner",
        profile: { displayName: "StayConnect Partner Host" },
      },
      property: firstProp
        ? {
            id: firstProp.id,
            name: firstProp.name,
            city: firstProp.city,
            locality: firstProp.locality,
            verificationLevel: firstProp.verificationLevel,
          }
        : null,
    },
    {
      id: "kyc_2",
      type: "aadhaar",
      status: "pending",
      maskedDocRef: "XXXX-XXXX-4910",
      documentRef: "digilocker_uid_4910",
      auditToken: "AUD-8822",
      reviewerNotes: null,
      createdAt: now,
      user: {
        id: "user_student",
        phone: "+91 98765 43210",
        role: "student",
        profile: { displayName: "Siddharth Deshmukh" },
      },
      property: null,
    },
  ];

  const reports: SandboxReport[] = [
    {
      id: "rep_1",
      targetType: "property",
      category: "Pricing Discrepancy",
      description: "Electricity sub-meter rate listed at ₹10/unit needs confirmation against local slab.",
      status: "pending",
      resolutionNotes: null,
      createdAt: now,
      property: secondProp
        ? {
            id: secondProp.id,
            name: secondProp.name,
            city: secondProp.city,
            isPaused: secondProp.isPaused,
          }
        : null,
      reporter: {
        phone: "+91 98765 43210",
        profile: { displayName: "Siddharth Deshmukh" },
      },
      reportedUser: null,
    },
  ];

  const reviews: SandboxReview[] = [
    {
      id: "rev_1",
      reviewerName: "Ananya Verma",
      stayDurationMonths: 9,
      overallRating: 4.8,
      comment: "Clean rooms, reliable Wi-Fi, and quick maintenance turnaround.",
      isVerifiedResident: true,
      createdAt: now,
      property: firstProp
        ? {
            id: firstProp.id,
            name: firstProp.name,
            city: firstProp.city,
            locality: firstProp.locality,
            slug: firstProp.slug,
          }
        : null,
    },
    {
      id: "rev_2",
      reviewerName: "Rohan Nair",
      stayDurationMonths: 4,
      overallRating: 4.5,
      comment: "Close to campus gate and zero hidden electricity charges.",
      isVerifiedResident: false,
      createdAt: now,
      property: secondProp
        ? {
            id: secondProp.id,
            name: secondProp.name,
            city: secondProp.city,
            locality: secondProp.locality,
            slug: secondProp.slug,
          }
        : null,
    },
  ];

  const auditLogs: SandboxAuditLog[] = [
    {
      id: "audit_init_1",
      action: "SYSTEM_BOOTSTRAP_READY",
      entityType: "Platform",
      entityId: "stayconnect_local",
      metadataJson: "{}",
      createdAt: now,
      actor: { id: "user_admin", phone: "+91 99999 00000", role: "admin" },
    },
  ];

  return { users, otpCodes: [], properties, verifications, reports, reviews, auditLogs };
}

export function getLocalSandboxState(): LocalSandboxState {
  if (globalForSandbox.stayconnectSandbox) {
    return globalForSandbox.stayconnectSandbox;
  }

  try {
    if (fs.existsSync(STORE_FILE)) {
      const raw = fs.readFileSync(STORE_FILE, "utf8");
      const parsed = JSON.parse(raw) as LocalSandboxState;
      if (parsed && Array.isArray(parsed.users) && Array.isArray(parsed.properties)) {
        globalForSandbox.stayconnectSandbox = parsed;
        return parsed;
      }
    }
  } catch {}

  const fresh = createInitialState();
  globalForSandbox.stayconnectSandbox = fresh;
  saveLocalSandboxState(fresh);
  return fresh;
}

export function saveLocalSandboxState(state: LocalSandboxState): void {
  globalForSandbox.stayconnectSandbox = state;
  try {
    fs.writeFileSync(STORE_FILE, JSON.stringify(state), "utf8");
  } catch {}
}

export function generateSandboxId(prefix: string): string {
  return `${prefix}_${Date.now()}_${randomInt(1000, 9999)}`;
}
