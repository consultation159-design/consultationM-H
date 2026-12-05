import { createReadStream } from "fs";
import { promises as fs } from "fs";
import path from "path";
import { Readable } from "stream";
import { prisma } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import { UPLOAD_DIR } from "@/lib/files";

const MIME: Record<string, string> = {
  pdf: "application/pdf",
  doc: "application/msword",
  docx: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  xls: "application/vnd.ms-excel",
  xlsx: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  ppt: "application/vnd.ms-powerpoint",
  pptx: "application/vnd.openxmlformats-officedocument.presentationml.presentation",
  csv: "text/csv",
  txt: "text/plain",
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
  png: "image/png",
  webp: "image/webp",
  mp4: "video/mp4",
  webm: "video/webm",
  mov: "video/quicktime",
  m4v: "video/mp4",
};

const INLINE = new Set(["pdf", "jpg", "jpeg", "png", "webp", "mp4", "webm", "mov", "m4v", "txt"]);

async function canRead(stored: string, userId?: string, role?: string) {
  if (role === "ADMIN") return true;
  if (!userId) return false;

  if (stored.startsWith("course-")) {
    const access = await prisma.serviceAccess.findUnique({
      where: { userId_service: { userId, service: "COURSE" } },
    });
    return !!access;
  }

  if (stored.startsWith("list-")) {
    const request = await prisma.companyListRequest.findFirst({
      where: { userId, fileUrl: { contains: stored } },
    });
    return !!request;
  }

  if (stored.startsWith("cv-") || stored.startsWith("cert-")) {
    const owner = await prisma.user.findFirst({
      where: {
        id: userId,
        OR: [{ cvPath: { contains: stored } }, { certificates: { contains: stored } }],
      },
      select: { id: true },
    });
    return !!owner;
  }

  return false;
}

export async function GET(
  request: Request,
  { params }: { params: Promise<{ path: string[] }> }
) {
  const { path: segments } = await params;
  const stored = path.basename(segments.join("/"));
  if (!stored || stored.startsWith(".")) {
    return new Response("Not found", { status: 404 });
  }

  const user = await getCurrentUser();
  const allowed = await canRead(stored, user?.id, user?.role);
  if (!allowed) {
    return new Response("Unauthorized", { status: 401 });
  }

  const absolute = path.join(UPLOAD_DIR, stored);
  let stat;
  try {
    stat = await fs.stat(absolute);
  } catch {
    return new Response("Not found", { status: 404 });
  }
  if (!stat.isFile()) {
    return new Response("Not found", { status: 404 });
  }

  const ext = path.extname(stored).slice(1).toLowerCase();
  const type = MIME[ext] ?? "application/octet-stream";

  const headers = new Headers({
    "Content-Type": type,
    "Accept-Ranges": "bytes",
    "Cache-Control": "private, max-age=3600",
    "X-Content-Type-Options": "nosniff",
    "Content-Disposition": `${INLINE.has(ext) ? "inline" : "attachment"}; filename="${stored}"`,
  });

  const range = request.headers.get("range");

  if (range) {
    const match = /bytes=(\d*)-(\d*)/.exec(range);
    if (match) {
      let start = match[1] ? Number(match[1]) : 0;
      let end = match[2] ? Number(match[2]) : stat.size - 1;
      if (!Number.isFinite(start)) start = 0;
      if (!Number.isFinite(end) || end >= stat.size) end = stat.size - 1;
      if (start > end || start >= stat.size) {
        return new Response("Range not satisfiable", {
          status: 416,
          headers: { "Content-Range": `bytes */${stat.size}` },
        });
      }

      headers.set("Content-Range", `bytes ${start}-${end}/${stat.size}`);
      headers.set("Content-Length", String(end - start + 1));

      const stream = createReadStream(absolute, { start, end });
      return new Response(Readable.toWeb(stream) as unknown as ReadableStream, {
        status: 206,
        headers,
      });
    }
  }

  headers.set("Content-Length", String(stat.size));
  const stream = createReadStream(absolute);
  return new Response(Readable.toWeb(stream) as unknown as ReadableStream, { headers });
}
