import { prisma } from "@/lib/db";
import type { Service } from "@prisma/client";
import { SERVICE_LABELS, type ServiceKey } from "@/lib/constants";

export type AccessState = {
  granted: Set<Service>;
  pending: Set<Service>;
};

export async function getAccessState(userId: string): Promise<AccessState> {
  const [access, requests] = await Promise.all([
    prisma.serviceAccess.findMany({ where: { userId }, select: { service: true } }),
    prisma.accessRequest.findMany({
      where: { userId, status: "PENDING" },
      select: { service: true },
    }),
  ]);

  return {
    granted: new Set(access.map((a) => a.service)),
    pending: new Set(requests.map((r) => r.service)),
  };
}

export function serviceLabel(service: Service) {
  return SERVICE_LABELS[service as ServiceKey] ?? service;
}

export function accessBadge(
  service: Service,
  state: AccessState
): "granted" | "pending" | "locked" {
  if (state.granted.has(service)) return "granted";
  if (state.pending.has(service)) return "pending";
  return "locked";
}
