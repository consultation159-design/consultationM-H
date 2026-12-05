"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Icon } from "@/components/icons";

export function AccessRequestActions({ requestId }: { requestId: string }) {
  const router = useRouter();
  const [busy, setBusy] = useState<"approve" | "reject" | null>(null);

  async function act(action: "approve" | "reject") {
    setBusy(action);
    try {
      await fetch("/api/admin/access", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ requestId, action }),
      });
      router.refresh();
    } finally {
      setBusy(null);
    }
  }

  return (
    <div className="flex gap-2">
      <button
        onClick={() => act("approve")}
        disabled={busy !== null}
        className="btn btn-primary btn-sm"
      >
        {busy === "approve" ? (
          <Icon name="refresh" className="h-3.5 w-3.5 animate-spin" />
        ) : (
          <Icon name="check" className="h-3.5 w-3.5" />
        )}
        Approve
      </button>
      <button
        onClick={() => act("reject")}
        disabled={busy !== null}
        className="btn btn-outline btn-sm"
      >
        {busy === "reject" ? (
          <Icon name="refresh" className="h-3.5 w-3.5 animate-spin" />
        ) : (
          <Icon name="x" className="h-3.5 w-3.5" />
        )}
        Reject
      </button>
    </div>
  );
}
