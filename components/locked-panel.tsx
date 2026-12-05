import { AccessRequestButton } from "@/components/access-request-button";
import { Icon } from "@/components/icons";
import type { Service } from "@prisma/client";

export function LockedPanel({
  service,
  title,
  description,
}: {
  service: Service;
  title: string;
  description: string;
}) {
  return (
    <section className="container-page py-16 lg:py-24">
      <div className="mx-auto max-w-2xl rounded-[2rem] border border-dashed border-gold/60 bg-white p-8 text-center sm:p-12">
        <span className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-gold-soft text-gold-deep">
          <Icon name="lock" className="h-6 w-6" />
        </span>
        <span className="eyebrow mt-5 block">Paid service</span>
        <h1 className="display mt-3 text-3xl text-ink">{title}</h1>
        <p className="mx-auto mt-4 max-w-md text-sm leading-relaxed text-ink-soft">
          {description}
        </p>

        <div className="mt-7 flex flex-col items-center gap-3">
          <AccessRequestButton
            service={service as "EUROPE_JOBS" | "CONSULTATION" | "COMPANY_LISTS" | "COURSE"}
            label="Request access to this service"
            className="btn btn-primary"
          />
          <p className="text-xs text-ink-soft/70">
            A consultant reviews requests and unlocks the service for your account.
          </p>
        </div>
      </div>
    </section>
  );
}
