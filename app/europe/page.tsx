import type { Metadata } from "next";
import Link from "next/link";
import { prisma } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import { accessBadge, getAccessState, type AccessState } from "@/lib/services";
import { AccessRequestButton } from "@/components/access-request-button";
import { Icon, type IconName } from "@/components/icons";
import type { Service } from "@prisma/client";

export const metadata: Metadata = {
  title: "Your Full Guide to Find Your Dream Job in Europe",
  description:
    "Four guided services for Egyptians targeting Europe: jobs by country, offer verification, updated hiring company lists and a self-guided job-search course.",
};

export const revalidate = 0;

function CardFooter({
  service,
  state,
  loggedIn,
  href,
}: {
  service: Service;
  state: AccessState;
  loggedIn: boolean;
  href: string;
}) {
  const status = accessBadge(service, state);

  if (status === "granted") {
    return (
      <div className="mt-auto flex items-center justify-between gap-3 pt-5">
        <span className="status-pill status-approved">
          <Icon name="check-circle" className="h-3.5 w-3.5" />
          Unlocked for you
        </span>
        <Link href={href} className="btn btn-primary btn-sm">
          Open
          <Icon name="arrow-right" className="h-4 w-4" />
        </Link>
      </div>
    );
  }

  if (status === "pending") {
    return (
      <div className="mt-auto pt-5">
        <span className="status-pill status-pending">
          <Icon name="clock" className="h-3.5 w-3.5" />
          Request pending
        </span>
        <p className="mt-2 text-xs text-ink-soft">
          A consultant is reviewing your profile. You will see it unlocked here.
        </p>
      </div>
    );
  }

  return (
    <div className="mt-auto space-y-2 pt-5">
      <span className="status-pill status-locked">
        <Icon name="lock" className="h-3.5 w-3.5" />
        Paid service
      </span>
      {loggedIn ? (
        <AccessRequestButton service={service} />
      ) : (
        <Link href="/login" className="btn btn-outline btn-sm w-full">
          <Icon name="log-out" className="h-4 w-4" />
          Log in to request access
        </Link>
      )}
    </div>
  );
}

function ServiceCard({
  service,
  icon,
  eyebrow,
  title,
  description,
  meta,
  href,
  state,
  loggedIn,
}: {
  service: Service;
  icon: IconName;
  eyebrow: string;
  title: string;
  description: string;
  meta: string;
  href: string;
  state: AccessState;
  loggedIn: boolean;
}) {
  return (
    <article className="card flex flex-col p-6">
      <div className="flex items-center justify-between">
        <span className="grid h-11 w-11 place-items-center rounded-xl bg-sand text-gold-deep">
          <Icon name={icon} className="h-5 w-5" />
        </span>
        <span className="eyebrow">{eyebrow}</span>
      </div>

      <h2 className="mt-5 text-xl font-semibold leading-snug text-ink">{title}</h2>
      <p className="mt-2 text-sm leading-relaxed text-ink-soft">{description}</p>
      <p className="mt-3 text-[0.7rem] font-medium uppercase tracking-[0.12em] text-gold-deep">
        {meta}
      </p>

      <CardFooter service={service} state={state} loggedIn={loggedIn} href={href} />
    </article>
  );
}

