# Masar Careers

A Node.js (Next.js 16) career-consultancy platform for Egyptian professionals: a public, CV-matched Gulf job board with employer contacts, plus four paid, consultant-unlocked Europe services — jobs by country, offer verification, hiring company lists and a self-guided job-search course.

Built for deployment on Railway with a persistent volume for SQLite and uploaded files.

---

## What is included

- **Public Gulf job board** — live listings across Saudi Arabia, the UAE, Qatar, Kuwait, Oman and Bahrain, each with the employer's contact details as published in the original ad.
- **Free profile** — name, email, password, age, passport number, phone, city, nationality, current title, experience, CV upload (PDF/DOCX/TXT) and certificates/diplomas.
- **CV analysis and matching** — uploaded CVs are parsed, skills are extracted from a job-market taxonomy, and Gulf/Europe roles are ranked against skills, categories, target countries and experience.
- **Europe guide with four services**
  1. **Jobs** — European vacancies grouped by country, deliberately shown **without** company names or contact details.
  2. **Consultation** — candidates who already hold an offer submit it for employer/contract/permit verification and receive a consultant reply.
  3. **Company lists** — candidates request the current list of companies hiring in their field; an admin prepares and attaches the file.
  4. **Course** — admins upload videos, documents and written lessons; candidates with access watch them in the browser.
- **Admin panel** for the two consultant accounts: user directory, per-user/per-service access toggles, access-request approvals, consultation replies, company-list file attachment, course material upload, job management, scraper logs and manual scrape runs.
- **Web scraper + scheduler** — pluggable adapters for Remotive, RemoteOK, Adzuna and custom HTML sources, with duplicate detection and a refresh every 6 hours (configurable). A run is also triggered shortly after startup.
- **Railway-ready** — Dockerfile, `railway.json`, SQLite on a volume, automatic migrations and idempotent seeding on start.

---

## Tech stack

| Layer | Choice |
| --- | --- |
| Runtime | Node.js 20+, Next.js 16 (App Router, Turbopack build) |
| UI | React 19, Tailwind CSS 4, Playfair Display + Inter |
| Database | SQLite via Prisma 6 (file on a Railway volume) |
| Auth | bcryptjs password hashing + JWT session in an HttpOnly cookie (`jose`) |
| Files | Local disk under `UPLOAD_DIR`, served through an access-checked API route with HTTP Range support |
| CV parsing | `unpdf` (PDF text), `mammoth` (DOCX), plain text |
| Scraping | Native fetch + JSON adapters, `cheerio` for custom HTML sources, `node-cron` scheduler |

---

## Local development

Requires Node.js 20 or newer.

```bash
npm install
cp .env.example .env
# edit .env -> DATABASE_URL, SESSION_SECRET, UPLOAD_DIR

npx prisma migrate dev
npm run db:seed
npm run dev
```

Open http://localhost:3000.

> **Note:** if your shell already exports `DATABASE_URL`, it overrides the `.env` file. Prefix Prisma commands with the value you want:
> `DATABASE_URL="file:$(pwd)/data/dev.db" npx prisma migrate dev`

Useful scripts:

```bash
npm run db:seed      # idempotent: admins, demo user, sample jobs, lessons
npm run db:migrate   # apply migrations (used in production)
npm run scrape       # run all enabled job sources once
npm run db:studio    # browse the SQLite database
npm run build && npm start
```

### Seeded accounts

| Role | Username / email | Password |
| --- | --- | --- |
| Admin | `Hassan.Mamdouh` | `123456` |
| Admin | `Mustafa.Elyan` | `123456` |
| Demo candidate | `demo@masar.careers` | `123456` |

The demo candidate has all four Europe services unlocked so every page can be reviewed without going through the approval flow.

> These are the credentials requested for the project. Change them before a real launch: update the seed (or the profile rows) and use a strong `SESSION_SECRET`.

---

## Access model

