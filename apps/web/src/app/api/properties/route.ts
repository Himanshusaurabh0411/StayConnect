import { NextRequest, NextResponse } from "next/server";
import { randomInt } from "crypto";
import { prisma, useLocalSandboxFallback } from "@/lib/prisma";
import {
  generateSandboxId,
  getLocalSandboxState,
  saveLocalSandboxState,
} from "@/lib/local-sandbox-store";
import { DEMO_PROPERTIES } from "@/data/demo-data";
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

    if (useLocalSandboxFallback()) {
      const store = getLocalSandboxState();
      let viewer = null;
      if (hostOnly) {
        viewer = await getCurrentUser(req);
        if (!viewer) {
          return NextResponse.json({ error: "Host login required" }, { status: 401 });
        }
      }

      const merged = store.properties
        .filter((p) => {
          if (hostOnly) {
            if (viewer && viewer.role !== "admin" && p.owner.id !== viewer.userId) {
              return false;
            }
          } else {
            if (!p.isActive || p.isPaused) return false;
          }

          if (city && city.toLowerCase() !== "all") {
            const cLow = city.toLowerCase();
            if (!p.city.toLowerCase().includes(cLow) && !p.state.toLowerCase().includes(cLow)) {
              return false;
            }
          }
          if (type && type.toLowerCase() !== "all" && p.type.toLowerCase() !== type.toLowerCase()) {
            return false;
          }
          if (minPrice && !Number.isNaN(minPrice) && p.monthlyRentMin < minPrice) return false;
          if (maxPrice && !Number.isNaN(maxPrice) && p.monthlyRentMin > maxPrice) return false;
          if (q) {
            const ql = q.toLowerCase();
            if (
              !p.name.toLowerCase().includes(ql) &&
              !p.locality.toLowerCase().includes(ql) &&
              !p.city.toLowerCase().includes(ql)
            ) {
              return false;
            }
          }
          return true;
        })
        .map((p) => {
          const demo = DEMO_PROPERTIES.find((d) => d.id === p.id || d.slug === p.slug);
          return {
            ...(demo || {}),
            id: p.id,
            name: p.name,
            slug: p.slug,
            type: p.type as any,
            locality: p.locality,
            city: p.city,
            state: p.state,
            monthlyRentMin: p.monthlyRentMin,
            monthlyRentMax: demo?.monthlyRentMax ?? Math.round(p.monthlyRentMin * 1.25),
            securityDeposit: demo?.securityDeposit ?? p.monthlyRentMin,
            genderPreference: (demo?.genderPreference ?? "any") as any,
            furnishingStatus: (demo?.furnishingStatus ?? "furnished") as any,
            roomTypes: demo?.roomTypes ?? ["double", "single"],
            availableBeds: p.availableBeds,
            totalBeds: p.totalBeds,
            isVerified: p.isVerified,
            verificationLevel: p.verificationLevel,
            averageRating: demo?.averageRating ?? 4.6,
            reviewCount: p._count?.reviews ?? demo?.reviewCount ?? 4,
            primaryImageUrl:
              demo?.primaryImageUrl ||
              "https://images.unsplash.com/photo-1554995207-c18c203602cb?auto=format&fit=crop&w=800&q=80",
            images: demo?.images || [
              "https://images.unsplash.com/photo-1554995207-c18c203602cb?auto=format&fit=crop&w=800&q=80",
            ],
            amenities: demo?.amenities || ["Wi-Fi", "Power Backup"],
            hasFood: demo?.hasFood ?? false,
            createdAt: p.createdAt,
            latitude: demo?.latitude ?? 28.5355,
            longitude: demo?.longitude ?? 77.391,
            isPaused: p.isPaused,
            _count: p._count,
          };
        });

      if (sort === "rent_asc") {
        merged.sort((a, b) => a.monthlyRentMin - b.monthlyRentMin);
      } else if (sort === "rent_desc") {
        merged.sort((a, b) => b.monthlyRentMin - a.monthlyRentMin);
      }

      const total = merged.length;
      const paged = merged.slice((page - 1) * limit, page * limit);

      return NextResponse.json({
        properties: paged,
        total,
        page,
        limit,
        totalPages: Math.max(1, Math.ceil(total / limit)),
      });
    }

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

    if (useLocalSandboxFallback()) {
      const store = getLocalSandboxState();
      const ownerUser = store.users.find((u) => u.id === auth.user.userId);
      const created = {
        id: generateSandboxId("prop"),
        name: data.name,
        slug,
        type: data.type,
        locality: data.locality,
        city: data.city,
        state: data.state,
        monthlyRentMin: data.monthlyRentMin,
        totalBeds: data.totalBeds,
        availableBeds: Math.min(data.availableBeds, data.totalBeds),
        isVerified: false,
        verificationLevel: 1,
        isActive: true,
        isPaused: false,
        createdAt: new Date().toISOString(),
        owner: {
          id: auth.user.userId,
          phone: auth.user.phone,
          email: auth.user.email || null,
          profile: { displayName: ownerUser?.profile?.displayName || "Property Host" },
        },
        _count: { bookings: 0, visits: 0, reviews: 0, reports: 0 },
      };
      store.properties.unshift(created);
      saveLocalSandboxState(store);

      await recordAuditLog({
        actorUserId: auth.user.userId,
        action: "PROPERTY_CREATED",
        entityType: "Property",
        entityId: created.id,
        ipAddress: getClientIp(req),
        metadata: { city: created.city, type: created.type },
      });

      return NextResponse.json({ success: true, property: created }, { status: 201 });
    }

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
