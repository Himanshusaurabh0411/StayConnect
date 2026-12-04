import { z } from "zod";

export const phoneSchema = z
  .string()
  .trim()
  .min(10, "Phone number must be at least 10 digits")
  .max(16, "Phone number too long")
  .refine((val) => {
    const digits = val.replace(/\D/g, "").slice(-10);
    return /^[6-9]\d{9}$/.test(digits) || /^\d{10}$/.test(digits);
  }, "Enter a valid 10-digit Indian mobile number");

// Never permit self-signup/login as "admin" from public endpoints
export const publicRoleSchema = z.enum(["student", "owner"]).default("student");

export const otpRequestSchema = z.object({
  phone: phoneSchema,
  role: publicRoleSchema,
  purpose: z.enum(["login", "register", "verify"]).default("login"),
});

export const otpVerifySchema = z.object({
  phone: phoneSchema,
  otp: z.string().trim().regex(/^\d{6}$/, "OTP must be 6 digits"),
  role: publicRoleSchema,
  mode: z.enum(["login", "register"]).default("login"),
  displayName: z.string().trim().min(2).max(80).optional(),
  password: z.string().min(6, "Password must be at least 6 characters").max(100).optional().or(z.literal("")),
  email: z.string().trim().email("Enter a valid email address").optional().or(z.literal("")),
  city: z.string().trim().min(2).max(60).optional().or(z.literal("")),
  collegeName: z.string().trim().max(120).optional().or(z.literal("")),
  organizationName: z.string().trim().max(120).optional().or(z.literal("")),
});

export const registerWithOtpSchema = otpVerifySchema.extend({
  mode: z.literal("register").default("register"),
  displayName: z.string().trim().min(2, "Full name is required (min 2 characters)").max(80),
});

export const userLoginSchema = z
  .object({
    identifier: z.string().trim().min(3, "Enter your 10-digit mobile or email").max(120).optional(),
    phone: z.string().trim().max(20).optional(),
    email: z.string().trim().email("Enter a valid email address").optional(),
    password: z.string().min(6, "Password must be at least 6 characters").optional(),
    otp: z.string().trim().regex(/^\d{6}$/, "OTP must be 6 digits").optional(),
    role: publicRoleSchema,
    displayName: z.string().trim().min(2).max(80).optional(),
  })
  .refine(
    (data) => Boolean((data.identifier && data.identifier.length >= 3) || data.phone || data.email),
    { message: "Mobile number or email address is required", path: ["identifier"] }
  );

export const passwordResetSchema = z.object({
  phone: phoneSchema,
  otp: z.string().trim().regex(/^\d{6}$/, "OTP must be 6 digits"),
  newPassword: z.string().min(6, "Password must be at least 6 characters").max(100),
});

export const guestLoginSchema = z.object({
  bookingCode: z.string().trim().min(4, "Booking code is required").toUpperCase(),
  phone: phoneSchema,
});

export const propertyCreateSchema = z.object({
  name: z.string().trim().min(3, "Property name must be at least 3 characters").max(120),
  type: z.enum(["pg", "hostel", "coliving", "flat", "apartment", "single_room", "shared_room"]),
  description: z.string().trim().min(10, "Description must be at least 10 characters").max(3000),
  addressLine1: z.string().trim().min(5, "Address line 1 is required").max(250),
  locality: z.string().trim().min(2, "Locality is required").max(120),
  city: z.string().trim().min(2, "City is required").max(80),
  state: z.string().trim().min(2, "State is required").max(80),
  pincode: z.string().trim().regex(/^\d{6}$/, "Valid 6-digit Pincode is required"),
  latitude: z.number().min(-90).max(90).default(28.5355),
  longitude: z.number().min(-180).max(180).default(77.391),
  monthlyRentMin: z.number().int().positive("Minimum rent must be positive").max(500000),
  monthlyRentMax: z.number().int().positive("Maximum rent must be positive").max(500000),
  securityDeposit: z.number().int().nonnegative().max(1000000).default(0),
  genderPreference: z.enum(["male", "female", "any"]).default("any"),
  furnishingStatus: z.enum(["furnished", "semi_furnished", "unfurnished"]).default("furnished"),
  totalBeds: z.number().int().min(1).max(2000).default(1),
  availableBeds: z.number().int().nonnegative().max(2000).default(1),
  hasFood: z.boolean().default(false),
  foodCostEstimate: z.number().int().nonnegative().max(50000).optional().default(0),
  electricityEstimate: z.number().int().nonnegative().max(50000).optional().default(650),
  primaryImageUrl: z.string().url().optional(),
  images: z.array(z.string().url()).max(15).optional().default([]),
  amenities: z.array(z.string().trim().max(60)).max(30).optional().default([]),
  specifications: z.record(z.string(), z.any()).optional().default({}),
});

