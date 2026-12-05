import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { getAdminUser } from "@/lib/auth";

const schema = z.object({
  title: z.string().trim().min(2).max(120),
  company: z.string().trim().max(80).optional().default(""),
  country: z.string().trim().min(2).max(40),
  city: z.string().trim().max(40).optional().default(""),
  category: z.string().trim().min(2).max(60),
  description: z.string().trim().min(10).max(4000),
  requirements: z.string().trim().max(2000).optional().default(""),
  contactEmail: z.string().trim().max(80).optional().default(""),
  contactPhone: z.string().trim().max(30).optional().default(""),
  contactName: z.string().trim().max(60).optional().default(""),
  salaryMin: z.coerce.number().int().min(0).optional(),
  salaryMax: z.coerce.number().int().min(0).optional(),
  salaryCurrency: z.string().trim().max(8).optional().default(""),
  region: z.enum(["GULF", "EUROPE"]),
  sourceName: z.string().trim().max(60).optional().default("Manual entry"),
  sourceUrl: z.string().trim().max(300).optional().default(""),
  postedAt: z.string().optional(),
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

  const data = parsed.data;

  if (data.region === "EUROPE" && (data.contactEmail || data.contactPhone || data.company)) {
    return NextResponse.json(
      {
        ok: false,
        error:
          "Europe listings must not include a company name or contact details on this plan.",
      },
      { status: 400 }
    );
  }

  const job = await prisma.job.create({
    data: {
      title: data.title,
      company: data.company || null,
      country: data.country,
      city: data.city || null,
      category: data.category,
      description: data.description,
      requirements: data.requirements || null,
      contactEmail: data.contactEmail || null,
      contactPhone: data.contactPhone || null,
      contactName: data.contactName || null,
      salaryMin: data.salaryMin ?? null,
      salaryMax: data.salaryMax ?? null,
      salaryCurrency: data.salaryCurrency || null,
      region: data.region,
      sourceName: data.sourceName || "Manual entry",
      sourceUrl: data.sourceUrl || null,
      postedAt: data.postedAt ? new Date(data.postedAt) : new Date(),
    },
  });

  return NextResponse.json({ ok: true, id: job.id });
}

export async function DELETE(request: Request) {
  const admin = await getAdminUser();
  if (!admin) {
    return NextResponse.json({ ok: false, error: "Admin access required." }, { status: 401 });
  }

  const id = new URL(request.url).searchParams.get("id");
  if (!id) {
    return NextResponse.json({ ok: false, error: "Missing id." }, { status: 400 });
  }

  await prisma.job.deleteMany({ where: { id } });
  return NextResponse.json({ ok: true });
}
