import { NextRequest, NextResponse } from "next/server";
import { randomInt } from "crypto";
import { prisma } from "@/lib/prisma";
import { requireHostOrStaff, getCurrentUser } from "@/lib/auth";
import { propertyCreateSchema } from "@/lib/validations";
import {
  checkRateLimit,
  getClientIp,
  rateLimitExceededResponse,
} from "@/lib/rate-limit";
import { recordAuditLog } from "@/lib/audit";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const q = searchParams.get("q")?.trim();
    const city = searchParams.get("city")?.trim();
    const type = searchParams.get("type")?.trim();
    const minPrice = searchParams.get("minPrice") ? Number(searchParams.get("minPrice")) : undefined;
    const maxPrice = searchParams.get("maxPrice") ? Number(searchParams.get("maxPrice")) : undefined;
    const gender = searchParams.get("gender")?.trim();
    const hostOnly = searchParams.get("hostOnly") === "true";
    const sort = searchParams.get("sort") || "newest";
    const page = Math.max(1, Number(searchParams.get("page") || "1"));
    const limit = Math.min(100, Math.max(1, Number(searchParams.get("limit") || "50")));

    const where: Record<string, any> = {
      isActive: true,
    };

    if (hostOnly) {
      const user = await getCurrentUser(req);
      if (!user) {
        return NextResponse.json({ error: "Host login required" }, { status: 401 });
      }
      if (user.role !== "admin") {
        where.ownerId = user.userId;
      }
      delete where.isActive;
    } else {
      where.isPaused = false;
    }

    if (city && city.toLowerCase() !== "all") {
      where.city = { contains: city, mode: "insensitive" };
    }

    if (type && type.toLowerCase() !== "all") {
      where.type = type.toLowerCase();
    }

    if (gender && gender.toLowerCase() !== "any") {
      where.genderPreference = gender.toLowerCase();
    }

    if ((minPrice && !Number.isNaN(minPrice)) || (maxPrice && !Number.isNaN(maxPrice))) {
      where.monthlyRentMin = {};
      if (minPrice && !Number.isNaN(minPrice)) where.monthlyRentMin.gte = minPrice;
      if (maxPrice && !Number.isNaN(maxPrice)) where.monthlyRentMin.lte = maxPrice;
    }

    if (q) {
      where.OR = [
        { name: { contains: q, mode: "insensitive" } },
        { locality: { contains: q, mode: "insensitive" } },
        { city: { contains: q, mode: "insensitive" } },
        { description: { contains: q, mode: "insensitive" } },
      ];
    }

    const orderBy =
      sort === "rent_asc"
        ? ({ monthlyRentMin: "asc" } as const)
        : sort === "rent_desc"
        ? ({ monthlyRentMin: "desc" } as const)
        : ({ createdAt: "desc" } as const);

    const [total, properties] = await Promise.all([
      prisma.property.count({ where }),
      prisma.property.findMany({
        where,
        orderBy,
        skip: (page - 1) * limit,
        take: limit,
        include: {
          rooms: {
            select: {
              id: true,
              roomNumber: true,
              roomType: true,
              monthlyRent: true,
              availableBeds: true,
              totalBeds: true,
            },
          },
          _count: {
            select: { bookings: true, visits: true, reviews: true },
          },
        },
      }),
    ]);

    const formatted = properties.map((p) => ({
      ...p,
      images: JSON.parse(p.imagesJson || "[]"),
      amenities: JSON.parse(p.amenitiesJson || "[]"),
      specifications: JSON.parse(p.specificationsJson || "{}"),
    }));

    return NextResponse.json({
      properties: formatted,
      total,
      page,
      limit,
      totalPages: Math.max(1, Math.ceil(total / limit)),
    });
  } catch (err) {
    console.error("Properties GET error:", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const auth = await requireHostOrStaff(req);
    if (auth.error || !auth.user) {
      return NextResponse.json({ error: auth.error }, { status: auth.status });
    }

    const rateLimit = await checkRateLimit(`prop:create:${auth.user.userId}`, 20, 3600);
    if (!rateLimit.allowed) return rateLimitExceededResponse(rateLimit.resetAt);

    const body = await req.json();
    const result = propertyCreateSchema.safeParse(body);
    if (!result.success) {
      return NextResponse.json(
        { error: "Validation failed", details: result.error.flatten().fieldErrors },
        { status: 400 }
      );
    }

    const data = result.data;
    if (data.monthlyRentMax < data.monthlyRentMin) {
      return NextResponse.json(
        { error: "Maximum rent must be greater than or equal to minimum rent." },
        { status: 400 }
      );
    }

    const baseSlug = data.name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)+/g, "");
    const slug = `${baseSlug}-${randomInt(1000, 9999)}`;

    const property = await prisma.property.create({
      data: {
        ownerId: auth.user.userId,
        organizationId: auth.user.organizationId,
        name: data.name,
        slug,
        type: data.type,
        description: data.description,
        addressLine1: data.addressLine1,
        locality: data.locality,
        city: data.city,
        state: data.state,
        pincode: data.pincode,
        latitude: data.latitude,
        longitude: data.longitude,
        monthlyRentMin: data.monthlyRentMin,
        monthlyRentMax: data.monthlyRentMax,
        securityDeposit: data.securityDeposit,
        genderPreference: data.genderPreference,
        furnishingStatus: data.furnishingStatus,
        totalBeds: data.totalBeds,
        availableBeds: Math.min(data.availableBeds, data.totalBeds),
        hasFood: data.hasFood,
        foodCostEstimate: data.foodCostEstimate,
        electricityEstimate: data.electricityEstimate,
        primaryImageUrl: data.primaryImageUrl || (data.images && data.images[0]) || null,
        imagesJson: JSON.stringify(data.images || []),
        amenitiesJson: JSON.stringify(data.amenities || []),
        specificationsJson: JSON.stringify(data.specifications || {}),
        isVerified: false,
        verificationLevel: 1,
      },
    });

    await recordAuditLog({
      actorUserId: auth.user.userId,
      action: "PROPERTY_CREATED",
      entityType: "Property",
      entityId: property.id,
      ipAddress: getClientIp(req),
      metadata: { city: property.city, type: property.type },
    });

    return NextResponse.json({ success: true, property }, { status: 201 });
  } catch (err) {
    console.error("Property POST error:", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
