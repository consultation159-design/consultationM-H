import { prisma } from "@/lib/db";
import type { Job, Region } from "@prisma/client";
import { parseJsonArray } from "@/lib/utils";

export type MatchProfile = {
  skills: string[];
  categories: string[];
  countries: string[];
  experienceYears: number | null;
};

export function buildMatchProfile(user: {
  skills: string | null;
  preferredCategories: string | null;
  preferredCountries: string | null;
  experienceYears: number | null;
}): MatchProfile {
  return {
    skills: parseJsonArray<string>(user.skills),
    categories: parseJsonArray<string>(user.preferredCategories),
    countries: parseJsonArray<string>(user.preferredCountries),
    experienceYears: user.experienceYears,
  };
}

function detectRequiredYears(text: string): number | null {
  const matches = Array.from(
    text.matchAll(/(\d{1,2})\+?\s*(?:years?|yrs?)\s*(?:of\s*)?(?:experience|exp)?/gi)
  );
  const years = matches
    .map((m) => Number(m[1]))
    .filter((n) => Number.isFinite(n) && n > 0 && n < 50);
  return years.length ? Math.min(...years) : null;
}

export function scoreJob(job: Job, profile: MatchProfile): number {
  const haystack =
    `${job.title} ${job.category} ${job.description} ${job.requirements ?? ""}`.toLowerCase();

  let score = 0;
  let matchedSkills = 0;

  for (const skill of profile.skills) {
    const needle = skill.toLowerCase();
    const hit =
      needle.length > 3
        ? haystack.includes(needle)
        : new RegExp(`(^|[^a-z0-9])${needle.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}([^a-z0-9]|$)`, "i").test(
            haystack
          );
    if (hit) {
      matchedSkills += 1;
      score += needle.length > 4 ? 3 : 2;
    }
  }

  score += Math.min(matchedSkills, 12);

  if (profile.categories.some((c) => c.toLowerCase() === job.category.toLowerCase())) {
    score += 8;
  }
  if (profile.countries.some((c) => c.trim().toLowerCase() === job.country.trim().toLowerCase())) {
    score += 10;
  }

  if (profile.experienceYears != null) {
    const required = detectRequiredYears(haystack);
    if (required != null && profile.experienceYears >= required) score += 3;
  }

  return score;
}

export async function recommendJobs(
  profile: MatchProfile,
  options?: { region?: Region; limit?: number }
): Promise<(Job & { matchScore: number })[]> {
  const jobs = await prisma.job.findMany({
    where: options?.region ? { region: options.region } : undefined,
    orderBy: { postedAt: "desc" },
    take: 600,
  });

  return jobs
    .map((job) => ({ ...job, matchScore: scoreJob(job, profile) }))
    .filter((job) => job.matchScore > 0)
    .sort((a, b) => b.matchScore - a.matchScore)
    .slice(0, options?.limit ?? 8);
}
