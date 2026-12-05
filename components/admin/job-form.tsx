"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Icon } from "@/components/icons";
import { CATEGORIES, GULF_COUNTRIES, EUROPE_COUNTRIES } from "@/lib/constants";

export function JobForm() {
  const router = useRouter();
  const [region, setRegion] = useState<"GULF" | "EUROPE">("GULF");
  const [title, setTitle] = useState("");
  const [company, setCompany] = useState("");
  const [country, setCountry] = useState("Saudi Arabia");
  const [city, setCity] = useState("");
  const [category, setCategory] = useState<string>(CATEGORIES[0]);
  const [description, setDescription] = useState("");
  const [requirements, setRequirements] = useState("");
  const [contactEmail, setContactEmail] = useState("");
  const [contactPhone, setContactPhone] = useState("");
  const [contactName, setContactName] = useState("");
  const [salaryMin, setSalaryMin] = useState("");
  const [salaryMax, setSalaryMax] = useState("");
  const [currency, setCurrency] = useState("SAR");
  const [sourceName, setSourceName] = useState("Manual entry");
  const [sourceUrl, setSourceUrl] = useState("");
  const [state, setState] = useState<"idle" | "loading" | "done" | "error">("idle");
  const [message, setMessage] = useState<string | null>(null);

  const countries = region === "GULF" ? GULF_COUNTRIES : EUROPE_COUNTRIES;

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setState("loading");
    setMessage(null);

    try {
      const response = await fetch("/api/admin/jobs", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          region,
          title,
          company,
          country,
          city,
          category,
          description,
          requirements,
          contactEmail,
          contactPhone,
          contactName,
          salaryMin: salaryMin ? Number(salaryMin) : null,
          salaryMax: salaryMax ? Number(salaryMax) : null,
          salaryCurrency: currency,
          sourceName,
          sourceUrl,
        }),
      });
      const data = await response.json();

      if (!response.ok || !data.ok) {
        setState("error");
        setMessage(data.error ?? "Could not add the job.");
        return;
      }

      setState("done");
      setMessage("Job added.");
      setTitle("");
      setCompany("");
      setCity("");
      setDescription("");
      setRequirements("");
      setContactEmail("");
      setContactPhone("");
      setContactName("");
      setSalaryMin("");
      setSalaryMax("");
      setSourceUrl("");
      router.refresh();
    } catch {
      setState("error");
      setMessage("Network error. Please try again.");
    }
  }

  return (
    <form onSubmit={submit} className="card p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-base font-semibold text-ink">Add a listing</h2>
        <div className="flex gap-1.5">
          {(["GULF", "EUROPE"] as const).map((value) => (
            <button
              key={value}
              type="button"
              onClick={() => {
                setRegion(value);
                setCountry(value === "GULF" ? GULF_COUNTRIES[0] : EUROPE_COUNTRIES[0]);
                setCurrency(value === "GULF" ? "SAR" : "EUR");
              }}
              className={`rounded-full px-3 py-1.5 text-xs font-semibold ${
                region === value
                  ? "bg-ink text-white"
                  : "border border-line bg-white text-ink-soft"
              }`}
            >
              {value}
            </button>
          ))}
        </div>
      </div>

      <p className="mt-1 text-xs leading-relaxed text-ink-soft">
        {region === "EUROPE"
          ? "Europe listings are shown without a company name or contact details."
          : "Gulf listings can carry the employer contact exactly as published."}
      </p>

      <div className="mt-5 grid gap-4 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <label className="label" htmlFor="job-title">
            Job title
          </label>
          <input
            id="job-title"
            className="input"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            required
          />
        </div>

        {region === "GULF" && (
          <div>
            <label className="label" htmlFor="job-company">
              Company
            </label>
            <input
              id="job-company"
              className="input"
              value={company}
              onChange={(e) => setCompany(e.target.value)}
            />
          </div>
        )}

        <div>
          <label className="label" htmlFor="job-country">
            Country
          </label>
          <select
            id="job-country"
            className="input"
            value={country}
            onChange={(e) => setCountry(e.target.value)}
          >
            {countries.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="label" htmlFor="job-city">
            City
          </label>
          <input
            id="job-city"
            className="input"
            value={city}
            onChange={(e) => setCity(e.target.value)}
          />
        </div>

        <div>
          <label className="label" htmlFor="job-category">
            Category
          </label>
          <select
            id="job-category"
            className="input"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
          >
            {CATEGORIES.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
        </div>

        <div className="sm:col-span-2">
          <label className="label" htmlFor="job-description">
            Description
          </label>
          <textarea
            id="job-description"
            className="input"
            rows={3}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            required
            minLength={10}
          />
        </div>

        <div className="sm:col-span-2">
          <label className="label" htmlFor="job-requirements">
            Requirements
          </label>
          <textarea
            id="job-requirements"
            className="input"
            rows={2}
            value={requirements}
            onChange={(e) => setRequirements(e.target.value)}
          />
        </div>

        {region === "GULF" && (
          <>
            <div>
              <label className="label" htmlFor="job-email">
                Contact email
              </label>
              <input
                id="job-email"
                type="email"
                className="input"
                value={contactEmail}
                onChange={(e) => setContactEmail(e.target.value)}
              />
            </div>
            <div>
              <label className="label" htmlFor="job-phone">
                Contact phone
              </label>
              <input
                id="job-phone"
                className="input"
                value={contactPhone}
                onChange={(e) => setContactPhone(e.target.value)}
              />
            </div>
            <div>
              <label className="label" htmlFor="job-contact">
                Contact name
              </label>
              <input
                id="job-contact"
                className="input"
                value={contactName}
                onChange={(e) => setContactName(e.target.value)}
              />
            </div>
          </>
        )}

        <div>
          <label className="label" htmlFor="job-min">
            Salary min
          </label>
          <input
            id="job-min"
            type="number"
            min={0}
            className="input"
            value={salaryMin}
            onChange={(e) => setSalaryMin(e.target.value)}
          />
        </div>
        <div>
          <label className="label" htmlFor="job-max">
            Salary max
          </label>
          <input
            id="job-max"
            type="number"
            min={0}
            className="input"
            value={salaryMax}
            onChange={(e) => setSalaryMax(e.target.value)}
          />
        </div>

        <div>
          <label className="label" htmlFor="job-currency">
            Currency
          </label>
          <input
            id="job-currency"
            className="input"
            value={currency}
            onChange={(e) => setCurrency(e.target.value)}
            maxLength={8}
          />
        </div>
        <div>
          <label className="label" htmlFor="job-source">
            Source name
          </label>
          <input
            id="job-source"
            className="input"
            value={sourceName}
            onChange={(e) => setSourceName(e.target.value)}
          />
        </div>

        <div className="sm:col-span-2">
          <label className="label" htmlFor="job-url">
            Source URL
          </label>
          <input
            id="job-url"
            type="url"
            className="input"
            value={sourceUrl}
            onChange={(e) => setSourceUrl(e.target.value)}
            placeholder="https://…"
          />
        </div>
      </div>

      {message && (
        <div
          className={`mt-4 flex items-start gap-2 rounded-xl px-4 py-3 text-xs ${
            state === "error" ? "bg-red-50 text-danger" : "bg-emerald-50 text-emerald"
          }`}
        >
          <Icon
            name={state === "error" ? "alert-circle" : "check-circle"}
            className="mt-0.5 h-4 w-4 shrink-0"
          />
          {message}
        </div>
      )}

      <button type="submit" className="btn btn-primary mt-5" disabled={state === "loading"}>
        {state === "loading" ? (
          <>
            <Icon name="refresh" className="h-4 w-4 animate-spin" />
            Saving…
          </>
        ) : (
          <>
            <Icon name="plus" className="h-4 w-4" />
            Add listing
          </>
        )}
      </button>
    </form>
  );
}
