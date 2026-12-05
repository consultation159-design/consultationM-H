import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { getAdminUser } from "@/lib/auth";
import type { Service } from "@prisma/client";

const toggleSchema = z.object({
  userId: z.string().min(1),
  service: z.enum(["EUROPE_JOBS", "CONSULTATION", "COMPANY_LISTS", "COURSE"]),
  granted: z.boolean(),
});

const requestSchema = z.object({
  requestId: z.string().min(1),
  action: z.enum(["approve", "reject"]),
  note: z.string().trim().max(300).optional(),
});

export async function POST(request: Request) {
  const admin = await getAdminUser();
  if (!admin) {
    return NextResponse.json({ ok: false, error: "Admin access required." }, { status: 401 });
  }

  const body = await request.json().catch(() => null);

  // Direct per-user toggle
  if (body && "userId" in body && "service" in body) {
    const parsed = toggleSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { ok: false, error: parsed.error.issues[0]?.message ?? "Invalid input" },
        { status: 400 }
      );
    }

    const { userId, service, granted } = parsed.data;
    const target = await prisma.user.findUnique({ where: { id: userId } });
    if (!target) {
      return NextResponse.json({ ok: false, error: "User not found." }, { status: 404 });
    }

    if (granted) {
      await prisma.serviceAccess.upsert({
        where: { userId_service: { userId, service: service as Service } },
        update: { grantedBy: admin.name },
        create: {
          userId,
          service: service as Service,
          grantedBy: admin.name,
        },
      });
      await prisma.accessRequest.updateMany({
        where: { userId, service: service as Service, status: "PENDING" },
        data: { status: "APPROVED" },
      });
    } else {
      await prisma.serviceAccess.deleteMany({
        where: { userId, service: service as Service },
      });
    }

    return NextResponse.json({ ok: true });
  }

  // Approve / reject a pending access request
  const parsed = requestSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { ok: false, error: parsed.error.issues[0]?.message ?? "Invalid input" },
      { status: 400 }
    );
  }

  const accessRequest = await prisma.accessRequest.findUnique({
    where: { id: parsed.data.requestId },
  });
  if (!accessRequest) {
    return NextResponse.json({ ok: false, error: "Request not found." }, { status: 404 });
  }

  if (parsed.data.action === "approve") {
    await prisma.$transaction([
      prisma.serviceAccess.upsert({
        where: {
          userId_service: {
            userId: accessRequest.userId,
            service: accessRequest.service,
          },
        },
        update: { grantedBy: admin.name },
        create: {
          userId: accessRequest.userId,
          service: accessRequest.service,
          grantedBy: admin.name,
        },
      }),
      prisma.accessRequest.update({
        where: { id: accessRequest.id },
        data: { status: "APPROVED", note: parsed.data.note ?? null },
      }),
    ]);
  } else {
    await prisma.accessRequest.update({
      where: { id: accessRequest.id },
      data: { status: "REJECTED", note: parsed.data.note ?? null },
    });
  }

  return NextResponse.json({ ok: true });
}
