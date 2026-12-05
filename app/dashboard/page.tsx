import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import { getAccessState, accessBadge, type AccessState } from "@/lib/services";
import { buildMatchProfile, recommendJobs } from "@/lib/matching";
import { toJobCard } from "@/lib/job-mappers";
import { PreferencesForm } from "@/components/dashboard/preferences-form";
import { JobCard } from "@/components/jobs/job-card";
import { Icon, type IconName } from "@/components/icons";
import { firstName, formatDate, maskPassport, parseJsonArray } from "@/lib/utils";
import { SERVICE_LABELS, SERVICES, type ServiceKey } from "@/lib/constants";
import type { Service } from "@prisma/client";

export const metadata: Metadata = {
  title: "Your dashboard",
  description: "Your matches, Europe services and consultant replies.",
};

export const revalidate = 0;

const SERVICE_ICONS: Record<ServiceKey, IconName> = {
  EUROPE_JOBS: "briefcase",
  CONSULTATION: "shield-check",
  COMPANY_LISTS: "list",
  COURSE: "play-circle",
};

function AccessCard({ access }: { access: AccessState }) {
  return (
    <div className="card p-6">
      <div className="flex items-center justify-between">
        <h2 className="text-base font-semibold text-ink">Europe services</h2>
        <Link href="/europe" className="text-xs font-medium text-gold-deep hover:underline">
          Guide
        </Link>
      </div>
      <p className="mt-1 text-xs leading-relaxed text-ink-soft">
        Access is granted per service by a consultant.
      </p>

      <ul className="mt-4 divide-y divide-line">
        {SERVICES.map((service) => {
          const status = accessBadge(service.key, access);
          return (
            <li key={service.key} className="flex items-center gap-3 py-3">
              <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-sand text-gold-deep">
                <Icon name={SERVICE_ICONS[service.key]} className="h-4 w-4" />
              </span>
              <div className="min-w-0 flex-1">
                <p className="text-xs font-medium text-ink">{service.label}</p>
                <p className="text-[0.65rem] text-ink-soft">
                  {status === "granted"
                    ? "Unlocked"
                    : status === "pending"
                      ? "Request pending"
                      : "Not requested"}
                </p>
              </div>
              <span
                className={`status-pill ${
                  status === "granted"
                    ? "status-approved"
                    : status === "pending"
                      ? "status-pending"
                      : "status-locked"
                }`}
              >
                {status === "granted" ? (
                  <Icon name="check" className="h-3 w-3" />
                ) : (
                  <Icon name="lock" className="h-3 w-3" />
                )}
                {status === "granted" ? "Open" : status === "pending" ? "Pending" : "Locked"}
              </span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

function StatusPill({ status }: { status: string }) {
  const cls =
    status === "APPROVED" || status === "ANSWERED"
      ? "status-approved"
      : status === "REJECTED" || status === "CLOSED"
        ? "status-rejected"
        : "status-pending";
  const label =
    status === "APPROVED"
      ? "Approved"
      : status === "ANSWERED"
        ? "Answered"
        : status === "REJECTED"
          ? "Rejected"
          : status === "CLOSED"
            ? "Closed"
            : "In review";

  return <span className={`status-pill ${cls}`}>{label}</span>;
}

export default async function DashboardPage() {
  const user = await requireUser();
  if (user.role === "ADMIN") redirect("/admin");

  const access = await getAccessState(user.id);
  const profile = buildMatchProfile(user);

  const [gulfMatches, europeMatches, accessRequests, consultations, listRequests] =
    await Promise.all([
      recommendJobs(profile, { region: "GULF", limit: 6 }),
      recommendJobs(profile, { region: "EUROPE", limit: 6 }),
      prisma.accessRequest.findMany({
        where: { userId: user.id },
        orderBy: { createdAt: "desc" },
        take: 5,
      }),
      prisma.consultationRequest.findMany({
        where: { userId: user.id },
        orderBy: { createdAt: "desc" },
        take: 5,
      }),
      prisma.companyListRequest.findMany({
        where: { userId: user.id },
        orderBy: { createdAt: "desc" },
        take: 5,
      }),
    ]);

  const skills = parseJsonArray<string>(user.skills);
  const certificates = parseJsonArray<string>(user.certificates);

  const checks = [
    { label: "CV uploaded", done: !!user.cvPath },
    { label: "Passport details", done: !!user.passportNumber },
    { label: "Job categories", done: profile.categories.length > 0 },
    { label: "Target countries", done: profile.countries.length > 0 },
    { label: "Phone number", done: !!user.phone },
  ];
  const score = Math.round((checks.filter((c) => c.done).length / checks.length) * 100);
  const hasRequests =
    accessRequests.length + consultations.length + listRequests.length > 0;

  const europeUnlocked = access.granted.has("EUROPE_JOBS");

  return (
    <section className="container-page py-10 lg:py-14">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <span className="eyebrow">Your account</span>
          <h1 className="display mt-3 text-4xl text-ink">
            Welcome back, {firstName(user.name)}.
          </h1>
          <p className="mt-2 text-sm text-ink-soft">
            Matches are ranked against your CV skills, categories and target
            countries.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link href="/gulf-jobs" className="btn btn-outline btn-sm">
            <Icon name="briefcase" className="h-4 w-4" />
            Gulf jobs
          </Link>
          <Link href="/europe" className="btn btn-primary btn-sm">
            <Icon name="compass" className="h-4 w-4" />
            Europe guide
          </Link>
        </div>
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          {/* Profile completeness */}
          <div className="card p-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-base font-semibold text-ink">Profile strength</h2>
                <p className="mt-0.5 text-xs text-ink-soft">
                  A complete profile gets better matches.
                </p>
              </div>
              <span className="display text-3xl text-gold-deep">{score}%</span>
            </div>
            <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-sand">
              <div
                className="h-full rounded-full bg-gold transition-all"
                style={{ width: `${score}%` }}
              />
            </div>
            <div className="mt-4 grid gap-2 sm:grid-cols-2">
              {checks.map((check) => (
                <div key={check.label} className="flex items-center gap-2 text-xs">
                  <Icon
                    name={check.done ? "check-circle" : "alert-circle"}
                    className={`h-4 w-4 ${check.done ? "text-emerald" : "text-gold-deep"}`}
                  />
                  <span className={check.done ? "text-ink-soft" : "text-ink"}>
                    {check.label}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Matches */}
          <div>
            <div className="flex items-end justify-between gap-3">
              <h2 className="text-lg font-semibold text-ink">Your matches</h2>
              <Link href="/gulf-jobs" className="text-xs font-medium text-gold-deep hover:underline">
                See all
              </Link>
            </div>

            {gulfMatches.length === 0 ? (
              <div className="mt-4 rounded-3xl border border-dashed border-line bg-white p-8 text-center">
                <Icon name="file-text" className="mx-auto h-6 w-6 text-gold-deep" />
                <h3 className="mt-3 text-sm font-semibold text-ink">
                  No Gulf matches yet
                </h3>
                <p className="mx-auto mt-2 max-w-sm text-xs leading-relaxed text-ink-soft">
                  Upload a CV and choose at least one category and country. The
                  matcher will rank roles against your skills.
                </p>
                <a href="#profile" className="btn btn-outline btn-sm mt-4">
                  Update my profile
                </a>
              </div>
            ) : (
              <div className="mt-4 grid gap-5 md:grid-cols-2">
                {gulfMatches.map((job) => (
                  <JobCard key={job.id} job={toJobCard(job)} variant="gulf" />
                ))}
              </div>
            )}

            <div className="mt-8">
              <div className="flex items-end justify-between gap-3">
                <h3 className="text-base font-semibold text-ink">Europe matches</h3>
                {europeUnlocked && (
                  <Link
                    href="/europe/jobs"
                    className="text-xs font-medium text-gold-deep hover:underline"
                  >
                    Europe board
                  </Link>
                )}
              </div>

              {!europeUnlocked ? (
                <div className="mt-4 flex flex-col gap-3 rounded-3xl border border-line bg-sand/60 p-6 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex items-start gap-3">
                    <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-white text-gold-deep">
                      <Icon name="lock" className="h-5 w-5" />
                    </span>
                    <div>
                      <p className="text-sm font-semibold text-ink">
                        Europe matches are part of the Europe guide
                      </p>
                      <p className="mt-0.5 text-xs text-ink-soft">
                        Request access and a consultant unlocks the board for your
                        account.
                      </p>
                    </div>
                  </div>
                  <Link href="/europe" className="btn btn-primary btn-sm shrink-0">
                    Request access
                  </Link>
                </div>
              ) : europeMatches.length === 0 ? (
                <p className="mt-3 text-xs text-ink-soft">
                  No Europe matches yet — the board still shows every country&apos;s
                  roles.
                </p>
              ) : (
                <div className="mt-4 grid gap-5 md:grid-cols-2 xl:grid-cols-3">
                  {europeMatches.map((job) => (
                    <JobCard key={job.id} job={toJobCard(job)} variant="europe" />
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="space-y-6">
          <AccessCard access={access} />

          <div className="card p-6">
            <h2 className="text-base font-semibold text-ink">Quick actions</h2>
            <div className="mt-4 space-y-2">
              {[
                { href: "/europe/consultation", label: "Verify a job offer", icon: "shield-check" as const, locked: !access.granted.has("CONSULTATION") },
                { href: "/europe/company-lists", label: "Request hiring lists", icon: "list" as const, locked: !access.granted.has("COMPANY_LISTS") },
                { href: "/europe/course", label: "Open the course", icon: "play-circle" as const, locked: !access.granted.has("COURSE") },
              ].map((action) => (
                <Link
                  key={action.href}
                  href={action.href}
                  className="flex items-center gap-2.5 rounded-xl border border-line px-3.5 py-2.5 text-xs font-medium text-ink transition-colors hover:bg-sand"
                >
                  <Icon name={action.icon} className="h-4 w-4 text-gold-deep" />
                  <span className="flex-1">{action.label}</span>
                  {action.locked && <Icon name="lock" className="h-3.5 w-3.5 text-ink-soft/60" />}
                </Link>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Requests */}
      <div className="mt-10">
        <h2 className="text-lg font-semibold text-ink">Your requests</h2>
        {!hasRequests ? (
          <div className="mt-4 rounded-3xl border border-dashed border-line bg-white p-8 text-center">
            <p className="text-sm text-ink-soft">
              No requests yet. Open the{" "}
              <Link href="/europe" className="link-underline">
                Europe guide
              </Link>{" "}
              to request a service, verify an offer or ask for a hiring list.
            </p>
          </div>
        ) : (
          <div className="mt-4 grid gap-5 md:grid-cols-3">
            <div className="card p-5">
              <h3 className="text-xs font-semibold uppercase tracking-[0.14em] text-ink-soft">
                Access requests
              </h3>
              <div className="mt-3 space-y-2.5">
                {accessRequests.length === 0 ? (
                  <p className="text-xs text-ink-soft/70">None</p>
                ) : (
                  accessRequests.map((request) => (
                    <div key={request.id} className="flex items-center justify-between gap-2">
                      <div>
                        <p className="text-xs font-medium text-ink">
                          {SERVICE_LABELS[request.service as ServiceKey] ?? request.service}
                        </p>
                        <p className="text-[0.65rem] text-ink-soft">
                          {formatDate(request.createdAt)}
                        </p>
                      </div>
                      <StatusPill status={request.status} />
                    </div>
                  ))
                )}
              </div>
            </div>

            <div className="card p-5">
              <h3 className="text-xs font-semibold uppercase tracking-[0.14em] text-ink-soft">
                Consultations
              </h3>
              <div className="mt-3 space-y-2.5">
                {consultations.length === 0 ? (
                  <p className="text-xs text-ink-soft/70">None</p>
                ) : (
                  consultations.map((request) => (
                    <div key={request.id} className="flex items-center justify-between gap-2">
                      <div className="min-w-0">
                        <p className="truncate text-xs font-medium text-ink">
                          {request.companyName}
                        </p>
                        <p className="text-[0.65rem] text-ink-soft">
                          {request.country} · {formatDate(request.createdAt)}
                        </p>
                      </div>
                      <StatusPill status={request.status} />
                    </div>
                  ))
                )}
              </div>
            </div>

            <div className="card p-5">
              <h3 className="text-xs font-semibold uppercase tracking-[0.14em] text-ink-soft">
                Company lists
              </h3>
              <div className="mt-3 space-y-2.5">
                {listRequests.length === 0 ? (
                  <p className="text-xs text-ink-soft/70">None</p>
                ) : (
                  listRequests.map((request) => (
                    <div key={request.id} className="flex items-center justify-between gap-2">
                      <div>
                        <p className="text-xs font-medium text-ink">Hiring list</p>
                        <p className="text-[0.65rem] text-ink-soft">
                          {formatDate(request.createdAt)}
                        </p>
                      </div>
                      <StatusPill status={request.status} />
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Profile + preferences */}
      <div id="profile" className="mt-10 scroll-mt-28">
        <h2 className="text-lg font-semibold text-ink">Profile and preferences</h2>
        <div className="mt-4 grid gap-6 lg:grid-cols-[1fr_1.1fr]">
          <div className="card p-6">
            <div className="flex items-center gap-3">
              <span className="grid h-12 w-12 place-items-center rounded-full bg-ink text-sm font-semibold text-gold">
                {firstName(user.name).slice(0, 1)}
                {user.name.split(/\s+/).slice(-1)[0]?.slice(0, 1)}
              </span>
              <div>
                <p className="text-sm font-semibold text-ink">{user.name}</p>
                <p className="text-xs text-ink-soft">{user.email}</p>
              </div>
            </div>

            <dl className="mt-5 grid grid-cols-2 gap-x-4 gap-y-3 text-xs">
              {[
                ["Age", user.age ? String(user.age) : "—"],
                ["Passport", maskPassport(user.passportNumber)],
                ["Nationality", user.nationality || "—"],
                ["City", user.city || "—"],
                ["Phone", user.phone || "—"],
                ["Experience", `${user.experienceYears ?? 0} years`],
              ].map(([label, value]) => (
                <div key={label}>
                  <dt className="text-[0.62rem] font-semibold uppercase tracking-[0.14em] text-ink-soft/70">
                    {label}
                  </dt>
                  <dd className="mt-0.5 text-ink">{value}</dd>
                </div>
              ))}
            </dl>

            <div className="mt-5 border-t border-line pt-4">
              <p className="text-[0.62rem] font-semibold uppercase tracking-[0.14em] text-ink-soft/70">
                CV and certificates
              </p>
              <div className="mt-2 space-y-1.5">
                {user.cvPath ? (
                  <a
                    href={user.cvPath}
                    target="_blank"
                    className="flex items-center gap-2 text-xs font-medium text-ink hover:text-gold-deep"
                  >
                    <Icon name="file-text" className="h-4 w-4 text-gold-deep" />
                    View uploaded CV
                  </a>
                ) : (
                  <p className="text-xs text-ink-soft">No CV uploaded.</p>
                )}
                {certificates.map((certificate, index) => (
                  <a
                    key={certificate}
                    href={certificate}
                    target="_blank"
                    className="flex items-center gap-2 text-xs text-ink-soft hover:text-ink"
                  >
                    <Icon name="file-text" className="h-3.5 w-3.5" />
                    Certificate {index + 1}
                  </a>
                ))}
              </div>
            </div>

            {skills.length > 0 && (
              <div className="mt-5 border-t border-line pt-4">
                <p className="text-[0.62rem] font-semibold uppercase tracking-[0.14em] text-ink-soft/70">
                  Skills detected from your CV
                </p>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {skills.map((skill) => (
                    <span key={skill} className="chip">
                      {skill}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>

          <PreferencesForm
            initial={{
              currentTitle: user.currentTitle ?? "",
              phone: user.phone ?? "",
              city: user.city ?? "",
              experienceYears: user.experienceYears ?? 0,
              categories: profile.categories,
              countries: profile.countries,
            }}
          />
        </div>
      </div>
    </section>
  );
}
