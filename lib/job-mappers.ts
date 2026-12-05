import type { Job } from "@prisma/client";
import type { JobCardData } from "@/components/jobs/job-card";
import { salaryLabel, timeAgo } from "@/lib/utils";

export function toJobCard(job: Job): JobCardData {
  return {
    id: job.id,
    title: job.title,
    company: job.company,
    country: job.country,
    city: job.city,
    category: job.category,
    description: job.description,
    salary: salaryLabel(job),
    contactEmail: job.contactEmail,
    contactPhone: job.contactPhone,
    contactName: job.contactName,
    sourceName: job.sourceName,
    sourceUrl: job.sourceUrl,
    postedLabel: timeAgo(job.postedAt),
    isSample: job.isSample,
  };
}
