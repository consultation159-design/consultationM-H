import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { SignJWT, jwtVerify } from "jose";
import type { Role, Service, User } from "@prisma/client";
import { prisma } from "@/lib/db";
import { hashPassword, verifyPassword } from "@/lib/password";

export { hashPassword, verifyPassword };

export const SESSION_COOKIE = "masar_session";
const SESSION_DAYS = 7;

const secret = new TextEncoder().encode(
  process.env.SESSION_SECRET || "dev-only-secret-change-before-deploying"
);

export type SessionPayload = {
  sub: string;
  role: Role;
  name: string;
};

export type SafeUser = Omit<User, "passwordHash">;

export async function createSession(payload: SessionPayload) {
  const token = await new SignJWT({ sub: payload.sub, role: payload.role, name: payload.name })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime(`${SESSION_DAYS}d`)
    .sign(secret);

  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: SESSION_DAYS * 24 * 60 * 60,
  });
}

export async function destroySession() {
  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE, "", {
    httpOnly: true,
    path: "/",
    maxAge: 0,
  });
}

export async function getSession(): Promise<SessionPayload | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE)?.value;
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, secret);
    return {
      sub: String(payload.sub),
      role: payload.role as Role,
      name: String(payload.name ?? ""),
    };
  } catch {
    return null;
  }
}

export async function getCurrentUser(): Promise<SafeUser | null> {
  const session = await getSession();
  if (!session) return null;
  const user = await prisma.user.findUnique({ where: { id: session.sub } });
  if (!user) return null;
  const { passwordHash: _ignored, ...safe } = user;
  void _ignored;
  return safe;
}

export async function requireUser(): Promise<SafeUser> {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  return user;
}

export async function requireAdmin(): Promise<SafeUser> {
  const user = await getCurrentUser();
  if (!user || user.role !== "ADMIN") redirect("/admin/login");
  return user;
}

export async function getAdminUser(): Promise<SafeUser | null> {
  const user = await getCurrentUser();
  return user && user.role === "ADMIN" ? user : null;
}

export async function getUserAccess(userId: string): Promise<Set<Service>> {
  const rows = await prisma.serviceAccess.findMany({
    where: { userId },
    select: { service: true },
  });
  return new Set(rows.map((r) => r.service));
}

export function can(user: SafeUser | null, service: Service, access: Set<Service>) {
  if (!user) return false;
  if (user.role === "ADMIN") return true;
  return access.has(service);
}
