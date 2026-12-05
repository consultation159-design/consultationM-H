"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Icon } from "@/components/icons";
import { SERVICES } from "@/lib/constants";

const SHORT: Record<string, string> = {
  EUROPE_JOBS: "Jobs",
  CONSULTATION: "Consult",
  COMPANY_LISTS: "Lists",
  COURSE: "Course",
};

export function AccessToggles({
  userId,
  initial,
}: {
  userId: string;
  initial: string[];
}) {
  const router = useRouter();
  const [granted, setGranted] = useState<string[]>(initial);
  const [busy, setBusy] = useState<string | null>(null);

  async function toggle(service: string) {
    const next = !granted.includes(service);
    setBusy(service);
    setGranted((prev) =>
      next ? Array.from(new Set([...prev, service])) : prev.filter((s) => s !== service)
    );

    try {
      const response = await fetch("/api/admin/access", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId, service, granted: next }),
      });
      if (!response.ok) {
        setGranted((prev) =>
          next ? prev.filter((s) => s !== service) : Array.from(new Set([...prev, service]))
        );
      }
      router.refresh();
    } finally {
      setBusy(null);
    }
  }

  return (
    <div className="flex flex-wrap gap-1.5">
      {SERVICES.map((service) => {
        const active = granted.includes(service.key);
        return (
          <button
            key={service.key}
            type="button"
            onClick={() => toggle(service.key)}
            disabled={busy === service.key}
            title={`${service.label}: ${active ? "unlocked" : "locked"}`}
            className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-[0.65rem] font-semibold transition-colors disabled:opacity-60 ${
              active
                ? "border-emerald/30 bg-emerald-50 text-emerald"
                : "border-line bg-white text-ink-soft hover:border-ink/30"
            }`}
          >
            {active ? (
              <Icon name="check" className="h-3 w-3" />
            ) : (
              <Icon name="lock" className="h-3 w-3" />
            )}
            {SHORT[service.key] ?? service.short}
          </button>
        );
      })}
    </div>
  );
}
