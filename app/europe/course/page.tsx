import type { Metadata } from "next";
import Link from "next/link";
import { prisma } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import { LockedPanel } from "@/components/locked-panel";
import { Icon } from "@/components/icons";
import type { CourseMaterial } from "@prisma/client";

export const metadata: Metadata = {
  title: "Europe job-search course",
  description:
    "Video lessons and documents that teach Egyptian professionals how to find a job in Europe independently.",
};

export const revalidate = 0;

function toEmbedUrl(url: string): string | null {
  const match = url.match(
    /(?:youtube\.com\/(?:watch\?v=|embed\/)|youtu\.be\/)([\w-]{6,})/
  );
  return match ? `https://www.youtube.com/embed/${match[1]}` : null;
}

function LessonContent({ material }: { material: CourseMaterial }) {
  if (material.type === "VIDEO") {
    if (material.fileUrl) {
      return (
        <video
          controls
          preload="metadata"
          className="aspect-video w-full rounded-2xl bg-black"
          src={material.fileUrl}
        >
          Your browser does not support the video tag.
        </video>
      );
    }
    if (material.externalUrl) {
      const embed = toEmbedUrl(material.externalUrl);
      if (embed) {
        return (
          <div className="aspect-video w-full overflow-hidden rounded-2xl bg-black">
            <iframe
              src={embed}
              title={material.title}
              className="h-full w-full"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
            />
          </div>
        );
      }
      return (
        <a href={material.externalUrl} target="_blank" rel="noopener noreferrer" className="btn btn-primary">
          <Icon name="external-link" className="h-4 w-4" />
          Open the video lesson
        </a>
      );
    }
    return null;
  }

  if (material.type === "DOCUMENT") {
    return (
      <div className="flex flex-col gap-4 rounded-2xl border border-line bg-sand/50 p-5 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <span className="grid h-11 w-11 place-items-center rounded-xl bg-white text-gold-deep border border-line">
            <Icon name="file-text" className="h-5 w-5" />
          </span>
          <div>
            <p className="text-sm font-semibold text-ink">{material.title}</p>
            <p className="text-xs text-ink-soft">Document · download and keep</p>
          </div>
        </div>
        {material.fileUrl && (
          <a href={material.fileUrl} download className="btn btn-outline btn-sm">
            <Icon name="download" className="h-4 w-4" />
            Download
          </a>
        )}
      </div>
    );
  }

  return (
    <div className="rounded-2xl border border-line bg-white p-6 sm:p-8">
      {material.body && (
        <div className="whitespace-pre-line text-sm leading-relaxed text-ink-soft">
          {material.body}
        </div>
      )}
      {material.externalUrl && (
        <a
          href={material.externalUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="btn btn-outline btn-sm mt-5"
        >
          <Icon name="external-link" className="h-4 w-4" />
          Open linked resource
        </a>
      )}
    </div>
  );
}

export default async function CoursePage() {
  const user = await requireUser();

  const access =
    user.role === "ADMIN"
      ? true
      : await prisma.serviceAccess.findUnique({
          where: { userId_service: { userId: user.id, service: "COURSE" } },
        });

  if (!access) {
    return (
      <LockedPanel
        service="COURSE"
        title="Unlock the Europe job-search course"
        description="Video lessons and documents that teach the whole route: shortage occupations, paperwork, recognition of qualifications, reading job ads and visa steps. Request access to start learning."
      />
    );
  }

  const materials = await prisma.courseMaterial.findMany({
    orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
  });

  return (
    <>
      <section className="border-b border-line bg-sand/70">
        <div className="container-page py-12 lg:py-16">
          <div className="flex items-center gap-2 text-[0.7rem] font-medium uppercase tracking-[0.14em] text-ink-soft">
            <Link href="/europe" className="hover:text-ink">
              Europe guide
            </Link>
            <Icon name="arrow-right" className="h-3 w-3" />
            <span className="text-gold-deep">Course</span>
          </div>
          <h1 className="display mt-4 max-w-3xl text-4xl leading-tight text-ink">
            Your Course to Find a Job in Europe on Your Own
          </h1>
          <p className="mt-4 max-w-2xl text-sm leading-relaxed text-ink-soft">
            Work through the lessons in order. Each one ends with something you can
            do the same week — a document to prepare, a list to build, or a
            question to ask an employer.
          </p>

          <div className="mt-6 flex flex-wrap items-center gap-2 text-xs text-ink-soft">
            <span className="status-pill status-approved">
              <Icon name="check-circle" className="h-3.5 w-3.5" />
              Unlocked for your account
            </span>
            <span>{materials.length} lesson{materials.length === 1 ? "" : "s"}</span>
          </div>
        </div>
      </section>

      <section className="container-page py-10 lg:py-14">
        {materials.length === 0 ? (
          <div className="mx-auto max-w-2xl rounded-3xl border border-dashed border-line bg-white p-12 text-center">
            <Icon name="play-circle" className="mx-auto h-8 w-8 text-gold-deep" />
            <h2 className="mt-4 text-lg font-semibold text-ink">Materials are being prepared</h2>
            <p className="mt-2 text-sm leading-relaxed text-ink-soft">
              The admin team uploads video lessons and documents here. Check back
              shortly.
            </p>
          </div>
        ) : (
          <div className="grid gap-10 lg:grid-cols-[17rem_1fr]">
            <aside className="lg:sticky lg:top-24 lg:self-start">
              <p className="text-[0.65rem] font-semibold uppercase tracking-[0.18em] text-ink-soft">
                Course contents
              </p>
              <ol className="mt-4 space-y-1">
                {materials.map((material, index) => (
                  <li key={material.id}>
                    <a
                      href={`#lesson-${material.id}`}
                      className="flex items-start gap-2.5 rounded-xl px-3 py-2.5 text-xs leading-relaxed text-ink-soft transition-colors hover:bg-sand hover:text-ink"
                    >
                      <span className="display text-base text-gold-deep">
                        {String(index + 1).padStart(2, "0")}
                      </span>
                      <span className="pt-0.5">{material.title}</span>
                    </a>
                  </li>
                ))}
              </ol>
            </aside>

            <div className="max-w-3xl space-y-10">
              {materials.map((material, index) => (
                <article
                  key={material.id}
                  id={`lesson-${material.id}`}
                  className="scroll-mt-28"
                >
                  <div className="flex items-center gap-2 text-[0.65rem] font-semibold uppercase tracking-[0.16em] text-gold-deep">
                    <Icon
                      name={
                        material.type === "VIDEO"
                          ? "play-circle"
                          : material.type === "DOCUMENT"
                            ? "file-text"
                            : "book-open"
                      }
                      className="h-4 w-4"
                    />
                    Lesson {String(index + 1).padStart(2, "0")} ·{" "}
                    {material.type === "VIDEO"
                      ? "Video"
                      : material.type === "DOCUMENT"
                        ? "Document"
                        : "Reading"}
                    {material.durationMinutes ? ` · ${material.durationMinutes} min` : ""}
                  </div>
                  <h2 className="mt-3 text-2xl font-semibold text-ink">
                    {material.title}
                  </h2>
                  {material.description && (
                    <p className="mt-2 max-w-2xl text-sm leading-relaxed text-ink-soft">
                      {material.description}
                    </p>
                  )}
                  <div className="mt-5">
                    <LessonContent material={material} />
                  </div>
                </article>
              ))}
            </div>
          </div>
        )}
      </section>
    </>
  );
}
