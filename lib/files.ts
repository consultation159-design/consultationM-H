import fs from "fs/promises";
import path from "path";
import crypto from "crypto";

export const UPLOAD_DIR =
  process.env.UPLOAD_DIR || path.join(process.cwd(), "data", "uploads");

export const ALLOWED_EXTENSIONS = new Set([
  "pdf",
  "doc",
  "docx",
  "jpg",
  "jpeg",
  "png",
  "webp",
  "mp4",
  "webm",
  "mov",
  "m4v",
  "xlsx",
  "xls",
  "csv",
  "pptx",
  "ppt",
  "txt",
]);

export const MAX_CV_BYTES = 10 * 1024 * 1024;
export const MAX_CERT_BYTES = 10 * 1024 * 1024;
export const MAX_MATERIAL_BYTES = 300 * 1024 * 1024;
export const MAX_LIST_BYTES = 25 * 1024 * 1024;

export async function ensureUploadDir() {
  await fs.mkdir(UPLOAD_DIR, { recursive: true });
}

export function fileExtension(filename: string) {
  const ext = path.extname(filename).replace(".", "").toLowerCase();
  return ext;
}

export function safeFilename(filename: string) {
  return filename.replace(/[^a-zA-Z0-9._-]+/g, "_").slice(0, 120);
}

export async function saveBuffer(
  buffer: Buffer,
  originalName: string,
  prefix: string
) {
  await ensureUploadDir();
  const ext = fileExtension(originalName) || "bin";
  const unique = `${Date.now()}-${crypto.randomBytes(5).toString("hex")}`;
  const storedName = `${prefix}-${unique}.${ext}`;
  const absolutePath = path.join(UPLOAD_DIR, storedName);
  await fs.writeFile(absolutePath, buffer);
  return {
    storedName,
    absolutePath,
    publicPath: `/api/files/${storedName}`,
    size: buffer.length,
  };
}

export async function deleteStoredFile(storedName?: string | null) {
  if (!storedName) return;
  const name = storedName.startsWith("/api/files/")
    ? storedName.replace("/api/files/", "")
    : storedName;
  const full = path.join(/* turbopackIgnore: true */ UPLOAD_DIR, path.basename(name));
  try {
    await fs.unlink(full);
  } catch {
    // already gone
  }
}

export function fileUrlToName(url?: string | null) {
  if (!url) return null;
  return path.basename(url.split("?")[0]);
}
