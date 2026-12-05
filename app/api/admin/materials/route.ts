import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getAdminUser } from "@/lib/auth";
import {
  MAX_MATERIAL_BYTES,
  fileExtension,
  saveBuffer,
  deleteStoredFile,
  fileUrlToName,
} from "@/lib/files";
import type { MaterialType } from "@prisma/client";

const VIDEO_EXT = new Set(["mp4", "webm", "mov", "m4v"]);
const DOC_EXT = new Set(["pdf", "docx", "doc", "xlsx", "xls", "pptx", "ppt", "csv", "txt"]);

export async function POST(request: Request) {
  const admin = await getAdminUser();
  if (!admin) {
    return NextResponse.json({ ok: false, error: "Admin access required." }, { status: 401 });
  }

  try {
    const form = await request.formData();
    const title = String(form.get("title") ?? "").trim();
    const description = String(form.get("description") ?? "").trim();
    const type = String(form.get("type") ?? "VIDEO") as MaterialType;
    const externalUrl = String(form.get("externalUrl") ?? "").trim();
    const body = String(form.get("body") ?? "").trim();
    const durationMinutes = Number(form.get("durationMinutes") ?? 0) || 0;
    const sortOrder = Number(form.get("sortOrder") ?? 0) || 0;
    const file = form.get("file");

    if (!title) {
      return NextResponse.json({ ok: false, error: "Give the material a title." }, { status: 400 });
    }

    let fileUrl: string | null = null;

    if (file instanceof File && file.size > 0) {
      if (file.size > MAX_MATERIAL_BYTES) {
        return NextResponse.json(
          { ok: false, error: "File must be smaller than 300 MB." },
          { status: 400 }
        );
      }
      const ext = fileExtension(file.name);
      const allowed = type === "VIDEO" ? VIDEO_EXT : DOC_EXT;
      if (!allowed.has(ext)) {
        return NextResponse.json(
          { ok: false, error: "That file type is not supported for this material." },
          { status: 400 }
        );
      }
      const buffer = Buffer.from(await file.arrayBuffer());
      const saved = await saveBuffer(buffer, file.name, "course");
      fileUrl = saved.publicPath;
    }

    if (type === "VIDEO" && !fileUrl && !externalUrl) {
      return NextResponse.json(
        { ok: false, error: "Upload a video or add an external video URL." },
        { status: 400 }
      );
    }
    if (type === "DOCUMENT" && !fileUrl) {
      return NextResponse.json(
        { ok: false, error: "Upload a document for this material." },
        { status: 400 }
      );
    }
    if (type === "ARTICLE" && !body && !externalUrl) {
      return NextResponse.json(
        { ok: false, error: "Add the article text or a link." },
        { status: 400 }
      );
    }

    const material = await prisma.courseMaterial.create({
      data: {
        title,
        description: description || null,
        type,
        fileUrl,
        externalUrl: externalUrl || null,
        body: body || null,
        durationMinutes: durationMinutes || null,
        sortOrder,
      },
    });

    return NextResponse.json({ ok: true, id: material.id });
  } catch (error) {
    console.error("Material upload failed:", error);
    return NextResponse.json(
      { ok: false, error: "Could not save the material." },
      { status: 500 }
    );
  }
}

export async function DELETE(request: Request) {
  const admin = await getAdminUser();
  if (!admin) {
    return NextResponse.json({ ok: false, error: "Admin access required." }, { status: 401 });
  }

  const id = new URL(request.url).searchParams.get("id");
  if (!id) {
    return NextResponse.json({ ok: false, error: "Missing id." }, { status: 400 });
  }

  const material = await prisma.courseMaterial.findUnique({ where: { id } });
  if (!material) {
    return NextResponse.json({ ok: false, error: "Material not found." }, { status: 404 });
  }

  await prisma.courseMaterial.delete({ where: { id } });
  await deleteStoredFile(fileUrlToName(material.fileUrl));

  return NextResponse.json({ ok: true });
}
