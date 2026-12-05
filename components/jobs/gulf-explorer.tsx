"use client";

import { useMemo, useState } from "react";
import { Icon } from "@/components/icons";
import { JobCard, type JobCardData } from "./job-card";
import { CATEGORIES, GULF_COUNTRIES } from "@/lib/constants";

export function GulfJobsExplorer({
  jobs,
  recommended,
  loggedIn,
}: {
  jobs: JobCardData[];
  recommended: JobCardData[];
  loggedIn: boolean;
}) {
  const [query, setQuery] = useState("");
  const [country, setCountry] = useState("all");
  const [category, setCategory] = useState("all");
  const [tab, setTab] = useState<"all" | "matched">("all");

  const filtered = useMemo(() => {
    const source = tab === "matched" ? recommended : jobs;
    const q = query.trim().toLowerCase();
    return source.filter((job) => {
      if (country !== "all" && job.country !== country) return false;
      if (category !== "all" && job.category !== category) return false;
      if (!q) return true;
      return [job.title, job.company ?? "", job.city ?? "", job.description]
        .join(" ")
        .toLowerCase()
        .includes(q);
    });
  }, [jobs, recommended, tab, query, country, category]);

  return (
    <div>
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => setTab("all")}
            className={`btn btn-sm ${tab === "all" ? "btn-primary" : "btn-outline"}`}
          >
            All Gulf jobs
          </button>
          {loggedIn && (
            <button
              onClick={() => setTab("matched")}
              className={`btn btn-sm ${tab === "matched" ? "btn-primary" : "btn-outline"}`}
            >
              <Icon name="sparkles" className="h-4 w-4" />
              Matched to your CV
            </button>
          )}
        </div>
        <p className="text-xs text-ink-soft">
          {filtered.length} result{filtered.length === 1 ? "" : "s"}
          {tab === "matched" && " · ranked by CV skills, categories and countries"}
        </p>
      </div>

      <div className="mt-5 grid gap-3 md:grid-cols-[1.4fr_1fr_1fr]">
        <div className="relative">
          <Icon
            name="search"
            className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-soft/60"
          />
          <input
            className="input pl-10"
            placeholder="Search title, employer or keyword"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>
        <select
          className="input"
          value={country}
          onChange={(e) => setCountry(e.target.value)}
          aria-label="Filter by country"
        >
          <option value="all">All countries</option>
          {GULF_COUNTRIES.map((item) => (
            <option key={item} value={item}>
              {item}
            </option>
          ))}
        </select>
        <select
          className="input"
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          aria-label="Filter by category"
        >
          <option value="all">All categories</option>
          {CATEGORIES.map((item) => (
            <option key={item} value={item}>
              {item}
            </option>
          ))}
        </select>
      </div>

      {tab === "matched" && !recommended.length ? (
        <div className="mt-10 rounded-3xl border border-dashed border-line bg-white p-10 text-center">
          <span className="mx-auto grid h-12 w-12 place-items-center rounded-full bg-gold-soft text-gold-deep">
            <Icon name="file-text" className="h-6 w-6" />
          </span>
          <h3 className="mt-4 text-base font-semibold text-ink">No matches yet</h3>
          <p className="mx-auto mt-2 max-w-sm text-sm leading-relaxed text-ink-soft">
            Add your CV and target countries to your profile, then come back — we
            rank Gulf roles against your skills and preferences.
          </p>
        </div>
      ) : filtered.length === 0 ? (
        <div className="mt-10 rounded-3xl border border-dashed border-line bg-white p-10 text-center">
          <h3 className="text-base font-semibold text-ink">No listings match those filters</h3>
          <p className="mt-2 text-sm text-ink-soft">
            Try a broader keyword or clear the country and category filters.
          </p>
        </div>
      ) : (
        <div className="mt-8 grid gap-5 lg:grid-cols-2">
          {filtered.map((job) => (
            <JobCard key={job.id} job={job} variant="gulf" />
          ))}
        </div>
      )}
    </div>
  );
}
