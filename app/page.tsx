import Link from "next/link";
import { Icon } from "@/components/icons";
import { prisma } from "@/lib/db";
import { salaryLabel, timeAgo, truncate } from "@/lib/utils";
import { GULF_COUNTRIES, SERVICES } from "@/lib/constants";

export const revalidate = 0;

export default async function HomePage() {
  const [gulfCount, europeCount, latestGulf] = await Promise.all([
    prisma.job.count({ where: { region: "GULF" } }),
    prisma.job.count({ where: { region: "EUROPE" } }),
    prisma.job.findMany({
      where: { region: "GULF" },
      orderBy: { postedAt: "desc" },
      take: 4,
    }),
  ]);

  return (
    <>
      {/* Hero */}
      <section className="relative overflow-hidden">
        <div className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(900px_420px_at_85%_-10%,rgba(201,162,39,0.16),transparent_62%)]" />
        <div className="pointer-events-none absolute -left-40 top-40 -z-10 h-80 w-80 rounded-full bg-[radial-gradient(circle,rgba(10,30,60,0.05),transparent_70%)]" />

        <div className="container-page grid gap-12 py-14 lg:grid-cols-12 lg:items-center lg:py-20">
          <div className="lg:col-span-6">
            <span className="eyebrow">Career consultancy · Egypt</span>
            <h1 className="display mt-5 text-[2.5rem] leading-[1.08] text-ink sm:text-[3rem] lg:text-[3.15rem]">
              Your next job is out there.{" "}
              <span className="text-gold-deep">We help you reach it.</span>
            </h1>
            <p className="mt-6 max-w-xl text-[1rem] leading-relaxed text-ink-soft sm:text-lg">
              Masar reads your CV, matches it to live vacancies in Saudi Arabia,
              the UAE and Qatar, and gives you a step-by-step route into Europe —
              with consultants who verify every offer before you sign.
            </p>

            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/signup" className="btn btn-primary">
                Create your free profile
                <Icon name="arrow-right" className="h-4 w-4" />
              </Link>
              <Link href="/gulf-jobs" className="btn btn-outline">
                <Icon name="briefcase" className="h-4 w-4" />
                Browse Gulf jobs
              </Link>
            </div>

            <div className="mt-9 flex flex-wrap gap-x-6 gap-y-2">
              {["CV-based matching", "Verified employers", "Arabic & English support"].map(
                (item) => (
                  <span
                    key={item}
                    className="flex items-center gap-1.5 text-xs font-medium text-ink-soft"
                  >
                    <Icon name="check" className="h-3.5 w-3.5 text-emerald" />
                    {item}
                  </span>
                )
              )}
            </div>
          </div>

          {/* Right-hand squares */}
          <div className="lg:col-span-6">
            <div className="grid gap-4">
              <Link
                href="/gulf-jobs"
                className="group relative min-h-[15.5rem] overflow-hidden rounded-[1.75rem] bg-ink p-7 text-white shadow-[0_28px_60px_-34px_rgba(6,20,39,0.6)] transition-transform duration-200 hover:-translate-y-0.5 sm:p-8"
              >
                <div className="absolute -right-10 -top-16 h-56 w-56 rounded-full bg-gold/15 blur-2xl" />
                <svg
                  viewBox="0 0 300 200"
                  className="absolute -right-2 top-0 hidden h-full w-2/3 opacity-30 sm:block"
                  fill="none"
                  aria-hidden="true"
                >
                  <path
                    d="M8 172 C 78 124, 126 62, 214 46"
                    stroke="#c9a227"
                    strokeWidth="1.2"
                    strokeDasharray="4 7"
                  />
                  <circle cx="8" cy="172" r="4" fill="#c9a227" />
                  <circle cx="214" cy="46" r="8" stroke="#c9a227" strokeWidth="1.6" />
                  <circle cx="214" cy="46" r="2.5" fill="#c9a227" />
                </svg>

                <div className="relative flex h-full min-h-[13rem] flex-col">
                  <div className="flex items-center justify-between gap-4">
                    <span className="chip chip-dark">
                      <Icon name="briefcase" className="h-3.5 w-3.5" />
                      Open to everyone · free
                    </span>
                    <Icon
                      name="arrow-up-right"
                      className="h-5 w-5 text-gold transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                    />
                  </div>

                  <h2 className="display mt-6 text-[1.75rem] leading-tight sm:text-[2rem]">
                    Your Job in Gulf Countries
                  </h2>
                  <p className="mt-3 max-w-md text-sm leading-relaxed text-sand/65">
                    Live vacancies in {GULF_COUNTRIES.slice(0, 3).join(", ")} and
                    beyond — matched to your CV and published with the employer&apos;s
                    contact details.
                  </p>

                  <div className="mt-auto flex items-center justify-between gap-4 pt-6">
                    <span className="text-[0.7rem] font-semibold uppercase tracking-[0.18em] text-gold">
                      Explore Gulf jobs
                    </span>
                    <span className="text-[0.7rem] text-sand/45">
                      {gulfCount} live listing{gulfCount === 1 ? "" : "s"}
                    </span>
                  </div>
                </div>
              </Link>

              <Link
                href="/europe"
                className="group relative min-h-[15.5rem] overflow-hidden rounded-[1.75rem] border border-gold/40 bg-white p-7 shadow-[0_24px_60px_-40px_rgba(10,30,60,0.35)] transition-transform duration-200 hover:-translate-y-0.5 sm:p-8"
              >
                <div className="absolute -right-12 -top-14 h-52 w-52 rounded-full bg-gold-soft blur-2xl" />
                <div className="absolute bottom-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-gold/50 to-transparent" />

                <div className="relative flex h-full min-h-[13rem] flex-col">
                  <div className="flex items-center justify-between gap-4">
                    <span className="chip chip-gold">
                      <Icon name="compass" className="h-3.5 w-3.5" />
                      Guided services · per-user access
                    </span>
                    <Icon
                      name="arrow-up-right"
                      className="h-5 w-5 text-gold-deep transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                    />
                  </div>

                  <h2 className="display mt-6 text-[1.75rem] leading-tight text-ink sm:text-[2rem]">
                    Your Full Guide To Find Your Dream Job In Europe
                  </h2>
                  <p className="mt-3 max-w-md text-sm leading-relaxed text-ink-soft">
                    Country-by-country jobs, offer verification, updated hiring
                    lists and a course that teaches you to land a role on your own.
                  </p>

                  <div className="mt-auto flex items-center justify-between gap-4 pt-6">
                    <span className="text-[0.7rem] font-semibold uppercase tracking-[0.18em] text-gold-deep">
                      Open the Europe guide
                    </span>
                    <span className="text-[0.7rem] text-ink-soft/70">
                      {SERVICES.length} services · {europeCount} European listings
                    </span>
                  </div>
                </div>
              </Link>
            </div>

            <p className="mt-3 px-1 text-[0.7rem] leading-relaxed text-ink-soft/75">
              The Gulf list is public. Europe services are paid and unlocked per
              user after a consultant reviews your request.
            </p>
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="border-y border-line bg-sand/60">
        <div className="container-page grid grid-cols-2 gap-y-8 py-10 md:grid-cols-4">
          {[
            { value: "6", label: "Gulf markets covered" },
            { value: "20", label: "European countries mapped" },
            { value: "4", label: "guided Europe services" },
            { value: "6h", label: "automatic listing refresh" },
          ].map((stat) => (
            <div key={stat.label} className="text-center md:text-left">
              <p className="display text-4xl text-ink">{stat.value}</p>
              <p className="mt-1 text-xs font-medium uppercase tracking-[0.14em] text-ink-soft/80">
                {stat.label}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* How it works */}
      <section id="how-it-works" className="container-page py-20 lg:py-24">
        <div className="max-w-2xl">
          <span className="eyebrow">How Masar works</span>
          <h2 className="display mt-4 text-3xl text-ink sm:text-4xl">
            One profile. Two doors. A clear route.
          </h2>
          <p className="mt-4 text-sm leading-relaxed text-ink-soft sm:text-base">
            You do not need to chase recruiters across ten websites. Build your
            profile once, and let the matching plus our consultants do the sorting.
          </p>
        </div>

        <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {[
            {
              n: "01",
              title: "Create your profile",
              body: "Share your name, age, passport details, CV and certificates. It takes about five minutes.",
              icon: "user" as const,
            },
            {
              n: "02",
              title: "We analyse your CV",
              body: "Your CV is parsed for skills and experience, then combined with your target countries and job categories.",
              icon: "file-text" as const,
            },
            {
              n: "03",
              title: "Get matched",
              body: "See Gulf roles with employer contacts, and European openings by country — ranked against your profile.",
              icon: "compass" as const,
            },
            {
              n: "04",
              title: "Move with guidance",
              body: "Verify an offer, request current hiring lists, or follow the Europe course at your own pace.",
              icon: "shield-check" as const,
            },
          ].map((step) => (
            <div key={step.n} className="card relative p-6">
              <span className="display text-4xl text-gold/50">{step.n}</span>
              <div className="mt-5 grid h-10 w-10 place-items-center rounded-xl bg-gold-soft text-[#6f560c]">
                <Icon name={step.icon} className="h-5 w-5" />
              </div>
              <h3 className="mt-4 text-base font-semibold text-ink">{step.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-ink-soft">{step.body}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Two doors */}
      <section className="bg-sand/50 py-20 lg:py-24">
        <div className="container-page grid gap-10 lg:grid-cols-2">
          <div className="card flex flex-col overflow-hidden">
            <div className="border-b border-line bg-white p-7">
              <div className="flex items-center justify-between">
                <span className="eyebrow">The Gulf · public</span>
                <span className="chip">Free access</span>
              </div>
              <h2 className="display mt-3 text-2xl text-ink sm:text-3xl">
                Real listings, with the contact attached.
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-ink-soft">
                Every Gulf card shows the employer, a short brief, salary where
                published, and the email or phone number from the original ad.
              </p>
            </div>
            <div className="divide-y divide-line bg-white">
              {latestGulf.length ? (
                latestGulf.map((job) => (
                  <Link
                    key={job.id}
                    href="/gulf-jobs"
                    className="flex items-start justify-between gap-4 px-7 py-4 transition-colors hover:bg-sand/50"
                  >
                    <div>
                      <p className="text-sm font-semibold text-ink">{job.title}</p>
                      <p className="mt-0.5 text-xs text-ink-soft">
                        {job.company ?? "Employer"} · {job.city ?? job.country} ·{" "}
                        {timeAgo(job.postedAt)}
                      </p>
                    </div>
                    <span className="text-xs font-semibold text-gold-deep">
                      {salaryLabel(job) ?? job.category}
                    </span>
                  </Link>
                ))
              ) : (
                <p className="px-7 py-6 text-sm text-ink-soft">
                  Listings refresh automatically once the scraper runs.
                </p>
              )}
            </div>
            <div className="mt-auto p-7">
              <Link href="/gulf-jobs" className="btn btn-outline btn-sm w-full">
                See all Gulf jobs
                <Icon name="arrow-right" className="h-4 w-4" />
              </Link>
            </div>
          </div>

          <div className="card bg-ink p-7 text-white sm:p-8">
            <div className="flex items-center justify-between">
              <span className="eyebrow !text-gold">Europe · guided</span>
              <span className="chip chip-dark">Paid services</span>
            </div>
            <h2 className="display mt-3 text-2xl sm:text-3xl">
              Four services. One consultant-approved plan.
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-sand/60">
              Start with the service you need now. Our team unlocks each one for
              your account, so you only pay for what you use.
            </p>

            <ul className="mt-7 space-y-3">
              {SERVICES.map((service) => (
                <li
                  key={service.key}
                  className="flex items-start gap-3 rounded-2xl border border-white/10 bg-white/[0.04] p-3.5"
                >
                  <span className="mt-0.5 grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-gold/15 text-gold">
                    <Icon
                      name={
                        service.key === "EUROPE_JOBS"
                          ? "briefcase"
                          : service.key === "CONSULTATION"
                            ? "shield-check"
                            : service.key === "COMPANY_LISTS"
                              ? "list"
                              : "play-circle"
                      }
                      className="h-4 w-4"
                    />
                  </span>
                  <span>
                    <span className="block text-sm font-semibold">{service.label}</span>
                    <span className="mt-0.5 block text-xs leading-relaxed text-sand/55">
                      {service.short}
                    </span>
                  </span>
                </li>
              ))}
            </ul>

            <Link href="/europe" className="btn btn-gold mt-7 w-full">
              Open the Europe guide
              <Icon name="arrow-right" className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="container-page py-20 lg:py-24">
        <div className="grid gap-10 lg:grid-cols-[0.8fr_1.2fr]">
          <div>
            <span className="eyebrow">Questions, answered</span>
            <h2 className="display mt-4 text-3xl text-ink sm:text-4xl">
              Before you upload your CV
            </h2>
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-ink-soft">
              Straight answers about access, data and how the matching actually
              works.
            </p>
            <Link href="/signup" className="btn btn-primary mt-7">
              Create your profile
            </Link>
          </div>

          <div className="divide-y divide-line border-y border-line">
            {[
              {
                q: "Is the Gulf job list really free?",
                a: "Yes. The Gulf board is public — no account and no payment. You can search by country, category and keyword, and every listing shows the employer contact details exactly as published in the original ad.",
              },
              {
                q: "How does the CV matching work?",
                a: "When you upload a CV in PDF or DOCX, we extract its text and identify skills from a taxonomy of Gulf and European roles. Those skills are combined with your chosen categories, target countries and years of experience to rank suitable vacancies.",
              },
              {
                q: "Who decides which Europe services I can open?",
                a: "A consultant does. You request a service from the Europe guide; the admin team reviews your profile and unlocks it for your account. Access is granted per service, not as a blanket subscription.",
              },
              {
                q: "What happens to my passport number and certificates?",
                a: "They stay in your private profile and are visible only to you and the admin team, who need them to check eligibility for specific markets. Never share documents you are not comfortable storing.",
              },
              {
                q: "How fresh are the listings?",
                a: "The scraper checks public sources on a schedule — by default every six hours — and adds new vacancies without duplicating existing ones. Listings labelled “Sample” are demonstration data, clearly marked in the interface.",
              },
            ].map((item) => (
              <details key={item.q} className="group py-5">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-left text-[0.95rem] font-semibold text-ink">
                  {item.q}
                  <Icon
                    name="chevron-down"
                    className="h-4 w-4 shrink-0 text-gold-deep transition-transform group-open:rotate-180"
                  />
                </summary>
                <p className="mt-3 max-w-2xl text-sm leading-relaxed text-ink-soft">
                  {item.a}
                </p>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* Final CTA */}
      <section className="container-page pb-20">
        <div className="relative overflow-hidden rounded-[2rem] bg-ink-deep px-7 py-14 text-center text-white sm:px-14">
          <div className="pointer-events-none absolute -left-20 -top-24 h-72 w-72 rounded-full bg-gold/10 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-24 -right-20 h-72 w-72 rounded-full bg-gold/10 blur-3xl" />
          <span className="eyebrow !text-gold">Start today</span>
          <h2 className="display relative mx-auto mt-4 max-w-2xl text-3xl sm:text-4xl">
            The right job is not the one everyone applies for.
          </h2>
          <p className="relative mx-auto mt-4 max-w-xl text-sm leading-relaxed text-sand/60">
            Build a profile in five minutes. Get Gulf vacancies matched to your CV
            — and a clear, verified path into Europe when you are ready.
          </p>
          <div className="relative mt-8 flex flex-wrap justify-center gap-3">
            <Link href="/signup" className="btn btn-gold">
              Create your free profile
              <Icon name="arrow-right" className="h-4 w-4" />
            </Link>
            <Link href="/gulf-jobs" className="btn btn-outline !border-white/25 !text-white hover:!border-white">
              Browse Gulf jobs
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
