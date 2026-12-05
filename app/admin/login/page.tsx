import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { AdminLoginForm } from "@/components/admin/admin-login-form";
import { Icon } from "@/components/icons";

export const metadata: Metadata = {
  title: "Consultant login",
  description: "Consultant access to the Masar Careers admin panel.",
};

export default async function AdminLoginPage() {
  const user = await getCurrentUser();
  if (user?.role === "ADMIN") redirect("/admin");

  return (
    <section className="container-page py-16 lg:py-24">
      <div className="mx-auto grid max-w-4xl gap-10 lg:grid-cols-[1fr_1fr]">
        <div>
          <span className="eyebrow">Consultants only</span>
          <h1 className="display mt-4 text-4xl text-ink">Consultant panel</h1>
          <p className="mt-4 max-w-md text-sm leading-relaxed text-ink-soft">
            Review profiles, unlock Europe services per user, reply to offer
            consultations, upload course materials and manage job listings.
          </p>

          <div className="mt-8 space-y-3">
            {[
              "Grant or revoke access per service and per user",
              "Reply to offer-verification requests",
              "Upload course videos and documents",
              "Run the job scraper and review its logs",
            ].map((item) => (
              <div key={item} className="flex items-start gap-2.5 text-sm text-ink-soft">
                <Icon name="check-circle" className="mt-0.5 h-4 w-4 shrink-0 text-emerald" />
                {item}
              </div>
            ))}
          </div>

          <Link
            href="/"
            className="mt-8 inline-flex items-center gap-2 text-xs font-medium text-ink-soft hover:text-ink"
          >
            <Icon name="arrow-left" className="h-4 w-4" />
            Back to the website
          </Link>
        </div>

        <div className="card p-7 sm:p-8">
          <h2 className="text-lg font-semibold text-ink">Sign in</h2>
          <p className="mt-1 text-xs text-ink-soft">
            Use the consultant username provided by the team.
          </p>
          <div className="mt-6">
            <AdminLoginForm />
          </div>
        </div>
      </div>
    </section>
  );
}