| Service | Who can open it |
| --- | --- |
| Gulf job board | Everyone — no account, no payment |
| Europe jobs by country | Users with `EUROPE_JOBS` access |
| Consultation | Users with `CONSULTATION` access |
| Company lists | Users with `COMPANY_LISTS` access |
| Course | Users with `COURSE` access |

Access is granted **per user, per service** by an admin, either by toggling it directly on the Users page or by approving a request from the Requests page. There is no payment gateway: payments are handled offline and the consultant unlocks the service, as specified. The API enforces the same rules, so a locked service returns `403` even if the form is called directly.

---

## Job matching

When a CV is uploaded, the server extracts its text (PDF via `unpdf`, DOCX via `mammoth`) and detects skills from a taxonomy of Gulf and European occupations (engineering, healthcare, hospitality, driving, IT, finance, trades, etc.). It also infers years of experience when the field is left empty.

Each job is scored against the candidate:

- skill mentions in the title/description (weighted by skill length, capped),
- preferred job category match,
- preferred country match,
- whether the candidate meets the experience stated in the ad.

The top matches appear on the Gulf board ("Matched to your CV") and in the dashboard. Europe matches are shown only when the Europe jobs service is unlocked.

---

## Scraper

`lib/scraper/adapters.ts` contains the source adapters and `lib/scraper/index.ts` handles deduplication and writes a `ScrapeLog` per run.

| Source | Region | Enabled by |
| --- | --- | --- |
| Remotive | Europe | default on |
| RemoteOK | Europe | default on |
| Adzuna | Gulf + Europe | `ADZUNA_APP_ID` + `ADZUNA_APP_KEY` |
| Custom HTML | configurable | `HTML_JOB_SOURCES` |

Deduplication uses the source URL when available, otherwise the title + company + country fingerprint. The scheduler runs every `SCRAPE_INTERVAL_HOURS` (default 6) and also about a minute after server start. Admins can trigger a run from **Job listings → Run scrape now** or the Scraper page, and inspect the resulting log table.

### Important limitation about Gulf job boards

Bayt, GulfTalent, Naukrigulf, Monster Gulf and similar boards sit behind Cloudflare and return `403` to plain server requests. The adapter layer is ready, but to get **live** Gulf advertisements with employer contacts you need one of:

1. **Adzuna API keys** — set `ADZUNA_APP_ID` / `ADZUNA_APP_KEY`; the adapter queries UAE, Saudi, Qatar, Kuwait, Oman and Bahrain endpoints.
2. **A scraping-proxy API** (ScrapingBee, ScraperAPI, Zenserp, …) combined with the custom HTML adapter and selectors for a board you are allowed to scrape.
3. **Manual entry / CSV-style imports** through the admin job form.

The database ships with clearly labelled **sample listings** (`isSample = true`) so the site is fully browsable before live keys are configured. Sample records are marked "Sample" in the UI.

Always check a site's terms of service and robots policy before scraping it, and prefer official APIs where available.

---

## Deploy to Railway

1. Push this folder to a GitHub repository (see below).
2. In Railway: **New Project → Deploy from GitHub repo** and select the repository. Railway detects `railway.json` and builds the Dockerfile.
3. Attach a **volume** mounted at `/app/data` (Settings → Volumes). This persists SQLite and uploaded files across deploys.
4. Add the environment variables:

| Variable | Value |
| --- | --- |
| `DATABASE_URL` | `file:/app/data/prod.db` |
| `SESSION_SECRET` | a long random string, e.g. `openssl rand -base64 32` |
| `UPLOAD_DIR` | `/app/data/uploads` |
| `SCRAPE_INTERVAL_HOURS` | `6` (or `0` to disable) |
| `NEXT_PUBLIC_SITE_URL` | your Railway domain, e.g. `https://masar.up.railway.app` |
| `ADZUNA_APP_ID` / `ADZUNA_APP_KEY` | optional, for live Gulf listings |

5. Deploy. The start command runs `prisma migrate deploy`, the idempotent seed, then `node server.js`. The healthcheck is `/`.

