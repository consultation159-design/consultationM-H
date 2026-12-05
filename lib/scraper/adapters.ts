import type { ScrapedJob, ScraperAdapter } from "./types";

const EUROPE_COUNTRY_NAMES: [string, string][] = [
  ["germany", "Germany"],
  ["deutschland", "Germany"],
  ["france", "France"],
  ["netherlands", "Netherlands"],
  ["holland", "Netherlands"],
  ["spain", "Spain"],
  ["italy", "Italy"],
  ["poland", "Poland"],
  ["portugal", "Portugal"],
  ["sweden", "Sweden"],
  ["ireland", "Ireland"],
  ["austria", "Austria"],
  ["belgium", "Belgium"],
  ["denmark", "Denmark"],
  ["norway", "Norway"],
  ["finland", "Finland"],
  ["czech", "Czechia"],
  ["romania", "Romania"],
  ["greece", "Greece"],
  ["croatia", "Croatia"],
  ["hungary", "Hungary"],
  ["switzerland", "Switzerland"],
];

const GULF_COUNTRY_NAMES: [string, string][] = [
  ["saudi", "Saudi Arabia"],
  ["uae", "United Arab Emirates"],
  ["emirates", "United Arab Emirates"],
  ["dubai", "United Arab Emirates"],
  ["abu dhabi", "United Arab Emirates"],
  ["qatar", "Qatar"],
  ["doha", "Qatar"],
  ["kuwait", "Kuwait"],
  ["oman", "Oman"],
  ["muscat", "Oman"],
  ["bahrain", "Bahrain"],
  ["manama", "Bahrain"],
];

const CATEGORY_RULES: [RegExp, string][] = [
  [
    /nurse|nursing|caregiver|care ?giver|healthcare|medical|doctor|physician|physio|pharma|dental|midwife|hospital|patient/i,
    "Healthcare & Nursing",
  ],
  [
    /driver|logistics|delivery|warehouse|forklift|crane|supply chain|dispatcher|customs|freight|shipping/i,
    "Drivers & Logistics",
  ],
  [
    /hotel|hospitality|chef|cook|housekeep|waiter|waitress|front office|concierge|tourism|restaurant|reservations|guest relations|pastry|bakery/i,
    "Hospitality & Tourism",
  ],
  [
    /account|finance|financial|audit|tax|vat|payroll|banking|credit|bookkeeping/i,
    "Finance & Accounting",
  ],
  [
    /sales|retail|business development|account manager|key account|real estate|property|telesales|cashier|merchandis|store manager/i,
    "Sales & Retail",
  ],
  [/teacher|teaching|education|tutor|instructor|lecturer|academic/i, "Education & Teaching"],
  [
    /human resources|\bhr\b|recruit|administrator|administration|secretar|office manager|executive assistant|procurement|document control|data entry|payroll officer/i,
    "Administration & HR",
  ],
  [
    /civil|structural|electrical|mechanical|site engineer|construction|project engineer|project manager|survey|architect|quantity|estimation|hvac|mep|autocad|revit|bim|safety officer|welding|fabrication|scaffold|primavera/i,
    "Construction & Engineering",
  ],
  [
    /software|developer|programmer|full ?stack|frontend|backend|devops|data analyst|data engineer|data scientist|cyber|network|system admin|it support|support engineer|\bqa\b|quality assurance|cloud|machine learning|designer|\bux\b|\bui\b|\berp\b|\bsap\b|odoo/i,
    "IT & Software",
  ],
  [/customer service|call cent|client support|technical support/i, "Customer Service"],
  [
    /electrician|plumber|carpenter|mason|painter|welder|technician|fabricator|mechanic|maintenance|ac technician|aluminium|barista|cleaner|security guard/i,
    "Skilled Trades",
  ],
];

export function inferCategory(text: string): string {
  for (const [pattern, category] of CATEGORY_RULES) {
    if (pattern.test(text)) return category;
  }
  return "Other";
}

