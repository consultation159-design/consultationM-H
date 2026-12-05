import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { hashPassword, createSession } from "@/lib/auth";
import {
  MAX_CERT_BYTES,
  MAX_CV_BYTES,
  saveBuffer,
  fileExtension,
  ALLOWED_EXTENSIONS,
} from "@/lib/files";
import { extractCvText, extractSkills, detectExperienceYears } from "@/lib/cv";

const schema = z.object({
  name: z.string().trim().min(2, "Enter your full name").max(80),
  email: z.string().trim().email("Enter a valid email address").max(120),
  password: z.string().min(6, "Password must be at least 6 characters").max(72),
  age: z.coerce.number().int("Enter your age").min(18, "You must be at least 18").max(75),
  passportNumber: z.string().trim().min(4, "Enter your passport number").max(30),
  phone: z.string().trim().max(30).optional().default(""),
  city: z.string().trim().max(60).optional().default(""),
  nationality: z.string().trim().max(40).optional().default("Egyptian"),
  currentTitle: z.string().trim().max(80).optional().default(""),
  experienceYears: z.coerce.number().int().min(0).max(50).optional().default(0),
  categories: z.array(z.string()).min(1, "Choose at least one job category").max(6),
  countries: z.array(z.string()).min(1, "Choose at least one target country").max(12),
});

function parseArray(value: FormDataEntryValue | null): string[] {
  if (typeof value !== "string" || !value) return [];
  try {
    const parsed = JSON.parse(value);
    return Array.isArray(parsed) ? parsed.filter((v) => typeof v === "string") : [];
  } catch {
    return [];
  }
}

export async function POST(request: Request) {
  try {
    const form = await request.formData();

    const payload = {
      name: form.get("name"),
      email: form.get("email"),
      password: form.get("password"),
      age: form.get("age"),
      passportNumber: form.get("passportNumber"),
      phone: form.get("phone") ?? "",
      city: form.get("city") ?? "",
      nationality: form.get("nationality") ?? "",
      currentTitle: form.get("currentTitle") ?? "",
      experienceYears: form.get("experienceYears") || 0,
      categories: parseArray(form.get("categories")),
      countries: parseArray(form.get("countries")),
    };

    const parsed = schema.safeParse(payload);
    if (!parsed.success) {
      return NextResponse.json(
        { ok: false, error: parsed.error.issues[0]?.message ?? "Invalid details" },
        { status: 400 }
      );
    }

    const data = parsed.data;
    const email = data.email.toLowerCase();

    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) {
      return NextResponse.json(
        { ok: false, error: "An account with this email already exists." },
        { status: 409 }
      );
    }

    let cvPath: string | null = null;
    let cvText: string | null = null;
    let skills: string[] = [];

    const cv = form.get("cv");
    if (cv instanceof File && cv.size > 0) {
      if (cv.size > MAX_CV_BYTES) {
        return NextResponse.json(
          { ok: false, error: "CV must be smaller than 10 MB." },
          { status: 400 }
        );
      }
      const ext = fileExtension(cv.name);
      if (!["pdf", "docx", "doc", "txt"].includes(ext)) {
        return NextResponse.json(
          { ok: false, error: "Upload your CV as PDF, DOCX or TXT." },
          { status: 400 }
        );
      }
      const buffer = Buffer.from(await cv.arrayBuffer());
      const saved = await saveBuffer(buffer, cv.name, "cv");
      cvPath = saved.publicPath;
      cvText = await extractCvText(buffer, cv.name);
      skills = extractSkills(cvText);
    }

    const certificatePaths: string[] = [];
    for (const file of form.getAll("certificates")) {
      if (!(file instanceof File) || file.size === 0) continue;
      if (file.size > MAX_CERT_BYTES) continue;
      if (!ALLOWED_EXTENSIONS.has(fileExtension(file.name))) continue;
      const buffer = Buffer.from(await file.arrayBuffer());
      const saved = await saveBuffer(buffer, file.name, "cert");
      certificatePaths.push(saved.publicPath);
    }

    const passwordHash = await hashPassword(data.password);

    const user = await prisma.user.create({
      data: {
        name: data.name,
        email,
        passwordHash,
        age: data.age,
        passportNumber: data.passportNumber,
        nationality: data.nationality || "Egyptian",
        phone: data.phone || null,
        city: data.city || null,
        currentTitle: data.currentTitle || null,
        experienceYears:
          data.experienceYears || (cvText ? detectExperienceYears(cvText) : 0),
        cvPath,
        cvText: cvText?.slice(0, 30000) ?? null,
        skills: JSON.stringify(skills),
        certificates: certificatePaths.length
          ? JSON.stringify(certificatePaths)
          : null,
        preferredCategories: JSON.stringify(data.categories),
        preferredCountries: JSON.stringify(data.countries),
      },
    });

    await createSession({ sub: user.id, role: user.role, name: user.name });

    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("Register failed:", error);
    return NextResponse.json(
      { ok: false, error: "Something went wrong. Please try again." },
      { status: 500 }
    );
  }
}
