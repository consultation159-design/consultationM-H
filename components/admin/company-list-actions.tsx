"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Icon } from "@/components/icons";

export function CompanyListActions({ requestId }: { requestId: string }) {
  const router = useRouter();
  const [note, setNote] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [state, setState] = useState<"idle" | "loading" | "done" | "error">("idle");
  const [message, setMessage] = useState<string | null>(null);

  async function submit(action: "approve" | "reject") {
    setState("loading");
    setMessage(null);

    try {
      const fd = new FormData();
      fd.append("id", requestId);
      fd.append("action", action);
      fd.append("note", note);
      if (action === "approve" && file) fd.append("file", file);

      const response = await fetch("/api/admin/company-list", {
        method: "POST",
        body: fd,
      });
      const data = await response.json();

      if (!response.ok || !data.ok) {
        setState("error");
        setMessage(data.error ?? "Could not update the request.");
        return;
      }

      setState("done");
      setMessage(action === "approve" ? "List approved and attached." : "Request rejected.");
      setNote("");
      setFile(null);
      router.refresh();
    } catch {
      setState("error");
      setMessage("Network error. Please try again.");
    }
  }

  return (
    <div className="mt-3 space-y-3">
      <input
        className="input"
        value={note}
        onChange={(e) => setNote(e.target.value)}
        placeholder="Note to the candidate (optional)"
      />
      <div className="flex flex-wrap items-center gap-2">
        <label className="btn btn-outline btn-sm cursor-pointer">
          <Icon name="upload" className="h-3.5 w-3.5" />
          {file ? file.name : "Attach list file"}
          <input
            type="file"
            accept=".pdf,.xlsx,.xls,.csv,.docx,.doc"
            className="sr-only"
            onChange={(e) => setFile(e.target.files?.[0] ?? null)}
          />
        </label>
        <button
          onClick={() => submit("approve")}
          disabled={state === "loading"}
          className="btn btn-primary btn-sm"
        >
          {state === "loading" ? (
            <Icon name="refresh" className="h-3.5 w-3.5 animate-spin" />
          ) : (
            <Icon name="check" className="h-3.5 w-3.5" />
          )}
          Approve
        </button>
        <button
          onClick={() => submit("reject")}
          disabled={state === "loading"}
          className="btn btn-outline btn-sm"
        >
          <Icon name="x" className="h-3.5 w-3.5" />
          Reject
        </button>
        {message && (
          <span className={`text-xs ${state === "error" ? "text-danger" : "text-emerald"}`}>
            {message}
          </span>
        )}
      </div>
    </div>
  );
}