export function stripHtml(html: string): string {
  return html
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<li[^>]*>/gi, " • ")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">")
    .replace(/&quot;/gi, '"')
    .replace(/&#39;|&rsquo;/gi, "'")
    .replace(/&ldquo;|&rdquo;/gi, '"')
    .replace(/&mdash;/gi, "—")
    .replace(/\s+/g, " ")
    .trim();
}

export function detectCountry(text: string, region: "GULF" | "EUROPE"): string | null {
  const haystack = text.toLowerCase();
  const table = region === "GULF" ? GULF_COUNTRY_NAMES : EUROPE_COUNTRY_NAMES;
  for (const [needle, country] of table) {
    if (haystack.includes(needle)) return country;
  }
  return null;
}

export function cityFromLocation(location: string, country: string): string | null {
  const clean = stripHtml(location)
    .replace(/\s*\|\s*/g, ", ")
    .replace(/\s+/g, " ")
    .trim();
  if (!clean) return null;
  const withoutCountry = clean
    .replace(new RegExp(`\\b${country}\\b`, "ig"), "")
    .replace(/^[\s,–-]+|[\s,–-]+$/g, "");
  const first = withoutCountry.split(",")[0]?.trim();
  return first && first.length > 1 && first.length < 40 ? first : null;
}

export function toNumber(value: unknown): number | null {
  const num =
    typeof value === "string" ? Number(value.replace(/[^\d.]/g, "")) : Number(value);
  return Number.isFinite(num) && num > 0 ? Math.round(num) : null;
}

async function fetchJson<T>(
  url: string,
  headers: Record<string, string> = {}
): Promise<T> {
  const response = await fetch(url, {
    headers: {
      "User-Agent": "MasarCareers/1.0 (+job aggregation)",
      Accept: "application/json",
      ...headers,
    },
    cache: "no-store",
  });
  if (!response.ok) {
    throw new Error(`HTTP ${response.status} from ${new URL(url).hostname}`);
  }
  return (await response.json()) as T;
}

/* ---------------------------------- Remotive --------------------------------- */

type RemotiveJob = {
  id?: number;
  url?: string;
  title?: string;
  company_name?: string;
  category?: string;
  tags?: string[];
  publication_date?: string;
  candidate_required_location?: string;
  salary?: string;
  description?: string;
};

const remotiveAdapter: ScraperAdapter = {
  name: "Remotive",
  region: "EUROPE",
  enabled: () => process.env.SCRAPER_DISABLE_REMOTIVE !== "1",
  async fetch() {
    const data = await fetchJson<{ jobs?: RemotiveJob[] }>(
      "https://remotive.com/api/remote-jobs?limit=200"
    );
    const jobs = data.jobs ?? [];
    const output: ScrapedJob[] = [];

    for (const job of jobs) {
      const location = job.candidate_required_location ?? "";
      const text = `${job.title ?? ""} ${location}`;
      const country = detectCountry(text, "EUROPE");
      const isEurope = country || /europe|european/i.test(location);
      if (!isEurope) continue;

      const description = stripHtml(job.description ?? "");
      output.push({
        title: (job.title ?? "").trim(),
        company: job.company_name?.trim() || null,
        country: country ?? "Europe (remote)",
        city: country ? cityFromLocation(location, country) : null,
        category: inferCategory(
          `${job.title ?? ""} ${(job.tags ?? []).join(" ")} ${description}`
        ),
        description: description.slice(0, 1400),
        requirements: (job.tags ?? []).slice(0, 10).join(", ") || null,
        sourceName: "Remotive",
        sourceUrl: job.url ?? null,
        postedAt: job.publication_date ? new Date(job.publication_date) : null,
      });
    }

    return output;
  },
};

/* ---------------------------------- RemoteOK --------------------------------- */

