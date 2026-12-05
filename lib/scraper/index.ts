import { prisma } from "@/lib/db";
import { getAdapters } from "./adapters";
import type { ScrapeResult, ScrapedJob } from "./types";

let running = false;

async function exists(raw: ScrapedJob): Promise<boolean> {
  if (raw.sourceUrl) {
    const found = await prisma.job.findFirst({
      where: { sourceUrl: raw.sourceUrl },
      select: { id: true },
    });
    if (found) return true;
  }

  const found = await prisma.job.findFirst({
    where: {
      title: raw.title,
      country: raw.country,
      company: raw.company ?? null,
    },
    select: { id: true },
  });
  return !!found;
}

export async function runAllScrapers(
  options: { trigger?: string } = {}
): Promise<ScrapeResult[]> {
  if (running) {
    console.log("[scraper] a run is already in progress, skipping");
    return [];
  }

  running = true;
  const results: ScrapeResult[] = [];

  try {
    for (const adapter of getAdapters()) {
      if (!adapter.enabled()) continue;

      let fetched = 0;
      let added = 0;
      let skipped = 0;
      let status: "OK" | "ERROR" = "OK";
      let error: string | null = null;

      try {
        const jobs = await adapter.fetch();
        fetched = jobs.length;

        for (const raw of jobs.slice(0, 150)) {
          if (!raw.title?.trim() || !raw.country?.trim()) {
            skipped += 1;
            continue;
          }

          if (await exists(raw)) {
            skipped += 1;
            continue;
          }

          await prisma.job.create({
            data: {
              title: raw.title.trim().slice(0, 120),
              company: raw.company?.trim().slice(0, 80) || null,
              country: raw.country.trim(),
              city: raw.city?.trim().slice(0, 40) || null,
              category: raw.category || "Other",
              description: raw.description.slice(0, 4000),
              requirements: raw.requirements?.slice(0, 2000) || null,
              salaryMin: raw.salaryMin ?? null,
              salaryMax: raw.salaryMax ?? null,
              salaryCurrency: raw.salaryCurrency ?? null,
              contactEmail: raw.contactEmail || null,
              contactPhone: raw.contactPhone || null,
              contactName: raw.contactName || null,
              sourceName: raw.sourceName,
              sourceUrl: raw.sourceUrl || null,
              region: adapter.region,
              postedAt: raw.postedAt ?? new Date(),
              isSample: false,
            },
          });
          added += 1;
        }
      } catch (err) {
        status = "ERROR";
        error = (err as Error).message.slice(0, 500);
        console.error(`[scraper] ${adapter.name} failed:`, error);
      }

      await prisma.scrapeLog.create({
        data: {
          source: adapter.name,
          region: adapter.region,
          fetched,
          added,
          skipped,
          status,
          error,
        },
      });

      results.push({
        name: adapter.name,
        region: adapter.region,
        fetched,
        added,
        skipped,
        status,
        error,
      });

      console.log(
        `[scraper] ${adapter.name} (${options.trigger ?? "manual"}): fetched=${fetched} added=${added} skipped=${skipped} ${status}`
      );
    }
  } finally {
    running = false;
  }

  return results;
}
