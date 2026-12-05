import { createRequire } from "module";
import { SKILL_TAXONOMY } from "@/lib/constants";

const nodeRequire = createRequire(import.meta.url);

/**
 * Extracts plain text from an uploaded CV (PDF / DOCX / TXT).
 * Falls back to an empty string on unsupported or corrupted files.
 */
export async function extractCvText(
  buffer: Buffer,
  filename: string
): Promise<string> {
  const ext = filename.split(".").pop()?.toLowerCase() ?? "";
  try {
    if (ext === "pdf") {
      // unpdf is a serverless-friendly PDF text extractor built on pdf.js.
      const { extractText } = await import("unpdf");
      const { text } = await extractText(new Uint8Array(buffer), { mergePages: true });
      return String(text ?? "").slice(0, 30000);
    }
    if (ext === "docx" || ext === "doc") {
      const mammoth = nodeRequire("mammoth");
      const result = await mammoth.extractRawText({ buffer });
      return String(result.value ?? "").slice(0, 30000);
    }
    if (ext === "txt") {
      return buffer.toString("utf8").slice(0, 30000);
    }
  } catch (error) {
    console.error("CV text extraction failed:", error);
  }
  return "";
}

function escapeRegExp(value: string) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

export function extractSkills(text: string): string[] {
  const haystack = ` ${text.toLowerCase()} `;
  const found: string[] = [];

  for (const skill of SKILL_TAXONOMY) {
    const needle = skill.toLowerCase();
    if (needle.length <= 3) {
      const re = new RegExp(`(^|[^a-z0-9])${escapeRegExp(needle)}([^a-z0-9]|$)`, "i");
      if (re.test(haystack)) found.push(skill);
    } else if (haystack.includes(needle)) {
      found.push(skill);
    }
  }

  // Deduplicate near-identical entries (e.g. "accounting" vs "accountant").
  return Array.from(new Set(found)).slice(0, 40);
}

export function detectExperienceYears(text: string): number | null {
  const matches = Array.from(
    text.matchAll(/(\d{1,2})\+?\s*(?:years?|yrs?)\s*(?:of\s*)?(?:experience|exp)?/gi)
  );
  const years = matches
    .map((m) => Number(m[1]))
    .filter((n) => Number.isFinite(n) && n > 0 && n < 50);
  if (!years.length) return null;
  return Math.max(...years);
}