export const propertyUpdateSchema = z
  .object({
    isPaused: z.boolean().optional(),
    availableBeds: z.number().int().nonnegative().max(2000).optional(),
    totalBeds: z.number().int().min(1).max(2000).optional(),
    monthlyRentMin: z.number().int().positive().max(500000).optional(),
    monthlyRentMax: z.number().int().positive().max(500000).optional(),
    securityDeposit: z.number().int().nonnegative().max(1000000).optional(),
    description: z.string().trim().min(10).max(3000).optional(),
    amenities: z.array(z.string().trim().max(60)).max(30).optional(),
  })
  .strict();

export const bookingReserveSchema = z.object({
  propertyId: z.string().trim().min(1, "Property ID is required"),
  roomId: z.string().trim().optional(),
  bedId: z.string().trim().optional(),
  guestName: z.string().trim().min(2, "Guest name is required").max(80),
  guestPhone: phoneSchema,
  moveInDate: z.string().min(1, "Move-in date is required"),
  tokenAmount: z.number().int().min(500).max(25000).default(999),
  monthlyRent: z.number().int().positive().optional(),
  securityDeposit: z.number().int().nonnegative().optional(),
  paymentMethod: z.enum(["upi", "card", "netbanking", "gpay", "phonepe", "paytm"]).default("upi"),
  upiTxnId: z.string().trim().max(100).optional(),
});

export const bookingStatusUpdateSchema = z.object({
  status: z.enum([
    "pending_payment",
    "token_held",
    "confirmed",
    "active_stay",
    "checked_out",
    "cancelled",
  ]),
  moveOutDate: z.string().optional(),
});

export const serviceTicketCreateSchema = z.object({
  propertyId: z.string().trim().min(1, "Property ID is required"),
  bookingId: z.string().trim().min(1, "Booking ID is required"),
  roomId: z.string().trim().optional(),
  category: z.enum(["electrical", "plumbing", "wifi", "cleaning", "appliance", "other"]),
  title: z.string().trim().min(3, "Title must be at least 3 characters").max(120),
  description: z.string().trim().min(10, "Description must be at least 10 characters").max(2000),
  priority: z.enum(["low", "medium", "high", "emergency"]).default("medium"),
  photos: z.array(z.string().url()).max(5).optional().default([]),
});

export const serviceTicketUpdateSchema = z.object({
  status: z.enum(["pending", "in_progress", "resolved", "closed"]),
  assignedStaffId: z.string().trim().optional(),
  priority: z.enum(["low", "medium", "high", "emergency"]).optional(),
});

export const propertyVisitSchema = z.object({
  propertyId: z.string().trim().min(1, "Property ID is required"),
  visitorName: z.string().trim().min(2, "Visitor name is required").max(80),
  visitorPhone: phoneSchema,
  visitorRole: z.enum(["student", "professional"]).default("student"),
  visitType: z.enum(["in_person", "live_video"]).default("in_person"),
  preferredDate: z.string().min(1, "Preferred date is required"),
  timeSlot: z.string().trim().min(1, "Time slot is required").max(60),
  notes: z.string().trim().max(500).optional(),
});