To reset the demo content, delete the rows (or the volume file) and redeploy; the seed recreates admins and sample data only when the tables are empty.

### Why a volume?

SQLite and uploaded CVs/videos live on disk. Without a volume, every redeploy starts with an empty filesystem and loses users and files.

---

## Environment variables

| Variable | Required | Description |
| --- | --- | --- |
| `DATABASE_URL` | yes | Prisma SQLite URL. Local: `file:../data/dev.db` (relative to `prisma/`); Railway: `file:/app/data/prod.db` |
| `SESSION_SECRET` | yes | Signs the session JWT. Use a long random value in production |
| `UPLOAD_DIR` | no | Upload directory, defaults to `./data/uploads` |
| `SCRAPE_INTERVAL_HOURS` | no | Refresh cadence, default `6`; `0` disables the scheduler |
| `SCRAPE_ON_STARTUP` | no | Set `0` to skip the post-start scrape |
| `ADZUNA_APP_ID` | no | Adzuna API credentials for Gulf + Europe live listings |
| `ADZUNA_APP_KEY` | no | Adzuna API credentials |
| `HTML_JOB_SOURCES` | no | JSON array of custom HTML sources (see below) |
| `SCRAPER_DISABLE_REMOTIVE` | no | `1` disables Remotive |
| `SCRAPER_DISABLE_REMOTEOK` | no | `1` disables RemoteOK |
| `NEXT_PUBLIC_SITE_URL` | no | Canonical site URL used in metadata |
| `NEXT_OUTPUT` | no | `standalone` enables the Docker/standalone server output |

Custom HTML source shape:

```json
[
  {
    "name": "Example Gulf Board",
    "region": "GULF",
    "url": "https://example.com/jobs",
    "list": ".job-card",
    "title": "h2",
    "company": ".company",
    "location": ".location",
    "description": ".description",
    "link": "a",
    "contactEmail": ".email",
    "contactPhone": ".phone"
  }
]
```

---

## Project structure

```
app/
  page.tsx                 Landing page (Gulf + Europe squares)
  gulf-jobs/               Public Gulf board with contacts
  europe/                  Europe guide hub (4 services)
  europe/jobs/             Europe jobs by country (no company/contact)
  europe/consultation/     Offer verification form + replies
  europe/company-lists/    Hiring list requests + downloads
  europe/course/           Course player (video/document/article)
  signup/ login/ dashboard/
  admin/                   Consultant panel (overview, users, requests, materials, jobs, scraper)
  api/                     Auth, profile, access, consultation, files (Range), admin actions
components/                UI, forms, job cards, admin controls
lib/
  auth.ts files.ts cv.ts matching.ts services.ts utils.ts
  scraper/                 adapters, runner, scheduler
prisma/                    schema, migration, seed
scripts/                   scraper CLI + smoke tests
instrumentation.ts         starts the scheduler with the Next.js server
Dockerfile railway.json    Railway deployment
```

---

## Data and security notes

- Passwords are bcrypt-hashed; sessions are signed JWTs in HttpOnly cookies.
- CVs and certificates are served only to their owner or an admin. Course files require course access; hiring-list files require the owning request.
- Passport numbers are masked in admin tables; the full value is available to the admin team for eligibility checks.
- Uploaded files are validated by extension and size; videos are streamed with HTTP Range support.
- For production: change the default passwords, set a strong `SESSION_SECRET`, serve over HTTPS (Railway does), and review the privacy page with a legal adviser before collecting real passport data.

## Known limitations

- The app is a working prototype, not a finished commercial product. There is no email delivery, payment gateway, or automated CV parsing beyond keyword extraction.
- Live Gulf scraping depends on an API key or scraping proxy, as explained above.
- SQLite is fine for a small single-instance deployment. For horizontal scaling, switch Prisma to PostgreSQL.
- Sample listings use reserved `.example` email addresses and are labelled as samples everywhere they appear.
