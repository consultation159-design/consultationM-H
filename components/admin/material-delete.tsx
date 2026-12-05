"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Icon } from "@/components/icons";

export function MaterialDelete({ id, title }: { id: string; title: string }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);

  async function remove() {
    if (!window.confirm(`Delete "${title}"?`)) return;
    setBusy(true);
    try {
      await fetch(`/api/admin/materials?id=${encodeURIComponent(id)}`, {
        method: "DELETE",
      });
      router.refresh();
    } finally {
      setBusy(false);
    }
  }

  return (
    <button
      onClick={remove}
      disabled={busy}
      className="grid h-8 w-8 place-items-center rounded-full border border-line text-ink-soft transition-colors hover:border-danger hover:text-danger disabled:opacity-50"
      aria-label="Delete material"
    >
      <Icon name="trash" className="h-4 w-4" />
    </button>
  );
}