type RemoteOkJob = {
  id?: string | number;
  url?: string;
  position?: string;
  company?: string;
  location?: string;
  description?: string;
  date?: string;
  tags?: string[];
  salary_min?: number;
  salary_max?: number;
  currency?: string;
};

const remoteOkAdapter: ScraperAdapter = {
  name: "RemoteOK",
  region: "EUROPE",
  enabled: () => process.env.SCRAPER_DISABLE_REMOTEOK !== "1",
  async fetch() {
    const data = await fetchJson<RemoteOkJob[]>("https://remoteok.com/api", {
      Referer: "https://remoteok.com/",
    });
    const output: ScrapedJob[] = [];

    for (const job of data) {
      if (!job?.position || !job.id) continue;
      const location = job.location ?? "";
      const text = `${job.position} ${location}`;
      const country = detectCountry(text, "EUROPE");
      const isEurope = country || /europe/i.test(location);
      if (!isEurope) continue;

      const description = stripHtml(job.description ?? "");
      output.push({
        title: job.position.trim(),
        company: job.company?.trim() || null,
        country: country ?? "Europe (remote)",
        city: country ? cityFromLocation(location, country) : null,
        category: inferCategory(
          `${job.position} ${(job.tags ?? []).join(" ")} ${description}`
        ),
        description: description.slice(0, 1400),
        requirements: (job.tags ?? []).slice(0, 10).join(", ") || null,
        salaryMin: toNumber(job.salary_min),
        salaryMax: toNumber(job.salary_max),
        salaryCurrency: job.currency ?? null,
        sourceName: "RemoteOK",
        sourceUrl: job.url ? `https://remoteok.com${job.url}` : null,
        postedAt: job.date ? new Date(job.date) : null,
      });
    }

    return output;
  },
};

/* ----------------------------------- Adzuna ---------------------------------- */

type AdzunaResult = {
  id?: string;
  title?: string;
  company?: { display_name?: string };
  location?: { display_name?: string; area?: string[] };
  description?: string;
  created?: string;
  salary_min?: number;
  salary_max?: number;
  redirect_url?: string;
};

type AdzunaResponse = { results?: AdzunaResult[] };

const ADZUNA_GULF_CODES: Record<string, string> = {
  ae: "United Arab Emirates",
  sa: "Saudi Arabia",
  qa: "Qatar",
  kw: "Kuwait",
  om: "Oman",
  bh: "Bahrain",
};

const ADZUNA_EUROPE_CODES: Record<string, string> = {
  de: "Germany",
  nl: "Netherlands",
  se: "Sweden",
  pl: "Poland",
  pt: "Portugal",
  es: "Spain",
  it: "Italy",
  fr: "France",
  ie: "Ireland",
  cz: "Czechia",
  ro: "Romania",
  gr: "Greece",
  at: "Austria",
  be: "Belgium",
  dk: "Denmark",
  no: "Norway",
  fi: "Finland",
  ch: "Switzerland",
  hu: "Hungary",
};

function adzunaEnabled() {
  return Boolean(process.env.ADZUNA_APP_ID && process.env.ADZUNA_APP_KEY);
}

async function fetchAdzuna(codes: Record<string, string>): Promise<ScrapedJob[]> {
  const appId = process.env.ADZUNA_APP_ID!;
  const appKey = process.env.ADZUNA_APP_KEY!;
  const output: ScrapedJob[] = [];

  for (const [code, country] of Object.entries(codes)) {
    try {
      const data = await fetchJson<AdzunaResponse>(
        `https://api.adzuna.com/v1/api/jobs/${code}/search/1?app_id=${appId}&app_key=${appKey}&results_per_page=40&sort_by=date`,
        { Accept: "application/json" }
      );
      for (const result of data.results ?? []) {
        if (!result.title) continue;
        const location = result.location?.display_name ?? "";
        const description = stripHtml(result.description ?? "");
        output.push({
          title: result.title.trim(),
          company: result.company?.display_name?.trim() || null,
          country,
          city: cityFromLocation(location, country) || location || null,
          category: inferCategory(`${result.title} ${description}`),
          description: description.slice(0, 1400),
          requirements: null,
          salaryMin: toNumber(result.salary_min),
          salaryMax: toNumber(result.salary_max),
          salaryCurrency: ["ae", "qa", "sa", "kw", "om", "bh"].includes(code)
            ? "AED"
            : null,
          sourceName: `Adzuna ${country}`,
          sourceUrl: result.redirect_url ?? null,
          postedAt: result.created ? new Date(result.created) : null,
        });
      }
    } catch (error) {
      console.warn(`[scraper] Adzuna ${code} failed:`, (error as Error).message);
    }
  }

  return output;
}

