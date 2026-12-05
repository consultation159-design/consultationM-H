"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Icon } from "@/components/icons";

type Result = {
  name: string;
  region: string;
  fetched: number;
  added: number;
  skipped: number;
  status: string;
  error?: string | null;
};

export function RunScrapeButton({ className = "btn btn-primary btn-sm" }: { className?: string }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [results, setResults] = useState<Result[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function run() {
    setBusy(true);
    setError(null);
    setResults(null);

    try {
      const response = await fetch("/api/admin/scrape", { method: "POST" });
      const data = await response.json();

      if (!response.ok || !data.ok) {
        setError(data.error ?? "Scrape failed.");
        return;
      }

      setResults(data.results ?? []);
      router.refresh();
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div>
      <button type="button" onClick={run} disabled={busy} className={className}>
        {busy ? (
          <>
            <Icon name="refresh" className="h-4 w-4 animate-spin" />
            Scraping…
          </>
        ) : (
          <>
            <Icon name="refresh" className="h-4 w-4" />
            Run scrape now
          </>
        )}
      </button>

      {error && <p className="mt-2 text-xs text-danger">{error}</p>}

      {results && results.length > 0 && (
        <div className="mt-3 space-y-1.5 rounded-xl border border-line bg-white p-3">
          {results.map((result) => (
            <p key={result.name} className="text-xs text-ink-soft">
              <span className="font-semibold text-ink">{result.name}</span> ·{" "}
              {result.fetched} fetched, {result.added} added, {result.skipped} skipped
              {result.status === "ERROR" && (
                <span className="text-danger"> · {result.error}</span>
              )}
            </p>
          ))}
        </div>
      )}

      {results && results.length === 0 && (
        <p className="mt-2 text-xs text-ink-soft">
          No sources returned jobs. Check the scraper configuration and logs.
        </p>
      )}
    </div>
  );
}
