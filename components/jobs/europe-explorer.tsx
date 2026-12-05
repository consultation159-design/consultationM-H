"use client";

import { useMemo, useState } from "react";
import { Icon } from "@/components/icons";
import { JobCard, type JobCardData } from "./job-card";

export type CountryGroup = { country: string; count: number };

export function EuropeJobsExplorer({
  jobs,
  countries,
}: {
  jobs: JobCardData[];
  countries: CountryGroup[];
}) {
  const [query, setQuery] = useState("");
  const [country, setCountry] = useState("all");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return jobs.filter((job) => {
      if (country !== "all" && job.country !== country) return false;
      if (!q) return true;
      return [job.title, job.city ?? "", job.description, job.category]
        .join(" ")
        .toLowerCase()
        .includes(q);
    });
  }, [jobs, query, country]);

  return (
    <div>
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="relative w-full lg:max-w-md">
          <Icon
            name="search"
            className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-soft/60"
          />
          <input
            className="input pl-10"
            placeholder="Search by title, city or keyword"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>
        <p className="text-xs text-ink-soft">
          {filtered.length} role{filtered.length === 1 ? "" : "s"}
          {country !== "all" ? ` in ${country}` : " across Europe"}
        </p>
      </div>

      <div className="mt-5 flex flex-wrap gap-2">
        <button
          onClick={() => setCountry("all")}
          className={`rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors ${
            country === "all"
              ? "border-ink bg-ink text-white"
              : "border-line bg-white text-ink-soft hover:border-ink/40"
          }`}
        >
          All countries
        </button>
        {countries.map((item) => (
          <button
            key={item.country}
            onClick={() => setCountry(item.country)}
            className={`rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors ${
              country === item.country
                ? "border-ink bg-ink text-white"
                : "border-line bg-white text-ink-soft hover:border-ink/40"
            }`}
          >
            {item.country}
            <span className="ml-1.5 text-[0.65rem] opacity-60">{item.count}</span>
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <div className="mt-10 rounded-3xl border border-dashed border-line bg-white p-10 text-center">
          <h3 className="text-base font-semibold text-ink">No roles in this country yet</h3>
          <p className="mt-2 text-sm text-ink-soft">
            Try another country, or clear the search — new listings are added on
            the refresh schedule.
          </p>
        </div>
      ) : (
        <div className="mt-8 grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {filtered.map((job) => (
            <JobCard key={job.id} job={job} variant="europe" />
          ))}
        </div>
      )}
    </div>
  );
}
