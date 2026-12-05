import type { Metadata } from "next";
import { prisma } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";
import { MaterialForm } from "@/components/admin/material-form";
import { MaterialDelete } from "@/components/admin/material-delete";
import { Icon, type IconName } from "@/components/icons";

export const metadata: Metadata = {
  title: "Course materials",
};

export const revalidate = 0;

const TYPE_ICON: Record<string, IconName> = {
  VIDEO: "play-circle",
  DOCUMENT: "file-text",
  ARTICLE: "book-open",
};

export default async function AdminMaterialsPage() {
  await requireAdmin();

  const materials = await prisma.courseMaterial.findMany({
    orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
  });

  return (
    <div className="space-y-6">
      <div>
        <span className="eyebrow">Admin panel</span>
        <h1 className="display mt-2 text-3xl text-ink">Course materials</h1>
        <p className="mt-1 text-xs text-ink-soft">
          {materials.length} lesson{materials.length === 1 ? "" : "s"} · shown in sort
          order. Files are only served to users with course access.
        </p>
      </div>

      <div className="grid gap-6 xl:grid-cols-[1.1fr_1fr]">
        <MaterialForm />

        <div className="card overflow-hidden">
          <div className="border-b border-line px-5 py-4">
            <h2 className="text-sm font-semibold text-ink">Published lessons</h2>
          </div>
          <div className="divide-y divide-line">
            {materials.length === 0 ? (
              <p className="px-5 py-10 text-center text-xs text-ink-soft">
                No materials yet. Upload the first lesson.
              </p>
            ) : (
              materials.map((material) => (
                <div key={material.id} className="flex items-start gap-3 px-5 py-4">
                  <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-sand text-gold-deep">
                    <Icon name={TYPE_ICON[material.type] ?? "file-text"} className="h-4 w-4" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium text-ink">
                      {material.title}
                    </p>
                    <p className="mt-0.5 line-clamp-2 text-[0.7rem] leading-relaxed text-ink-soft">
                      {material.description ?? "No description"}
                    </p>
                    <div className="mt-1.5 flex flex-wrap items-center gap-2 text-[0.65rem] text-ink-soft">
                      <span className="chip">
                        {material.type === "VIDEO"
                          ? "Video"
                          : material.type === "DOCUMENT"
                            ? "Document"
                            : "Written"}
                      </span>
                      <span>Sort {material.sortOrder}</span>
                      {material.durationMinutes ? <span>{material.durationMinutes} min</span> : null}
                      {material.fileUrl && (
                        <a
                          href={material.fileUrl}
                          target="_blank"
                          className="text-gold-deep hover:underline"
                        >
                          Open file
                        </a>
                      )}
                    </div>
                  </div>
                  <MaterialDelete id={material.id} title={material.title} />
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
