import { Icon } from "@/components/icons";
import { truncate } from "@/lib/utils";

export type JobCardData = {
  id: string;
  title: string;
  company: string | null;
  country: string;
  city: string | null;
  category: string;
  description: string;
  salary: string | null;
  contactEmail: string | null;
  contactPhone: string | null;
  contactName: string | null;
  sourceName: string;
  sourceUrl: string | null;
  postedLabel: string | null;
  isSample: boolean;
};

export function JobCard({
  job,
  variant = "gulf",
}: {
  job: JobCardData;
  variant?: "gulf" | "europe";
}) {
  const hasContact = Boolean(job.contactEmail || job.contactPhone);

  return (
    <article className="card flex flex-col p-6">
      <div className="flex items-start justify-between gap-3">
        <span className="flex items-center gap-1.5 text-[0.7rem] font-medium uppercase tracking-[0.12em] text-ink-soft">
          <Icon name="map-pin" className="h-3.5 w-3.5 text-gold-deep" />
          {job.country}
          {job.city ? ` · ${job.city}` : ""}
        </span>
        {job.isSample && <span className="chip">Sample</span>}
      </div>

      <h3 className="mt-3 text-lg font-semibold leading-snug text-ink">{job.title}</h3>
      {variant === "gulf" && job.company && (
        <p className="mt-1 text-sm font-medium text-gold-deep">{job.company}</p>
      )}

      <p className="mt-3 text-sm leading-relaxed text-ink-soft">
        {truncate(job.description, 210)}
      </p>

      <div className="mt-4 flex flex-wrap gap-2">
        <span className="chip">{job.category}</span>
        {job.salary && <span className="chip chip-gold">{job.salary}</span>}
      </div>

      {variant === "gulf" ? (
        <div className="mt-5 rounded-xl border border-line bg-sand/60 p-4">
          <p className="text-[0.62rem] font-semibold uppercase tracking-[0.16em] text-ink-soft">
            Contact the employer
          </p>
          {hasContact ? (
            <div className="mt-2 space-y-1.5">
              {job.contactEmail && (
                <a
                  href={`mailto:${job.contactEmail}`}
                  className="flex items-center gap-2 text-sm font-medium text-ink hover:text-gold-deep"
                >
                  <Icon name="mail" className="h-4 w-4 shrink-0 text-gold-deep" />
                  {job.contactEmail}
                </a>
              )}
              {job.contactPhone && (
                <a
                  href={`tel:${job.contactPhone.replace(/\s+/g, "")}`}
                  className="flex items-center gap-2 text-sm font-medium text-ink hover:text-gold-deep"
                >
                  <Icon name="phone" className="h-4 w-4 shrink-0 text-gold-deep" />
                  {job.contactPhone}
                </a>
              )}
              {job.contactName && (
                <p className="text-xs text-ink-soft">Ask for {job.contactName}</p>
              )}
            </div>
          ) : (
            <p className="mt-2 text-xs text-ink-soft">
              No direct contact published. Use the original ad below.
            </p>
          )}
        </div>
      ) : (
        <div className="mt-5 flex items-start gap-2 rounded-xl border border-line bg-sand/60 p-4 text-xs leading-relaxed text-ink-soft">
          <Icon name="lock" className="mt-0.5 h-4 w-4 shrink-0 text-gold-deep" />
          Employer details are withheld on this plan.
        </div>
      )}

      <div className="mt-4 flex items-center justify-between gap-3 border-t border-line pt-4">
        <span className="text-[0.7rem] text-ink-soft/70">
          {job.postedLabel ?? "Recently"} · {job.sourceName}
        </span>
        {job.sourceUrl ? (
          <a
            href={job.sourceUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="btn btn-outline btn-sm"
          >
            Original ad
            <Icon name="external-link" className="h-3.5 w-3.5" />
          </a>
        ) : (
          <span className="text-[0.7rem] text-ink-soft/50">Direct listing</span>
        )}
      </div>
    </article>
  );
}
