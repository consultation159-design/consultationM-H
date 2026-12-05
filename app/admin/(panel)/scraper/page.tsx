import type { Metadata } from "next";
import { prisma } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";
import { RunScrapeButton } from "@/components/admin/run-scrape";
import { Icon } from "@/components/icons";
import { formatDate, timeAgo } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Scraper",
};

export const revalidate = 0;

export default async function AdminScraperPage() {
  await requireAdmin();

  const logs = await prisma.scrapeLog.findMany({
    orderBy: { ranAt: "desc" },
    take: 40,
  });

  const lastRun = logs[0]?.ranAt;
  const totals = logs.reduce(
    (acc, log) => {
      acc.fetched += log.fetched;
      acc.added += log.added;
      acc.skipped += log.skipped;
      return acc;
    },
    { fetched: 0, added: 0, skipped: 0 }
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <span className="eyebrow">Admin panel</span>
          <h1 className="display mt-2 text-3xl text-ink">Job scraper</h1>
          <p className="mt-1 text-xs text-ink-soft">
            Last run {lastRun ? `${timeAgo(lastRun)} (${formatDate(lastRun)})` : "never"} ·
            the scheduler refreshes every {process.env.SCRAPE_INTERVAL_HOURS ?? 6} hours.
          </p>
        </div>
        <RunScrapeButton />
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        {[
          { label: "Fetched", value: totals.fetched, icon: "download" as const },
          { label: "Added to database", value: totals.added, icon: "database" as const },
          { label: "Duplicates skipped", value: totals.skipped, icon: "filter" as const },
        ].map((stat) => (
          <div key={stat.label} className="card p-5">
            <Icon name={stat.icon} className="h-4 w-4 text-gold-deep" />
            <p className="display mt-3 text-3xl text-ink">{stat.value}</p>
            <p className="mt-1 text-[0.65rem] font-medium uppercase tracking-[0.14em] text-ink-soft">
              {stat.label}
            </p>
          </div>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-[1.7fr_1fr]">
        <div className="card overflow-hidden">
          <div className="border-b border-line px-5 py-4">
            <h2 className="text-sm font-semibold text-ink">Recent runs</h2>
          </div>
          <div className="overflow-x-auto">
            <table className="table-modern min-w-[560px]">
              <thead>
                <tr>
                  <th>Source</th>
                  <th>Fetched</th>
                  <th>Added</th>
                  <th>Status</th>
                  <th>When</th>
                </tr>
              </thead>
              <tbody>
                {logs.map((log) => (
                  <tr key={log.id}>
                    <td>
                      <p className="font-medium text-ink">{log.source}</p>
                      <p className="text-[0.65rem] text-ink-soft">{log.region}</p>
                    </td>
                    <td>{log.fetched}</td>
                    <td>{log.added}</td>
                    <td>
                      <span
                        className={`status-pill ${
                          log.status === "OK" ? "status-approved" : "status-rejected"
                        }`}
                      >
                        {log.status}
                      </span>
                      {log.error && (
                        <p className="mt-1 max-w-[220px] text-[0.65rem] text-danger">
                          {log.error}
                        </p>
                      )}
                    </td>
                    <td className="whitespace-nowrap text-ink-soft">{timeAgo(log.ranAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {logs.length === 0 && (
            <p className="px-6 py-10 text-center text-xs text-ink-soft">
              No scraper runs recorded yet.
            </p>
          )}
        </div>

        <div className="card p-5">
          <h2 className="text-sm font-semibold text-ink">Configured sources</h2>
          <ul className="mt-3 space-y-3 text-xs leading-relaxed text-ink-soft">
            <li className="rounded-xl border border-line p-3">
              <p className="font-semibold text-ink">Remotive · Europe</p>
              <p className="mt-0.5">Free public JSON API. Roles tagged for Europe are mapped to a country group.</p>
            </li>
            <li className="rounded-xl border border-line p-3">
              <p className="font-semibold text-ink">RemoteOK · Europe</p>
              <p className="mt-0.5">Free public JSON API. European roles are filtered by location.</p>
            </li>
            <li className="rounded-xl border border-line p-3">
              <p className="font-semibold text-ink">Adzuna · Gulf + Europe</p>
              <p className="mt-0.5">
                Enabled when <code className="rounded bg-sand px-1">ADZUNA_APP_ID</code> and{" "}
                <code className="rounded bg-sand px-1">ADZUNA_APP_KEY</code> are set. This is
                the recommended route for live Gulf listings with employer details.
              </p>
            </li>
            <li className="rounded-xl border border-line p-3">
              <p className="font-semibold text-ink">Custom HTML sources</p>
              <p className="mt-0.5">
                Add selectors via <code className="rounded bg-sand px-1">HTML_JOB_SOURCES</code>{" "}
                for any site you are allowed to scrape. Cloudflare-protected boards need a
                scraping proxy.
              </p>
            </li>
          </ul>

          <div className="mt-4 flex items-start gap-2 rounded-xl bg-sand/70 p-3 text-[0.7rem] leading-relaxed text-ink-soft">
            <Icon name="info" className="mt-0.5 h-4 w-4 shrink-0 text-gold-deep" />
            <p>
              Major Gulf job boards block direct server requests with Cloudflare. The
              adapter layer is ready — supply Adzuna keys or a scraping-proxy URL to
              switch from sample data to live Gulf ads.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
