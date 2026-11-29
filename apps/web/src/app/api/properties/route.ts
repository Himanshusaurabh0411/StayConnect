import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireHostOrStaff, getCurrentUser } from "@/lib/auth";
import { propertyCreateSchema } from "@/lib/validations";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const q = searchParams.get("q")?.toLowerCase();
    const city = searchParams.get("city")?.toLowerCase();
    const type = searchParams.get("type");
    const minPrice = searchParams.get("minPrice") ? Number(searchParams.get("minPrice")) : undefined;
    const maxPrice = searchParams.get("maxPrice") ? Number(searchParams.get("maxPrice")) : undefined;
    const gender = searchParams.get("gender");
    const hostOnly = searchParams.get("hostOnly") === "true";

    const where: any = {
      isActive: true,
    };

    if (hostOnly) {
      const user = await getCurrentUser();
      if (!user) {
        return NextResponse.json({ error: "Host login required" }, { status: 401 });
      }
      where.ownerId = user.userId;
      delete where.isActive; // Hosts can see paused listings
    } else {
      where.isPaused = false;
    }

    if (city && city !== "all") {
      where.city = { contains: city };
    }

    if (type && type !== "all") {
      where.type = type;
    }

    if (gender && gender !== "any") {
      where.genderPreference = gender;
    }

    if (minPrice || maxPrice) {
      where.monthlyRentMin = {};
      if (minPrice) where.monthlyRentMin.gte = minPrice;
      if (maxPrice) where.monthlyRentMin.lte = maxPrice;
    }

    if (q) {
      where.OR = [
        { name: { contains: q } },
        { locality: { contains: q } },
        { city: { contains: q } },
        { description: { contains: q } },
      ];
    }

    const properties = await prisma.property.findMany({
      where,
      orderBy: { createdAt: "desc" },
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
          select: { bookings: true, visits: true },
        },
      },
    });

    // Format properties for frontend consumption
    const formatted = properties.map((p) => ({
      ...p,
      images: JSON.parse(p.imagesJson || "[]"),
      amenities: JSON.parse(p.amenitiesJson || "[]"),
      specifications: JSON.parse(p.specificationsJson || "{}"),
    }));

    return NextResponse.json({ properties: formatted, total: formatted.length });
  } catch (err: any) {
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

    const body = await req.json();
    const result = propertyCreateSchema.safeParse(body);
    if (!result.success) {
      return NextResponse.json(
        { error: "Validation failed", details: result.error.flatten().fieldErrors },
        { status: 400 }
      );
    }

    const data = result.data;
    const baseSlug = data.name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)+/g, "");
    const slug = `${baseSlug}-${Math.floor(1000 + Math.random() * 9000)}`;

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
        availableBeds: data.availableBeds,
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

    return NextResponse.json({ success: true, property }, { status: 201 });
  } catch (err: any) {
    console.error("Property POST error:", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
