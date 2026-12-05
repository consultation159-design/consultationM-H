import type { Metadata } from "next";
import { prisma } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";
import { AccessRequestActions } from "@/components/admin/access-request-actions";
import { ConsultationReplyForm } from "@/components/admin/consultation-reply-form";
import { CompanyListActions } from "@/components/admin/company-list-actions";
import { Icon } from "@/components/icons";
import { formatDate } from "@/lib/utils";
import { SERVICE_LABELS, type ServiceKey } from "@/lib/constants";

export const metadata: Metadata = {
  title: "Requests",
};

export const revalidate = 0;

function SectionHeader({
  title,
  count,
  icon,
}: {
  title: string;
  count: number;
  icon: "unlock" | "shield-check" | "list";
}) {
  return (
    <div className="flex items-center justify-between border-b border-line px-5 py-4">
      <div className="flex items-center gap-2">
        <Icon name={icon} className="h-4 w-4 text-gold-deep" />
        <h2 className="text-sm font-semibold text-ink">{title}</h2>
        <span className="chip">{count} pending</span>
      </div>
    </div>
  );
}

export default async function AdminRequestsPage() {
  await requireAdmin();

  const [accessRequests, consultations, listRequests] = await Promise.all([
    prisma.accessRequest.findMany({
      orderBy: { createdAt: "desc" },
      take: 60,
      include: { user: { select: { name: true, email: true } } },
    }),
    prisma.consultationRequest.findMany({
      orderBy: { createdAt: "desc" },
      take: 60,
      include: { user: { select: { name: true, email: true } } },
    }),
    prisma.companyListRequest.findMany({
      orderBy: { createdAt: "desc" },
      take: 60,
      include: { user: { select: { name: true, email: true } } },
    }),
  ]);

  const pendingAccess = accessRequests.filter((r) => r.status === "PENDING");
  const pendingConsultations = consultations.filter((r) => r.status === "PENDING");
  const pendingLists = listRequests.filter((r) => r.status === "PENDING");

  return (
    <div className="space-y-6">
      <div>
        <span className="eyebrow">Admin panel</span>
        <h1 className="display mt-2 text-3xl text-ink">Requests</h1>
        <p className="mt-1 text-xs text-ink-soft">
          Approve access, answer offer verifications and attach hiring lists.
        </p>
      </div>

      {/* Access requests */}
      <section className="card overflow-hidden">
        <SectionHeader title="Europe service access" count={pendingAccess.length} icon="unlock" />
        {accessRequests.length === 0 ? (
          <p className="px-5 py-8 text-center text-xs text-ink-soft">No access requests.</p>
        ) : (
          <div className="divide-y divide-line">
            {accessRequests.map((request) => (
              <div key={request.id} className="flex flex-col gap-3 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="min-w-0">
                  <p className="text-sm font-medium text-ink">
                    {request.user.name}
                    <span className="ml-2 text-[0.65rem] font-normal text-ink-soft">
                      {request.user.email}
                    </span>
                  </p>
                  <p className="mt-0.5 text-xs text-ink-soft">
                    {SERVICE_LABELS[request.service as ServiceKey] ?? request.service} ·{" "}
                    {formatDate(request.createdAt)}
                  </p>
                </div>
                {request.status === "PENDING" ? (
                  <AccessRequestActions requestId={request.id} />
                ) : (
                  <span
                    className={`status-pill ${
                      request.status === "APPROVED" ? "status-approved" : "status-rejected"
                    }`}
                  >
                    {request.status === "APPROVED" ? "Approved" : "Rejected"}
                  </span>
                )}
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Consultations */}
      <section className="card overflow-hidden">
        <SectionHeader
          title="Offer verification consultations"
          count={pendingConsultations.length}
          icon="shield-check"
        />
        {consultations.length === 0 ? (
          <p className="px-5 py-8 text-center text-xs text-ink-soft">
            No consultation requests.
          </p>
        ) : (
          <div className="divide-y divide-line">
            {consultations.map((request) => (
              <div key={request.id} className="px-5 py-4">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="text-sm font-medium text-ink">
                      {request.offerTitle}
                      <span className="ml-2 text-[0.65rem] font-normal text-ink-soft">
                        {request.companyName} · {request.country}
                        {request.salary ? ` · ${request.salary}` : ""}
                      </span>
                    </p>
                    <p className="mt-0.5 text-xs text-ink-soft">
                      {request.user.name} · {request.user.email} ·{" "}
                      {formatDate(request.createdAt)}
                    </p>
                  </div>
                  <span
                    className={`status-pill ${
                      request.status === "ANSWERED"
                        ? "status-approved"
                        : request.status === "CLOSED"
                          ? "status-rejected"
                          : "status-pending"
                    }`}
                  >
                    {request.status === "ANSWERED"
                      ? "Answered"
                      : request.status === "CLOSED"
                        ? "Closed"
                        : "In review"}
                  </span>
                </div>

                <p className="mt-2 rounded-xl bg-sand/60 p-3 text-xs leading-relaxed text-ink-soft">
                  {request.questions}
                </p>

                {request.status === "PENDING" ? (
                  <ConsultationReplyForm requestId={request.id} />
                ) : (
                  request.adminReply && (
                    <div className="mt-3 rounded-xl border border-line p-3">
                      <p className="text-[0.62rem] font-semibold uppercase tracking-[0.16em] text-gold-deep">
                        Reply sent {request.repliedAt ? formatDate(request.repliedAt) : ""}
                      </p>
                      <p className="mt-1 whitespace-pre-line text-xs leading-relaxed text-ink">
                        {request.adminReply}
                      </p>
                    </div>
                  )
                )}
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Company lists */}
      <section className="card overflow-hidden">
        <SectionHeader title="Hiring company lists" count={pendingLists.length} icon="list" />
        {listRequests.length === 0 ? (
          <p className="px-5 py-8 text-center text-xs text-ink-soft">
            No company-list requests.
          </p>
        ) : (
          <div className="divide-y divide-line">
            {listRequests.map((request) => (
              <div key={request.id} className="px-5 py-4">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="text-sm font-medium text-ink">{request.user.name}</p>
                    <p className="mt-0.5 text-xs text-ink-soft">
                      {request.user.email} · {formatDate(request.createdAt)}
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
                  <p className="mt-2 rounded-xl bg-sand/60 p-3 text-xs leading-relaxed text-ink-soft">
                    {request.message}
                  </p>
                )}

                {request.status === "PENDING" ? (
                  <CompanyListActions requestId={request.id} />
                ) : (
                  <div className="mt-3 flex flex-wrap items-center gap-3 text-xs">
                    {request.adminNote && (
                      <span className="text-ink-soft">{request.adminNote}</span>
                    )}
                    {request.status === "APPROVED" && request.fileUrl && (
                      <a
                        href={request.fileUrl}
                        target="_blank"
                        className="btn btn-outline btn-sm"
                      >
                        <Icon name="download" className="h-3.5 w-3.5" />
                        Open attached list
                      </a>
                    )}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
