import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";

const schema = z.object({
  companyName: z.string().trim().min(2, "Enter the company name").max(80),
  offerTitle: z.string().trim().min(2, "Enter the job title").max(100),
  country: z.string().trim().min(2, "Enter the country").max(40),
  salary: z.string().trim().max(60).optional().default(""),
  questions: z
    .string()
    .trim()
    .min(10, "Tell us a little more (at least 10 characters)")
    .max(3000),
});

export async function POST(request: Request) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ ok: false, error: "Please log in." }, { status: 401 });
  }

  const access = await prisma.serviceAccess.findUnique({
    where: { userId_service: { userId: user.id, service: "CONSULTATION" } },
  });
  if (!access && user.role !== "ADMIN") {
    return NextResponse.json(
      { ok: false, error: "Consultation access has not been unlocked for your account." },
      { status: 403 }
    );
  }

  const parsed = schema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json(
      { ok: false, error: parsed.error.issues[0]?.message ?? "Invalid input" },
      { status: 400 }
    );
  }

  await prisma.consultationRequest.create({
    data: { userId: user.id, ...parsed.data, salary: parsed.data.salary || null },
  });

  return NextResponse.json({
    ok: true,
    message: "Request received. A consultant will reply in your dashboard.",
  });
}
