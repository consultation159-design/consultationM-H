import cron from "node-cron";
import { runAllScrapers } from "./index";

let started = false;

/**
 * Starts the continuous job refresh. Safe to call multiple times.
 * Interval is controlled by SCRAPE_INTERVAL_HOURS (default 6, 0 disables).
 */
export function startScraperScheduler() {
  if (started) return;
  started = true;

  const hours = Number(process.env.SCRAPE_INTERVAL_HOURS ?? 6);
  if (!Number.isFinite(hours) || hours <= 0) {
    console.log("[scraper] scheduler disabled by SCRAPE_INTERVAL_HOURS");
    return;
  }

  const interval = Math.min(Math.max(Math.round(hours), 1), 23);
  const expression = `0 */${interval} * * *`;

  cron.validate(expression);
  cron.schedule(expression, () => {
    void runAllScrapers({ trigger: "scheduled" });
  });

  // Populate shortly after a fresh deploy instead of waiting for the first tick.
  if (process.env.SCRAPE_ON_STARTUP !== "0") {
    const timer = setTimeout(() => {
      void runAllScrapers({ trigger: "startup" });
    }, 60_000);
    if (typeof timer.unref === "function") timer.unref();
  }

  console.log(`[scraper] scheduler started (${expression})`);
}