const adzunaGulfAdapter: ScraperAdapter = {
  name: "Adzuna (Gulf)",
  region: "GULF",
  enabled: adzunaEnabled,
  fetch: () => fetchAdzuna(ADZUNA_GULF_CODES),
};

const adzunaEuropeAdapter: ScraperAdapter = {
  name: "Adzuna (Europe)",
  region: "EUROPE",
  enabled: adzunaEnabled,
  fetch: () => fetchAdzuna(ADZUNA_EUROPE_CODES),
};

/* -------------------------------- Custom HTML -------------------------------- */

type HtmlSource = {
  name: string;
  region: "GULF" | "EUROPE";
  url: string;
  list?: string;
  title?: string;
  company?: string;
  location?: string;
  description?: string;
  link?: string;
  contactEmail?: string;
  contactPhone?: string;
};

function customHtmlSources(): HtmlSource[] {
  const raw = process.env.HTML_JOB_SOURCES;
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as HtmlSource[]) : [];
  } catch {
    return [];
  }
}

const customHtmlAdapter: ScraperAdapter = {
  name: "Custom HTML",
  region: "GULF",
  enabled: () => customHtmlSources().length > 0,
  async fetch() {
    const cheerio = await import("cheerio");
    const output: ScrapedJob[] = [];

    for (const source of customHtmlSources()) {
      try {
        const response = await fetch(source.url, {
          headers: {
            "User-Agent":
              "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36",
            Accept: "text/html,application/xhtml+xml",
          },
        });
        if (!response.ok) continue;
        const $ = cheerio.load(await response.text());
        const listSelector = source.list ?? ".job";
        const baseUrl = new URL(source.url);

        $(listSelector)
          .slice(0, 60)
          .each((_, element) => {
            const node = $(element);
            const title = node.find(source.title ?? "h2, h3").first().text().trim();
            if (!title) return;
            const location = node.find(source.location ?? ".location").first().text().trim();
            const anchor = node.find(source.link ?? "a").first();
            const href = anchor.attr("href");
            const description = node
              .find(source.description ?? ".description, p")
              .first()
              .text()
              .trim();
            const country = detectCountry(location, source.region) ?? location;

            output.push({
              title,
              company:
                node.find(source.company ?? ".company").first().text().trim() || null,
              country,
              city: cityFromLocation(location, country),
              category: inferCategory(`${title} ${description}`),
              description: description.slice(0, 1400),
              contactEmail:
                node.find(source.contactEmail ?? ".email").first().text().trim() || null,
              contactPhone:
                node.find(source.contactPhone ?? ".phone").first().text().trim() || null,
              sourceName: source.name,
              sourceUrl: href ? new URL(href, baseUrl).toString() : source.url,
              postedAt: new Date(),
            });
          });
      } catch (error) {
        console.warn(`[scraper] ${source.name} failed:`, (error as Error).message);
      }
    }

    return output;
  },
};

export function getAdapters(): ScraperAdapter[] {
  return [
    remotiveAdapter,
    remoteOkAdapter,
    adzunaGulfAdapter,
    adzunaEuropeAdapter,
    customHtmlAdapter,
  ];
}
