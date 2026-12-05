import { NextResponse } from "next/server";
import { getAdminUser } from "@/lib/auth";
import { runAllScrapers } from "@/lib/scraper";

export async function POST() {
  const admin = await getAdminUser();
  if (!admin) {
    return NextResponse.json({ ok: false, error: "Admin access required." }, { status: 401 });
  }

  try {
    const results = await runAllScrapers({ trigger: "manual" });
    return NextResponse.json({ ok: true, results });
  } catch (error) {
    console.error("Manual scrape failed:", error);
    return NextResponse.json(
      { ok: false, error: "Scrape failed. Check the scraper logs." },
      { status: 500 }
    );
  }
}
