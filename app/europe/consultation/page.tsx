import type { Metadata } from "next";
import Link from "next/link";
import { prisma } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import { ConsultationForm } from "@/components/consultation-form";
import { LockedPanel } from "@/components/locked-panel";
import { Icon } from "@/components/icons";
import { formatDate } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Offer verification consultation",
  description:
    "Already have a European job offer? Send the details to Masar consultants and get the employer, contract and permit route verified.",
};

export const revalidate = 0;

export default async function ConsultationPage() {
  const user = await requireUser();

  const access =
    user.role === "ADMIN"
      ? true
      : await prisma.serviceAccess.findUnique({
          where: { userId_service: { userId: user.id, service: "CONSULTATION" } },
        });

  if (!access) {
    return (
      <LockedPanel
        service="CONSULTATION"
        title="Unlock offer verification"
        description="Send the offer you already have and a consultant will verify the employer, the contract terms and the permit route before you commit. Access is granted per account."
      />
    );
  }

  const requests = await prisma.consultationRequest.findMany({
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
            <span className="text-gold-deep">Consultation</span>
          </div>
          <h1 className="display mt-4 text-4xl text-ink">
            Already have an offer? Verify it first.
          </h1>
          <p className="mt-4 max-w-2xl text-sm leading-relaxed text-ink-soft">
            Send the employer name, title, country and the exact clauses you are
            unsure about. A consultant reviews the employer, the contract and the
            permit route, then replies in your dashboard.
          </p>

          <div className="mt-6 flex flex-wrap items-center gap-2 text-xs text-ink-soft">
            <span className="status-pill status-approved">
              <Icon name="check-circle" className="h-3.5 w-3.5" />
              Unlocked for your account
            </span>
            <span>{requests.length} request{requests.length === 1 ? "" : "s"} submitted</span>
          </div>
        </div>
      </section>

      <section className="container-page py-10 lg:py-14">
        <div className="grid gap-8 lg:grid-cols-[1.05fr_1fr]">
          <ConsultationForm />

          <div>
            <h2 className="text-base font-semibold text-ink">Your requests</h2>
            {requests.length === 0 ? (
              <div className="mt-4 rounded-3xl border border-dashed border-line bg-white p-8 text-center">
                <Icon name="send" className="mx-auto h-6 w-6 text-gold-deep" />
                <p className="mt-3 text-sm text-ink-soft">
                  Nothing here yet. Submit an offer and the reply will appear here.
                </p>
              </div>
            ) : (
              <div className="mt-4 space-y-4">
                {requests.map((request) => (
                  <article key={request.id} className="card p-5">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <p className="text-sm font-semibold text-ink">
                          {request.offerTitle}
                        </p>
                        <p className="mt-0.5 text-xs text-ink-soft">
                          {request.companyName} · {request.country}
                          {request.salary ? ` · ${request.salary}` : ""}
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

                    <p className="mt-3 text-xs leading-relaxed text-ink-soft">
                      {request.questions}
                    </p>

                    {request.adminReply && (
                      <div className="mt-3 rounded-xl bg-sand/70 p-3.5">
                        <p className="text-[0.62rem] font-semibold uppercase tracking-[0.16em] text-gold-deep">
                          Consultant reply
                        </p>
                        <p className="mt-1.5 whitespace-pre-line text-xs leading-relaxed text-ink">
                          {request.adminReply}
                        </p>
                      </div>
                    )}

                    <p className="mt-3 text-[0.65rem] text-ink-soft/60">
                      Sent {formatDate(request.createdAt)}
                      {request.repliedAt ? ` · replied ${formatDate(request.repliedAt)}` : ""}
                    </p>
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
