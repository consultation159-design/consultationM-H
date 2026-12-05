"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Icon } from "@/components/icons";
import { EUROPE_COUNTRIES } from "@/lib/constants";

export function ConsultationForm() {
  const router = useRouter();
  const [companyName, setCompanyName] = useState("");
  const [offerTitle, setOfferTitle] = useState("");
  const [country, setCountry] = useState("");
  const [salary, setSalary] = useState("");
  const [questions, setQuestions] = useState("");
  const [state, setState] = useState<"idle" | "loading" | "done" | "error">("idle");
  const [message, setMessage] = useState<string | null>(null);

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setState("loading");
    setMessage(null);

    try {
      const response = await fetch("/api/consultation", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ companyName, offerTitle, country, salary, questions }),
      });
      const data = await response.json();

      if (!response.ok || !data.ok) {
        setState("error");
        setMessage(data.error ?? "Could not send your request.");
        return;
      }

      setState("done");
      setMessage(data.message ?? "Request sent.");
      setCompanyName("");
      setOfferTitle("");
      setSalary("");
      setQuestions("");
      router.refresh();
    } catch {
      setState("error");
      setMessage("Network error. Please try again.");
    }
  }

  return (
    <form onSubmit={submit} className="card p-6 sm:p-8">
      <h2 className="text-lg font-semibold text-ink">Submit an offer for review</h2>
      <p className="mt-1 text-xs leading-relaxed text-ink-soft">
        Share the details exactly as they appear in the offer. Do not include
        banking information or identification numbers here.
      </p>

      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        <div>
          <label className="label" htmlFor="companyName">
            Company name
          </label>
          <input
            id="companyName"
            className="input"
            value={companyName}
            onChange={(e) => setCompanyName(e.target.value)}
            placeholder="Employer as written in the offer"
            required
            minLength={2}
          />
        </div>

        <div>
          <label className="label" htmlFor="offerTitle">
            Job title
          </label>
          <input
            id="offerTitle"
            className="input"
            value={offerTitle}
            onChange={(e) => setOfferTitle(e.target.value)}
            placeholder="e.g. Registered Nurse"
            required
            minLength={2}
          />
        </div>

        <div>
          <label className="label" htmlFor="country">
            Country
          </label>
          <select
            id="country"
            className="input"
            value={country}
            onChange={(e) => setCountry(e.target.value)}
            required
          >
            <option value="">Select a country</option>
            {EUROPE_COUNTRIES.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="label" htmlFor="salary">
            Salary (optional)
          </label>
          <input
            id="salary"
            className="input"
            value={salary}
            onChange={(e) => setSalary(e.target.value)}
            placeholder="e.g. €2,800 per month"
          />
        </div>

        <div className="sm:col-span-2">
          <label className="label" htmlFor="questions">
            What would you like us to verify?
          </label>
          <textarea
            id="questions"
            className="input"
            value={questions}
            onChange={(e) => setQuestions(e.target.value)}
            placeholder="e.g. Is this employer licensed to sponsor? Does the contract match the permit route? Are the deduction clauses normal?"
            required
            minLength={10}
            rows={5}
          />
        </div>
      </div>

      {message && (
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
          {message}
        </div>
      )}

      <button
        type="submit"
        className="btn btn-primary mt-6 w-full"
        disabled={state === "loading"}
      >
        {state === "loading" ? (
          <>
            <Icon name="refresh" className="h-4 w-4 animate-spin" />
            Sending…
          </>
        ) : (
          <>
            Send for review
            <Icon name="send" className="h-4 w-4" />
          </>
        )}
      </button>
    </form>
  );
}
