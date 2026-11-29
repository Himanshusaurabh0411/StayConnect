import { z } from "zod";

export const phoneSchema = z
  .string()
  .min(10, "Phone number must be at least 10 digits")
  .max(15, "Phone number too long")
  .regex(/^[0-9+ -]+$/, "Invalid phone format");

export const userLoginSchema = z.object({
  phone: phoneSchema,
  password: z.string().min(6, "Password must be at least 6 characters").optional(),
  otp: z.string().length(4, "OTP must be 4 digits").optional(),
  role: z.enum(["student", "owner", "staff", "admin"]).default("student"),
});

export const guestLoginSchema = z.object({
  bookingCode: z.string().min(4, "Booking code is required").toUpperCase(),
  phone: phoneSchema,
});

export const propertyCreateSchema = z.object({
  name: z.string().min(3, "Property name must be at least 3 characters"),
  type: z.enum(["pg", "hostel", "coliving", "flat", "apartment", "single_room", "shared_room"]),
  description: z.string().min(10, "Description must be at least 10 characters"),
  addressLine1: z.string().min(5, "Address line 1 is required"),
  locality: z.string().min(2, "Locality is required"),
  city: z.string().min(2, "City is required"),
  state: z.string().min(2, "State is required"),
  pincode: z.string().min(6, "Valid 6-digit Pincode is required"),
  latitude: z.number().default(23.2599),
  longitude: z.number().default(77.4126),
  monthlyRentMin: z.number().positive("Minimum rent must be positive"),
  monthlyRentMax: z.number().positive("Maximum rent must be positive"),
  securityDeposit: z.number().nonnegative().default(0),
  genderPreference: z.enum(["male", "female", "any"]).default("any"),
  furnishingStatus: z.enum(["furnished", "semi_furnished", "unfurnished"]).default("furnished"),
  totalBeds: z.number().int().nonnegative().default(1),
  availableBeds: z.number().int().nonnegative().default(1),
  hasFood: z.boolean().default(false),
  foodCostEstimate: z.number().nonnegative().optional().default(0),
  electricityEstimate: z.number().nonnegative().optional().default(650),
  primaryImageUrl: z.string().url().optional(),
  images: z.array(z.string().url()).optional().default([]),
  amenities: z.array(z.string()).optional().default([]),
  specifications: z.record(z.string(), z.any()).optional().default({}),
});

export const bookingReserveSchema = z.object({
  propertyId: z.string().min(1, "Property ID is required"),
  roomId: z.string().optional(),
  bedId: z.string().optional(),
  guestName: z.string().min(2, "Guest name is required"),
  guestPhone: phoneSchema,
  moveInDate: z.string().min(1, "Move-in date is required"),
  tokenAmount: z.number().default(999),
  monthlyRent: z.number().positive(),
  securityDeposit: z.number().nonnegative(),
  paymentMethod: z.enum(["upi", "card", "netbanking"]).default("upi"),
  upiTxnId: z.string().optional(),
});

export const bookingStatusUpdateSchema = z.object({
  status: z.enum(["pending_payment", "token_held", "confirmed", "active_stay", "checked_out", "cancelled"]),
  moveOutDate: z.string().optional(),
});

export const serviceTicketCreateSchema = z.object({
  propertyId: z.string().min(1, "Property ID is required"),
  bookingId: z.string().min(1, "Booking ID is required"),
  roomId: z.string().optional(),
  category: z.enum(["electrical", "plumbing", "wifi", "cleaning", "appliance", "other"]),
  title: z.string().min(3, "Title must be at least 3 characters"),
  description: z.string().min(10, "Description must be at least 10 characters"),
  priority: z.enum(["low", "medium", "high", "emergency"]).default("medium"),
  photos: z.array(z.string().url()).optional().default([]),
});

export const serviceTicketUpdateSchema = z.object({
  status: z.enum(["pending", "in_progress", "resolved", "closed"]),
  assignedStaffId: z.string().optional(),
  priority: z.enum(["low", "medium", "high", "emergency"]).optional(),
});

export const propertyVisitSchema = z.object({
  propertyId: z.string().min(1, "Property ID is required"),
  visitorName: z.string().min(2, "Visitor name is required"),
  visitorPhone: phoneSchema,
  visitorRole: z.enum(["student", "professional"]).default("student"),
  visitType: z.enum(["in_person", "live_video"]).default("in_person"),
  preferredDate: z.string().min(1, "Preferred date is required"),
  timeSlot: z.string().min(1, "Time slot is required"),
  notes: z.string().optional(),
});

export const propertyVisitStatusSchema = z.object({
  status: z.enum(["requested", "confirmed", "completed", "cancelled"]),
  hostNotes: z.string().optional(),
});

export const submeterBillCreateSchema = z.object({
  propertyId: z.string().min(1, "Property ID is required"),
  bookingId: z.string().min(1, "Booking ID is required"),
  roomId: z.string().optional(),
  billingMonth: z.string().min(3, "Billing month is required"),
  previousReading: z.number().nonnegative(),
  currentReading: z.number().nonnegative(),
  ratePerUnit: z.number().positive(),
  discomName: z.string().default("BESCOM / State DISCOM"),
  paymentStatus: z.enum(["unpaid", "paid"]).default("unpaid"),
});

export const chatMessageCreateSchema = z.object({
  conversationId: z.string().min(1, "Conversation ID is required"),
  content: z.string().min(1, "Message content cannot be empty"),
});

export const conversationStartSchema = z.object({
  propertyId: z.string().optional(),
  bookingId: z.string().optional(),
  hostId: z.string().min(1, "Host ID is required"),
  initialMessage: z.string().min(1, "Initial message is required"),
});

export const rentalAgreementSignSchema = z.object({
  bookingId: z.string().min(1, "Booking ID is required"),
  signerRole: z.enum(["tenant", "owner"]),
  signatureSvg: z.string().min(10, "Valid SVG or signature data is required"),
});
