import type { Metadata } from "next";
import Link from "next/link";
import { prisma } from "@/lib/db";
import type { Prisma } from "@prisma/client";
import { requireAdmin } from "@/lib/auth";
import { JobForm } from "@/components/admin/job-form";
import { JobDelete } from "@/components/admin/job-delete";
import { RunScrapeButton } from "@/components/admin/run-scrape";
import { Icon } from "@/components/icons";
import { timeAgo } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Job listings",
};

export const revalidate = 0;

export default async function AdminJobsPage({
  searchParams,
}: {
  searchParams: Promise<{ region?: string; q?: string }>;
}) {
  await requireAdmin();
  const { region, q } = await searchParams;

  const where: Prisma.JobWhereInput = {
    ...(region === "GULF" || region === "EUROPE"
      ? { region: region as "GULF" | "EUROPE" }
      : {}),
    ...(q
      ? {
          OR: [
            { title: { contains: q } },
            { company: { contains: q } },
            { country: { contains: q } },
          ],
        }
      : {}),
  };

  const [jobs, gulfCount, europeCount] = await Promise.all([
    prisma.job.findMany({
      where,
      orderBy: [{ postedAt: "desc" }, { createdAt: "desc" }],
      take: 200,
    }),
    prisma.job.count({ where: { region: "GULF" } }),
    prisma.job.count({ where: { region: "EUROPE" } }),
  ]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <span className="eyebrow">Admin panel</span>
          <h1 className="display mt-2 text-3xl text-ink">Job listings</h1>
          <p className="mt-1 text-xs text-ink-soft">
            {gulfCount} Gulf · {europeCount} Europe · showing {jobs.length}
          </p>
        </div>
        <RunScrapeButton />
      </div>

      <div className="space-y-6">
        <div className="card overflow-hidden">
          <form
            method="get"
            className="flex flex-col gap-3 border-b border-line p-4 sm:flex-row"
          >
            <input
              name="q"
              defaultValue={q ?? ""}
              className="input sm:flex-1"
              placeholder="Search title, company or country"
            />
            <select name="region" defaultValue={region ?? ""} className="input sm:w-44">
              <option value="">All regions</option>
              <option value="GULF">Gulf</option>
              <option value="EUROPE">Europe</option>
            </select>
            <button type="submit" className="btn btn-primary btn-sm">
              <Icon name="search" className="h-4 w-4" />
              Filter
            </button>
            {(q || region) && (
              <Link href="/admin/jobs" className="btn btn-outline btn-sm">
                Clear
              </Link>
            )}
          </form>

          <div className="overflow-x-auto">
            <table className="table-modern min-w-[760px]">
              <thead>
                <tr>
                  <th>Listing</th>
                  <th>Country</th>
                  <th>Category</th>
                  <th>Region</th>
                  <th>Source</th>
                  <th />
                </tr>
              </thead>
              <tbody>
                {jobs.map((job) => (
                  <tr key={job.id}>
                    <td>
                      <p className="max-w-[260px] truncate font-medium text-ink">
                        {job.title}
                      </p>
                      <p className="text-[0.7rem] text-ink-soft">
                        {job.company ?? "Company withheld"} · {timeAgo(job.postedAt)}
                      </p>
                    </td>
                    <td className="text-ink-soft">{job.country}</td>
                    <td className="text-ink-soft">{job.category}</td>
                    <td>
                      <span className="chip">{job.region}</span>
                      {job.isSample && <span className="chip ml-1">Sample</span>}
                    </td>
                    <td className="text-ink-soft">{job.sourceName}</td>
                    <td>
                      <JobDelete id={job.id} title={job.title} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {jobs.length === 0 && (
            <p className="px-6 py-10 text-center text-xs text-ink-soft">
              No listings match. Run the scraper or add one manually.
            </p>
          )}
        </div>

      </div>

      <JobForm />
    </div>
  );
}
