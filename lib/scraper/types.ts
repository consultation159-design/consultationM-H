import type { Region } from "@prisma/client";

export type ScrapedJob = {
  title: string;
  company?: string | null;
  country: string;
  city?: string | null;
  category: string;
  description: string;
  requirements?: string | null;
  salaryMin?: number | null;
  salaryMax?: number | null;
  salaryCurrency?: string | null;
  contactEmail?: string | null;
  contactPhone?: string | null;
  contactName?: string | null;
  sourceName: string;
  sourceUrl?: string | null;
  postedAt?: Date | null;
};

export type ScraperAdapter = {
  name: string;
  region: Region;
  enabled: () => boolean;
  fetch: () => Promise<ScrapedJob[]>;
};

export type ScrapeResult = {
  name: string;
  region: Region;
  fetched: number;
  added: number;
  skipped: number;
  status: "OK" | "ERROR";
  error?: string | null;
};
