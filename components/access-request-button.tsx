"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Icon } from "@/components/icons";

export function AccessRequestButton({
  service,
  label = "Request access",
  className = "btn btn-primary btn-sm",
}: {
  service: "EUROPE_JOBS" | "CONSULTATION" | "COMPANY_LISTS" | "COURSE";
  label?: string;
  className?: string;
}) {
  const router = useRouter();
  const [state, setState] = useState<"idle" | "loading" | "done" | "error">("idle");
  const [message, setMessage] = useState<string | null>(null);

  async function request() {
    setState("loading");
    setMessage(null);

    try {
      const response = await fetch("/api/access/request", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ service }),
      });
      const data = await response.json();

      if (!response.ok || !data.ok) {
        setState("error");
        setMessage(data.error ?? "Could not send the request.");
        return;
      }

      setState("done");
      setMessage(data.message ?? "Request sent.");
      router.refresh();
    } catch {
      setState("error");
      setMessage("Network error. Please try again.");
    }
  }

  return (
    <div>
      <button
        type="button"
        onClick={request}
        disabled={state === "loading" || state === "done"}
        className={className}
      >
        {state === "loading" ? (
          <>
            <Icon name="refresh" className="h-4 w-4 animate-spin" />
            Sending…
          </>
        ) : state === "done" ? (
          <>
            <Icon name="check" className="h-4 w-4" />
            Request sent
          </>
        ) : (
          <>
            <Icon name="unlock" className="h-4 w-4" />
            {label}
          </>
        )}
      </button>
      {message && (
        <p
          className={`mt-2 text-xs ${
            state === "error" ? "text-danger" : "text-emerald"
          }`}
        >
          {message}
        </p>
      )}
    </div>
  );
}
