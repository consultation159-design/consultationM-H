import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";

const schema = z.object({
  message: z.string().trim().max(1000).optional().default(""),
});

export async function POST(request: Request) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ ok: false, error: "Please log in." }, { status: 401 });
  }

  const access = await prisma.serviceAccess.findUnique({
    where: { userId_service: { userId: user.id, service: "COMPANY_LISTS" } },
  });
  if (!access && user.role !== "ADMIN") {
    return NextResponse.json(
      { ok: false, error: "Company list access has not been unlocked for your account." },
      { status: 403 }
    );
  }

  const parsed = schema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ ok: false, error: "Invalid input." }, { status: 400 });
  }

  const openRequest = await prisma.companyListRequest.findFirst({
    where: { userId: user.id, status: "PENDING" },
  });

  if (openRequest) {
    return NextResponse.json({
      ok: true,
      message: "You already have a request in progress. The team is preparing your list.",
    });
  }

  await prisma.companyListRequest.create({
    data: { userId: user.id, message: parsed.data.message || null },
  });

  return NextResponse.json({
    ok: true,
    message: "Request sent. The updated list will appear here once approved.",
  });
}
