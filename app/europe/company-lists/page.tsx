import type { Metadata } from "next";
import Link from "next/link";
import { prisma } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import { CompanyListForm } from "@/components/company-list-form";
import { LockedPanel } from "@/components/locked-panel";
import { Icon } from "@/components/icons";
import { formatDate } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Hiring company lists",
  description:
    "Request the full, updated list of European companies hiring in your field, prepared by Masar consultants.",
};

export const revalidate = 0;

export default async function CompanyListsPage() {
  const user = await requireUser();

  const access =
    user.role === "ADMIN"
      ? true
      : await prisma.serviceAccess.findUnique({
          where: { userId_service: { userId: user.id, service: "COMPANY_LISTS" } },
        });

  if (!access) {
    return (
      <LockedPanel
        service="COMPANY_LISTS"
        title="Unlock the hiring company lists"
        description="Request the full, updated list of companies currently hiring in your field. A consultant prepares the file and attaches it to your request."
      />
    );
  }

  const requests = await prisma.companyListRequest.findMany({
    where: { userId: user.id },
    orderBy: { createdAt: "desc" },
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
            <span className="text-gold-deep">Company lists</span>
          </div>
          <h1 className="display mt-4 text-4xl text-ink">
            The companies hiring now — in your field.
          </h1>
          <p className="mt-4 max-w-2xl text-sm leading-relaxed text-ink-soft">
            Tell us your occupation and target countries. The research team prepares
            a current list of employers actively hiring, with sector and location,
            and attaches the file to your request.
          </p>

          <div className="mt-6 flex flex-wrap items-center gap-2 text-xs text-ink-soft">
            <span className="status-pill status-approved">
              <Icon name="check-circle" className="h-3.5 w-3.5" />
              Unlocked for your account
            </span>
            <span>{requests.length} request{requests.length === 1 ? "" : "s"}</span>
          </div>
        </div>
      </section>

      <section className="container-page py-10 lg:py-14">
        <div className="grid gap-8 lg:grid-cols-[1.05fr_1fr]">
          <CompanyListForm />

          <div>
            <h2 className="text-base font-semibold text-ink">Your requests</h2>
            {requests.length === 0 ? (
              <div className="mt-4 rounded-3xl border border-dashed border-line bg-white p-8 text-center">
                <Icon name="list" className="mx-auto h-6 w-6 text-gold-deep" />
                <p className="mt-3 text-sm text-ink-soft">
                  No requests yet. The current list is prepared after you ask.
                </p>
              </div>
            ) : (
              <div className="mt-4 space-y-4">
                {requests.map((request) => (
                  <article key={request.id} className="card p-5">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <p className="text-sm font-semibold text-ink">
                          Hiring list request
                        </p>
                        <p className="mt-0.5 text-xs text-ink-soft">
                          Sent {formatDate(request.createdAt)}
                        </p>
                      </div>
                      <span
                        className={`status-pill ${
                          request.status === "APPROVED"
                            ? "status-approved"
                            : request.status === "REJECTED"
                              ? "status-rejected"
                              : "status-pending"
                        }`}
                      >
                        {request.status === "APPROVED"
                          ? "Ready"
                          : request.status === "REJECTED"
                            ? "Rejected"
                            : "In progress"}
                      </span>
                    </div>

                    {request.message && (
                      <p className="mt-3 text-xs leading-relaxed text-ink-soft">
                        {request.message}
                      </p>
                    )}

                    {request.adminNote && (
                      <p className="mt-2 text-xs text-ink-soft">{request.adminNote}</p>
                    )}

                    {request.status === "APPROVED" && request.fileUrl && (
                      <a
                        href={request.fileUrl}
                        className="btn btn-outline btn-sm mt-4 w-full"
                        download
                      >
                        <Icon name="download" className="h-4 w-4" />
                        Download the list
                      </a>
                    )}
                  </article>
                ))}
              </div>
            )}
          </div>
        </div>
      </section>
    </>
  );
}