export const propertyVisitStatusSchema = z.object({
  status: z.enum(["requested", "confirmed", "completed", "cancelled"]),
  hostNotes: z.string().trim().max(500).optional(),
});

export const submeterBillCreateSchema = z
  .object({
    propertyId: z.string().trim().min(1, "Property ID is required"),
    bookingId: z.string().trim().min(1, "Booking ID is required"),
    roomId: z.string().trim().optional(),
    billingMonth: z.string().trim().min(3, "Billing month is required").max(30),
    previousReading: z.number().nonnegative(),
    currentReading: z.number().nonnegative(),
    ratePerUnit: z.number().positive().max(30),
    discomName: z.string().trim().max(80).default("BESCOM / State DISCOM"),
    paymentStatus: z.enum(["unpaid", "paid"]).default("unpaid"),
  })
  .refine((d) => d.currentReading >= d.previousReading, {
    message: "Current meter reading cannot be less than previous reading",
    path: ["currentReading"],
  });

export const chatMessageCreateSchema = z.object({
  conversationId: z.string().trim().min(1, "Conversation ID is required"),
  content: z.string().trim().min(1, "Message content cannot be empty").max(2000),
});

export const conversationStartSchema = z.object({
  propertyId: z.string().trim().optional(),
  bookingId: z.string().trim().optional(),
  hostId: z.string().trim().min(1, "Host ID is required"),
  initialMessage: z.string().trim().min(1, "Initial message is required").max(2000),
});

export const rentalAgreementSignSchema = z.object({
  bookingId: z.string().trim().min(1, "Booking ID is required"),
  signerRole: z.enum(["tenant", "owner"]),
  signatureSvg: z.string().min(10, "Valid SVG or signature data is required").max(50000),
});

export const roommateProfileUpsertSchema = z.object({
  displayName: z.string().trim().min(2).max(80),
  avatarUrl: z.string().url().nullable().optional(),
  gender: z.enum(["male", "female", "other"]).nullable().optional(),
  age: z.number().int().min(17).max(60).optional(),
  occupation: z.enum(["student", "professional"]).default("student"),
  occupationDetail: z.string().trim().max(120).nullable().optional(),
  city: z.string().trim().min(2).max(60),
  preferredLocalities: z.array(z.string().trim().max(60)).max(10).optional().default([]),
  budgetMin: z.number().int().min(1500).max(200000),
  budgetMax: z.number().int().min(1500).max(250000),
  sleepHabit: z.enum(["early", "night"]).default("early"),
  dietHabit: z.enum(["veg", "any"]).default("veg"),
  studyHabit: z.enum(["quiet", "social"]).default("quiet"),
  bio: z.string().trim().max(500).nullable().optional(),
  isActive: z.boolean().optional(),
});

export const roommateConnectSchema = z.object({
  recipientUserId: z.string().trim().min(1, "Recipient user ID is required"),
  message: z.string().trim().min(5).max(500),
});

export const roommateRespondSchema = z.object({
  action: z.enum(["accepted", "rejected"]),
});

export const reviewCreateSchema = z.object({
  propertyId: z.string().trim().min(1, "Property ID is required"),
  reviewerName: z.string().trim().min(2).max(80).optional(),
  stayDurationMonths: z.number().int().min(1).max(60).default(6),
  overallRating: z.number().min(1).max(5),
  cleanlinessRating: z.number().int().min(1).max(5),
  foodRating: z.number().int().min(1).max(5),
  ownerRating: z.number().int().min(1).max(5),
  waterRating: z.number().int().min(1).max(5),
  electricityRating: z.number().int().min(1).max(5),
  securityRating: z.number().int().min(1).max(5),
  maintenanceRating: z.number().int().min(1).max(5),
  comment: z.string().trim().min(10, "Review must be at least 10 characters").max(2000),
});

export const reportCreateSchema = z.object({
  targetType: z.enum(["property", "roommate", "message"]),
  propertyId: z.string().trim().optional(),
  reportedUserId: z.string().trim().optional(),
  category: z.string().trim().min(3).max(80),
  description: z.string().trim().min(10).max(1500),
});
