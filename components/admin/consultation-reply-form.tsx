"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Icon } from "@/components/icons";

export function ConsultationReplyForm({ requestId }: { requestId: string }) {
  const router = useRouter();
  const [reply, setReply] = useState("");
  const [state, setState] = useState<"idle" | "loading" | "done" | "error">("idle");
  const [message, setMessage] = useState<string | null>(null);

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setState("loading");
    setMessage(null);

    try {
      const response = await fetch("/api/admin/consultation", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: requestId, reply }),
      });
      const data = await response.json();

      if (!response.ok || !data.ok) {
        setState("error");
        setMessage(data.error ?? "Could not send the reply.");
        return;
      }

      setState("done");
      setMessage("Reply sent to the candidate.");
      setReply("");
      router.refresh();
    } catch {
      setState("error");
      setMessage("Network error. Please try again.");
    }
  }

  return (
    <form onSubmit={submit} className="mt-3">
      <textarea
        className="input"
        rows={3}
        value={reply}
        onChange={(e) => setReply(e.target.value)}
        placeholder="Write the verification result and the next steps…"
        required
        minLength={2}
      />
      <div className="mt-2 flex items-center gap-3">
        <button type="submit" className="btn btn-primary btn-sm" disabled={state === "loading"}>
          {state === "loading" ? (
            <Icon name="refresh" className="h-3.5 w-3.5 animate-spin" />
          ) : (
            <Icon name="send" className="h-3.5 w-3.5" />
          )}
          Send reply
        </button>
        {message && (
          <span className={`text-xs ${state === "error" ? "text-danger" : "text-emerald"}`}>
            {message}
          </span>
        )}
      </div>
    </form>
  );
}
