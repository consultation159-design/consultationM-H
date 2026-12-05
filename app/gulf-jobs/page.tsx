import type { Metadata } from "next";
import Link from "next/link";
import { prisma } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import { buildMatchProfile, recommendJobs } from "@/lib/matching";
import { toJobCard } from "@/lib/job-mappers";
import { GulfJobsExplorer } from "@/components/jobs/gulf-explorer";
import { Icon } from "@/components/icons";

export const metadata: Metadata = {
  title: "Jobs in the Gulf",
  description:
    "Live Gulf job vacancies for Egyptian professionals in Saudi Arabia, the UAE, Qatar, Kuwait, Oman and Bahrain — with employer contact details.",
};

export const revalidate = 0;

export default async function GulfJobsPage() {
  const user = await getCurrentUser();
  const refreshHours = Number(process.env.SCRAPE_INTERVAL_HOURS ?? 6);

  const jobs = await prisma.job.findMany({
    where: { region: "GULF" },
    orderBy: [{ postedAt: "desc" }, { createdAt: "desc" }],
    take: 300,
  });

  const recommended = user
    ? await recommendJobs(buildMatchProfile(user), { region: "GULF", limit: 12 })
    : [];

  const markets = new Set(jobs.map((job) => job.country)).size;

  return (
    <>
      <section className="relative overflow-hidden bg-ink-deep text-white">
        <div className="pointer-events-none absolute -right-24 -top-32 h-96 w-96 rounded-full bg-gold/10 blur-3xl" />
        <div className="container-page relative py-14 lg:py-20">
          <div className="grid gap-10 lg:grid-cols-[1.35fr_1fr] lg:items-end">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="eyebrow !text-gold">Open to everyone · free</span>
                <span className="chip chip-dark">No account needed</span>
              </div>
              <h1 className="display mt-4 text-4xl leading-tight sm:text-5xl">
                Your Job in Gulf Countries
              </h1>
              <p className="mt-4 max-w-2xl text-sm leading-relaxed text-sand/60 sm:text-base">
                Live vacancies across six markets, matched to your CV when you are
                logged in. Every card carries the employer&apos;s contact details
                exactly as published in the original ad.
              </p>
              {!user && (
                <div className="mt-6 flex flex-wrap gap-3">
                  <Link href="/signup" className="btn btn-gold">
                    Create a free profile
                    <Icon name="arrow-right" className="h-4 w-4" />
                  </Link>
                  <Link href="/login" className="btn btn-outline !border-white/25 !text-white hover:!border-white">
                    Log in for matches
                  </Link>
                </div>
              )}
            </div>

            <div className="grid grid-cols-3 gap-4 border-t border-white/10 pt-6 lg:border-l lg:border-t-0 lg:pl-8 lg:pt-0">
              {[
                { value: String(jobs.length), label: "Live listings" },
                { value: String(markets || 6), label: "Gulf markets" },
                { value: `${refreshHours}h`, label: "Refresh cycle" },
              ].map((stat) => (
                <div key={stat.label}>
                  <p className="display text-3xl text-gold">{stat.value}</p>
                  <p className="mt-1 text-[0.62rem] font-medium uppercase tracking-[0.14em] text-sand/50">
                    {stat.label}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <div className="border-b border-line bg-sand/60">
        <div className="container-page flex items-start gap-2.5 py-3 text-[0.72rem] leading-relaxed text-ink-soft">
          <Icon name="info" className="mt-0.5 h-4 w-4 shrink-0 text-gold-deep" />
          <p>
            Contact details are reproduced from the original advertisement. Listings
            marked “Sample” are demonstration data, refreshed from live sources on
            the scheduler.
          </p>
        </div>
      </div>

      <section className="container-page py-10 lg:py-14">
        <GulfJobsExplorer
          jobs={jobs.map(toJobCard)}
          recommended={recommended.map(toJobCard)}
          loggedIn={!!user}
        />
      </section>
    </>
  );
}
