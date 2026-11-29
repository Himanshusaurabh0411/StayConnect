import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireHostOrStaff } from "@/lib/auth";
import { serviceTicketUpdateSchema } from "@/lib/validations";

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const auth = await requireHostOrStaff(req);
    if (auth.error || !auth.user) {
      return NextResponse.json({ error: auth.error }, { status: auth.status });
    }

    const { id } = await params;
    const body = await req.json();
    const result = serviceTicketUpdateSchema.safeParse(body);
    if (!result.success) {
      return NextResponse.json(
        { error: "Validation failed", details: result.error.flatten().fieldErrors },
        { status: 400 }
      );
    }

    const { status, assignedStaffId, priority } = result.data;

    const existing = await prisma.serviceTicket.findUnique({
      where: { id },
      include: { property: true },
    });

    if (!existing) {
      return NextResponse.json({ error: "Ticket not found" }, { status: 404 });
    }

    if (existing.property.ownerId !== auth.user.userId && auth.user.role !== "admin") {
      return NextResponse.json({ error: "Forbidden. Not property owner." }, { status: 403 });
    }

    const updated = await prisma.serviceTicket.update({
      where: { id },
      data: {
        status,
        ...(assignedStaffId !== undefined ? { assignedStaffId } : {}),
        ...(priority !== undefined ? { priority } : {}),
        ...(status === "resolved" ? { resolvedAt: new Date() } : {}),
      },
      include: {
        property: { select: { name: true } },
        assignedStaff: { select: { profile: { select: { displayName: true } } } },
      },
    });

    return NextResponse.json({ success: true, ticket: updated });
  } catch (err: any) {
    console.error("Ticket PATCH [id] error:", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
