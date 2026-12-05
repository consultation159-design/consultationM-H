import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { getAdminUser } from "@/lib/auth";

const schema = z.object({
  id: z.string().min(1),
  reply: z.string().trim().min(2, "Write a reply").max(4000),
});

export async function POST(request: Request) {
  const admin = await getAdminUser();
  if (!admin) {
    return NextResponse.json({ ok: false, error: "Admin access required." }, { status: 401 });
  }

  const parsed = schema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json(
      { ok: false, error: parsed.error.issues[0]?.message ?? "Invalid input" },
      { status: 400 }
    );
  }

  const consultation = await prisma.consultationRequest.findUnique({
    where: { id: parsed.data.id },
  });
  if (!consultation) {
    return NextResponse.json({ ok: false, error: "Request not found." }, { status: 404 });
  }

  await prisma.consultationRequest.update({
    where: { id: consultation.id },
    data: {
      adminReply: parsed.data.reply,
      status: "ANSWERED",
      repliedAt: new Date(),
    },
  });

  return NextResponse.json({ ok: true });
}
