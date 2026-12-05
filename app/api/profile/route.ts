import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";

const schema = z.object({
  currentTitle: z.string().trim().max(80).optional().default(""),
  phone: z.string().trim().max(30).optional().default(""),
  city: z.string().trim().max(60).optional().default(""),
  experienceYears: z.coerce.number().int().min(0).max(50).optional().default(0),
  categories: z.array(z.string()).min(1).max(6),
  countries: z.array(z.string()).min(1).max(12),
});

export async function PATCH(request: Request) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ ok: false, error: "Please log in." }, { status: 401 });
  }

  try {
    const parsed = schema.safeParse(await request.json());
    if (!parsed.success) {
      return NextResponse.json(
        { ok: false, error: parsed.error.issues[0]?.message ?? "Invalid input" },
        { status: 400 }
      );
    }

    const data = parsed.data;
    await prisma.user.update({
      where: { id: user.id },
      data: {
        currentTitle: data.currentTitle || null,
        phone: data.phone || null,
        city: data.city || null,
        experienceYears: data.experienceYears,
        preferredCategories: JSON.stringify(data.categories),
        preferredCountries: JSON.stringify(data.countries),
      },
    });

    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("Profile update failed:", error);
    return NextResponse.json(
      { ok: false, error: "Could not save your preferences." },
      { status: 500 }
    );
  }
}
