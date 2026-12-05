import type { Metadata } from "next";
import Link from "next/link";
import { prisma } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";
import { Icon } from "@/components/icons";
import { formatDate, timeAgo } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Consultant overview",
};

export const revalidate = 0;

export default async function AdminOverviewPage() {
  await requireAdmin();

  const [
    userCount,
    gulfJobs,
    europeJobs,
    pendingAccess,
    pendingConsultations,
    pendingLists,
    recentUsers,
    logs,
  ] = await Promise.all([
    prisma.user.count({ where: { role: "USER" } }),
    prisma.job.count({ where: { region: "GULF" } }),
    prisma.job.count({ where: { region: "EUROPE" } }),
    prisma.accessRequest.count({ where: { status: "PENDING" } }),
    prisma.consultationRequest.count({ where: { status: "PENDING" } }),
    prisma.companyListRequest.count({ where: { status: "PENDING" } }),
    prisma.user.findMany({
      where: { role: "USER" },
      orderBy: { createdAt: "desc" },
      take: 6,
    }),
    prisma.scrapeLog.findMany({ orderBy: { ranAt: "desc" }, take: 6 }),
  ]);

  const stats = [
    { label: "Registered candidates", value: userCount, href: "/admin/users", icon: "users" as const },
    { label: "Gulf listings", value: gulfJobs, href: "/admin/jobs?region=GULF", icon: "briefcase" as const },
    { label: "Europe listings", value: europeJobs, href: "/admin/jobs?region=EUROPE", icon: "globe" as const },
    { label: "Access requests", value: pendingAccess, href: "/admin/requests", icon: "unlock" as const, alert: pendingAccess > 0 },
    { label: "Consultations", value: pendingConsultations, href: "/admin/requests", icon: "shield-check" as const, alert: pendingConsultations > 0 },
    { label: "Company lists", value: pendingLists, href: "/admin/requests", icon: "list" as const, alert: pendingLists > 0 },
  ];

  return (
    <div className="space-y-6">
      <div>
        <span className="eyebrow">Admin panel</span>
        <h1 className="display mt-2 text-3xl text-ink">Consultant overview</h1>
        <p className="mt-1 text-xs text-ink-soft">
          {formatDate(new Date())} · everything that needs attention today.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {stats.map((stat) => (
          <Link
            key={stat.label}
            href={stat.href}
            className="card relative p-5 transition-colors hover:border-gold/60"
          >
            <div className="flex items-center justify-between">
              <span className="grid h-9 w-9 place-items-center rounded-lg bg-sand text-gold-deep">
                <Icon name={stat.icon} className="h-4 w-4" />
              </span>
              {stat.alert && <span className="h-2 w-2 rounded-full bg-gold" />}
            </div>
            <p className="display mt-4 text-3xl text-ink">{stat.value}</p>
            <p className="mt-1 text-[0.65rem] font-medium uppercase tracking-[0.14em] text-ink-soft">
              {stat.label}
            </p>
          </Link>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-[1.35fr_1fr]">
        <div className="card overflow-hidden">
          <div className="flex items-center justify-between border-b border-line px-5 py-4">
            <h2 className="text-sm font-semibold text-ink">Latest registrations</h2>
            <Link href="/admin/users" className="text-xs font-medium text-gold-deep hover:underline">
              All users
            </Link>
          </div>
          <div className="overflow-x-auto">
            <table className="table-modern">
              <thead>
                <tr>
                  <th>Candidate</th>
                  <th>Age</th>
                  <th>Joined</th>
                </tr>
              </thead>
              <tbody>
                {recentUsers.map((user) => (
                  <tr key={user.id}>
                    <td>
                      <p className="font-medium text-ink">{user.name}</p>
                      <p className="text-[0.7rem] text-ink-soft">{user.email}</p>
                    </td>
                    <td>{user.age ?? "—"}</td>
                    <td className="whitespace-nowrap text-ink-soft">
                      {timeAgo(user.createdAt)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="card overflow-hidden">
          <div className="flex items-center justify-between border-b border-line px-5 py-4">
            <h2 className="text-sm font-semibold text-ink">Scraper activity</h2>
            <Link href="/admin/scraper" className="text-xs font-medium text-gold-deep hover:underline">
              Logs
            </Link>
          </div>
          <div className="divide-y divide-line">
            {logs.length === 0 ? (
              <p className="px-5 py-8 text-center text-xs text-ink-soft">
                No runs yet. Trigger the scraper or wait for the schedule.
              </p>
            ) : (
              logs.map((log) => (
                <div key={log.id} className="flex items-center justify-between gap-3 px-5 py-3">
                  <div className="min-w-0">
                    <p className="truncate text-xs font-medium text-ink">{log.source}</p>
                    <p className="text-[0.65rem] text-ink-soft">
                      +{log.added} added · {log.skipped} duplicates · {timeAgo(log.ranAt)}
                    </p>
                  </div>
                  <span
                    className={`status-pill ${
                      log.status === "OK" ? "status-approved" : "status-rejected"
                    }`}
                  >
                    {log.status}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        {[
          { href: "/admin/users", title: "Unlock a service", body: "Open a user and toggle Europe services.", icon: "unlock" as const },
          { href: "/admin/materials", title: "Upload course material", body: "Add a video, document or written lesson.", icon: "upload" as const },
          { href: "/admin/scraper", title: "Refresh listings", body: "Run the scraper now and inspect the log.", icon: "refresh" as const },
        ].map((action) => (
          <Link key={action.href} href={action.href} className="card p-5 transition-colors hover:border-gold/60">
            <Icon name={action.icon} className="h-5 w-5 text-gold-deep" />
            <p className="mt-3 text-sm font-semibold text-ink">{action.title}</p>
            <p className="mt-1 text-xs leading-relaxed text-ink-soft">{action.body}</p>
          </Link>
        ))}
      </div>
    </div>
  );
}
