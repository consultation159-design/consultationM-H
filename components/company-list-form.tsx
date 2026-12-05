"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Icon } from "@/components/icons";

export function CompanyListForm() {
  const router = useRouter();
  const [message, setMessage] = useState("");
  const [state, setState] = useState<"idle" | "loading" | "done" | "error">("idle");
  const [feedback, setFeedback] = useState<string | null>(null);

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setState("loading");
    setFeedback(null);

    try {
      const response = await fetch("/api/company-lists", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message }),
      });
      const data = await response.json();

      if (!response.ok || !data.ok) {
        setState("error");
        setFeedback(data.error ?? "Could not send the request.");
        return;
      }

      setState("done");
      setFeedback(data.message ?? "Request sent.");
      setMessage("");
      router.refresh();
    } catch {
      setState("error");
      setFeedback("Network error. Please try again.");
    }
  }

  return (
    <form onSubmit={submit} className="card p-6 sm:p-8">
      <h2 className="text-lg font-semibold text-ink">Request the updated list</h2>
      <p className="mt-1 text-xs leading-relaxed text-ink-soft">
        Tell us your field and the countries you care about. The team prepares the
        current list of hiring companies and attaches it to this request.
      </p>

      <div className="mt-5">
        <label className="label" htmlFor="message">
          Your field and target countries
        </label>
        <textarea
          id="message"
          className="input"
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="e.g. Healthcare and nursing, targeting Germany and the Netherlands. I have a BSc in Nursing and 4 years of ICU experience."
          rows={5}
        />
      </div>

      {feedback && (
        <div
          className={`mt-4 flex items-start gap-2 rounded-xl px-4 py-3 text-xs ${
            state === "error"
              ? "bg-red-50 text-danger"
              : "bg-emerald-50 text-emerald"
          }`}
        >
          <Icon
            name={state === "error" ? "alert-circle" : "check-circle"}
            className="mt-0.5 h-4 w-4 shrink-0"
          />
          {feedback}
        </div>
      )}

      <button
        type="submit"
        className="btn btn-primary mt-5 w-full"
        disabled={state === "loading"}
      >
        {state === "loading" ? (
          <>
            <Icon name="refresh" className="h-4 w-4 animate-spin" />
            Sending…
          </>
        ) : (
          <>
            Request the list
            <Icon name="send" className="h-4 w-4" />
          </>
        )}
      </button>
    </form>
  );
}