export default async function EuropePage() {
  const user = await getCurrentUser();
  const access = user ? await getAccessState(user.id) : { granted: new Set<Service>(), pending: new Set<Service>() };
  const [europeJobs, materials] = await Promise.all([
    prisma.job.count({ where: { region: "EUROPE" } }),
    prisma.courseMaterial.count(),
  ]);

  return (
    <>
      <section className="border-b border-line bg-sand/70">
        <div className="container-page py-14 lg:py-20">
          <span className="eyebrow">Europe · guided services</span>
          <h1 className="display mt-4 max-w-3xl text-4xl leading-tight text-ink sm:text-5xl">
            Your Full Guide To Find Your Dream Job In Europe
          </h1>
          <p className="mt-5 max-w-2xl text-sm leading-relaxed text-ink-soft sm:text-base">
            Four services, one profile. Browse European roles by country, verify an
            offer you already have, request the current hiring lists, or learn to
            run the search yourself with the course.
          </p>

          <div className="mt-8 grid gap-4 sm:grid-cols-3">
            {[
              { n: "01", title: "Choose a service", body: "Pick the one you need now — no bundle required." },
              { n: "02", title: "Consultant unlocks it", body: "The team reviews your profile and grants access per service." },
              { n: "03", title: "Start using it", body: "Jobs, replies, files and lessons appear in your account." },
            ].map((step) => (
              <div key={step.n} className="flex gap-3 rounded-2xl border border-line bg-white/70 p-4">
                <span className="display text-2xl text-gold/60">{step.n}</span>
                <div>
                  <p className="text-sm font-semibold text-ink">{step.title}</p>
                  <p className="mt-1 text-xs leading-relaxed text-ink-soft">{step.body}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="container-page py-12 lg:py-16">
        <div className="grid gap-5 md:grid-cols-3">
          <ServiceCard
            service="EUROPE_JOBS"
            icon="briefcase"
            eyebrow="Service 01"
            title="Jobs"
            description="A country-by-country list of European vacancies, refreshed automatically. Company names and contact details are withheld on this plan."
            meta={`${europeJobs} listings · 20 countries`}
            href="/europe/jobs"
            state={access}
            loggedIn={!!user}
          />

          <ServiceCard
            service="CONSULTATION"
            icon="shield-check"
            eyebrow="Service 02"
            title="Consultation"
            description="You already have a job offer and need to verify it or ask about the details. Send the contract and our consultants check the employer and the route."
            meta="Offer & employer verification"
            href="/europe/consultation"
            state={access}
            loggedIn={!!user}
          />

          <ServiceCard
            service="COMPANY_LISTS"
            icon="list"
            eyebrow="Service 03"
            title="Request the Full Updated Company Lists"
            description="Ask for the current list of companies hiring in your field. The team prepares the file and attaches it to your request."
            meta="Prepared per request"
            href="/europe/company-lists"
            state={access}
            loggedIn={!!user}
          />
        </div>

        {/* Course — full width below the three squares */}
        <article className="relative mt-5 overflow-hidden rounded-[1.75rem] bg-ink-deep p-7 text-white sm:p-10">
          <div className="pointer-events-none absolute -right-20 -top-24 h-72 w-72 rounded-full bg-gold/15 blur-3xl" />
          <div className="relative grid gap-8 lg:grid-cols-[1.4fr_1fr] lg:items-center">
            <div>
              <div className="flex flex-wrap items-center gap-3">
                <span className="eyebrow !text-gold">Service 04 · Course</span>
                <span className="chip chip-dark">Videos + documents</span>
              </div>
              <h2 className="display mt-4 text-3xl leading-tight sm:text-4xl">
                Your Course to Find a Job in Europe on Your Own
              </h2>
              <p className="mt-4 max-w-xl text-sm leading-relaxed text-sand/60">
                Short video lessons and documents that show you the whole route:
                shortage occupations, documents, recognition of qualifications,
                reading a job ad, and the visa steps that matter. Learn at your
                own pace.
              </p>

              <div className="mt-6 flex flex-wrap items-center gap-3">
                {accessBadge("COURSE", access) === "granted" ? (
                  <Link href="/europe/course" className="btn btn-gold">
                    <Icon name="play" className="h-4 w-4" />
                    Start the course
                  </Link>
                ) : accessBadge("COURSE", access) === "pending" ? (
                  <span className="status-pill status-pending">
                    <Icon name="clock" className="h-3.5 w-3.5" />
                    Request pending
                  </span>
                ) : user ? (
                  <AccessRequestButton
                    service="COURSE"
                    label="Request course access"
                    className="btn btn-gold"
                  />
                ) : (
                  <Link href="/login" className="btn btn-outline !border-white/25 !text-white hover:!border-white">
                    Log in to request access
                  </Link>
                )}
                <span className="text-xs text-sand/50">{materials} lessons uploaded</span>
              </div>
            </div>

            <div className="hidden justify-center lg:flex">
              <div className="relative">
                <div className="grid h-40 w-64 place-items-center rounded-2xl border border-white/10 bg-white/[0.04]">
                  <span className="grid h-16 w-16 place-items-center rounded-full bg-gold text-ink">
                    <Icon name="play" className="h-6 w-6" />
                  </span>
                </div>
                <div className="absolute -bottom-3 -left-3 rounded-xl border border-white/10 bg-white/[0.06] px-3 py-2 text-[0.65rem] text-sand/70">
                  Watch on any device
                </div>
              </div>
            </div>
          </div>
        </article>
      </section>
    </>
  );
}
