import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import { SERVICE_LABELS } from "@/lib/constants";

const schema = z.object({
  service: z.enum(["EUROPE_JOBS", "CONSULTATION", "COMPANY_LISTS", "COURSE"]),
});

export async function POST(request: Request) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json(
      { ok: false, error: "Please log in to request access." },
      { status: 401 }
    );
  }

  const parsed = schema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ ok: false, error: "Invalid service." }, { status: 400 });
  }

  const { service } = parsed.data;

  const granted = await prisma.serviceAccess.findUnique({
    where: { userId_service: { userId: user.id, service } },
  });

  if (granted) {
    return NextResponse.json({
      ok: true,
      message: `${SERVICE_LABELS[service]} is already unlocked for your account.`,
    });
  }

  const pending = await prisma.accessRequest.findFirst({
    where: { userId: user.id, service, status: "PENDING" },
  });

  if (pending) {
    return NextResponse.json({
      ok: true,
      message: "Your request is already with the consultant team.",
    });
  }

  await prisma.accessRequest.create({
    data: { userId: user.id, service },
  });

  return NextResponse.json({
    ok: true,
    message: "Request sent. A consultant will review your profile shortly.",
  });
}
