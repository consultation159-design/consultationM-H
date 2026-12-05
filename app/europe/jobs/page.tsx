import type { Metadata } from "next";
import Link from "next/link";
import { prisma } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import { toJobCard } from "@/lib/job-mappers";
import { EuropeJobsExplorer, type CountryGroup } from "@/components/jobs/europe-explorer";
import { LockedPanel } from "@/components/locked-panel";
import { Icon } from "@/components/icons";

export const metadata: Metadata = {
  title: "Jobs in Europe",
  description:
    "European job vacancies by country for Egyptian professionals — updated automatically. Company details are withheld on this plan.",
};

export const revalidate = 0;

export default async function EuropeJobsPage() {
  const user = await requireUser();

  const access =
    user.role === "ADMIN"
      ? true
      : await prisma.serviceAccess.findUnique({
          where: { userId_service: { userId: user.id, service: "EUROPE_JOBS" } },
        });

  if (!access) {
    return (
      <LockedPanel
        service="EUROPE_JOBS"
        title="Unlock the Europe job board"
        description="The Europe board lists roles by country and is refreshed automatically. Company names and contact details are withheld on this plan. Request access and a consultant will unlock it for your account."
      />
    );
  }

  const jobs = await prisma.job.findMany({
    where: { region: "EUROPE" },
    orderBy: [{ postedAt: "desc" }, { createdAt: "desc" }],
    take: 300,
  });

  const countryGroups: CountryGroup[] = Object.entries(
    jobs.reduce<Record<string, number>>((acc, job) => {
      acc[job.country] = (acc[job.country] ?? 0) + 1;
      return acc;
    }, {})
  )
    .map(([country, count]) => ({ country, count }))
    .sort((a, b) => b.count - a.count);

  return (
    <>
      <section className="border-b border-line bg-sand/70">
        <div className="container-page py-12 lg:py-16">
          <div className="flex items-center gap-2 text-[0.7rem] font-medium uppercase tracking-[0.14em] text-ink-soft">
            <Link href="/europe" className="hover:text-ink">
              Europe guide
            </Link>
            <Icon name="arrow-right" className="h-3 w-3" />
            <span className="text-gold-deep">Jobs</span>
          </div>
          <h1 className="display mt-4 text-4xl text-ink">Jobs across Europe</h1>
          <p className="mt-4 max-w-2xl text-sm leading-relaxed text-ink-soft">
            Vacancies grouped by country and refreshed on the scraper schedule.
            Company names and direct contacts are withheld on this plan — use the
            consultation service when you need an offer verified.
          </p>

          <div className="mt-6 flex flex-wrap items-center gap-2 text-xs text-ink-soft">
            <span className="status-pill status-approved">
              <Icon name="check-circle" className="h-3.5 w-3.5" />
              Unlocked for your account
            </span>
            <span>{jobs.length} listings · {countryGroups.length} countries</span>
          </div>
        </div>
      </section>

      <section className="container-page py-10 lg:py-14">
        <EuropeJobsExplorer jobs={jobs.map(toJobCard)} countries={countryGroups} />
      </section>
    </>
  );
}
