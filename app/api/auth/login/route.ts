import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { createSession, verifyPassword } from "@/lib/auth";

const schema = z.object({
  identifier: z.string().trim().min(1, "Enter your email or username"),
  password: z.string().min(1, "Enter your password"),
});

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = schema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { ok: false, error: parsed.error.issues[0]?.message ?? "Invalid input" },
        { status: 400 }
      );
    }

    const { identifier, password } = parsed.data;
    const email = identifier.toLowerCase();

    const user = await prisma.user.findFirst({
      where: { OR: [{ email }, { username: identifier }] },
    });

    if (!user || !(await verifyPassword(password, user.passwordHash))) {
      return NextResponse.json(
        { ok: false, error: "Incorrect email/username or password." },
        { status: 401 }
      );
    }

    await createSession({ sub: user.id, role: user.role, name: user.name });

    return NextResponse.json({
      ok: true,
      role: user.role,
      redirect: user.role === "ADMIN" ? "/admin" : "/dashboard",
    });
  } catch (error) {
    console.error("Login failed:", error);
    return NextResponse.json(
      { ok: false, error: "Something went wrong. Please try again." },
      { status: 500 }
    );
  }
}
