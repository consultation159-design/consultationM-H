import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getAdminUser } from "@/lib/auth";
import {
  MAX_LIST_BYTES,
  fileExtension,
  saveBuffer,
} from "@/lib/files";

const ALLOWED = new Set(["pdf", "xlsx", "xls", "csv", "docx", "doc"]);

export async function POST(request: Request) {
  const admin = await getAdminUser();
  if (!admin) {
    return NextResponse.json({ ok: false, error: "Admin access required." }, { status: 401 });
  }

  try {
    const form = await request.formData();
    const id = String(form.get("id") ?? "");
    const action = String(form.get("action") ?? "");
    const note = String(form.get("note") ?? "");
    const file = form.get("file");

    const existing = await prisma.companyListRequest.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json({ ok: false, error: "Request not found." }, { status: 404 });
    }

    if (action === "reject") {
      await prisma.companyListRequest.update({
        where: { id },
        data: { status: "REJECTED", adminNote: note || null },
      });
      return NextResponse.json({ ok: true });
    }

    let fileUrl = existing.fileUrl;

    if (file instanceof File && file.size > 0) {
      if (file.size > MAX_LIST_BYTES) {
        return NextResponse.json(
          { ok: false, error: "List file must be smaller than 25 MB." },
          { status: 400 }
        );
      }
      const ext = fileExtension(file.name);
      if (!ALLOWED.has(ext)) {
        return NextResponse.json(
          { ok: false, error: "Upload the list as PDF, Excel, CSV or Word." },
          { status: 400 }
        );
      }
      const buffer = Buffer.from(await file.arrayBuffer());
      const saved = await saveBuffer(buffer, file.name, "list");
      fileUrl = saved.publicPath;
    }

    if (!fileUrl) {
      return NextResponse.json(
        { ok: false, error: "Attach the company list file before approving." },
        { status: 400 }
      );
    }

    await prisma.companyListRequest.update({
      where: { id },
      data: { status: "APPROVED", fileUrl, adminNote: note || null },
    });

    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("Company list update failed:", error);
    return NextResponse.json(
      { ok: false, error: "Could not update the request." },
      { status: 500 }
    );
  }
}
