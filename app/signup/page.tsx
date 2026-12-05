import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { SignupForm } from "@/components/auth/signup-form";
import { Icon } from "@/components/icons";

export const metadata: Metadata = {
  title: "Create your profile",
  description:
    "Create your free Masar Careers profile: upload your CV, choose target countries and get matched to Gulf and European jobs.",
};

export default async function SignupPage() {
  const user = await getCurrentUser();
  if (user) redirect(user.role === "ADMIN" ? "/admin" : "/dashboard");

  return (
    <section className="container-page py-14 lg:py-20">
      <div className="grid gap-10 lg:grid-cols-[1fr_20rem]">
        <div>
          <span className="eyebrow">Free profile</span>
          <h1 className="display mt-4 max-w-2xl text-4xl text-ink sm:text-[2.8rem]">
            Build the profile that opens doors.
          </h1>
          <p className="mt-4 max-w-2xl text-sm leading-relaxed text-ink-soft sm:text-base">
            Upload your CV once, tell us where you want to work, and Masar matches
            you to real vacancies. The Gulf board is free; Europe services are
            unlocked per account.
          </p>

          <div className="mt-10">
            <SignupForm />
          </div>
        </div>

        <aside className="lg:sticky lg:top-24 lg:self-start">
          <div className="card p-6">
            <h2 className="text-base font-semibold text-ink">What happens next</h2>
            <ol className="mt-4 space-y-4">
              {[
                "We parse your CV and extract the skills employers search for.",
                "Your matches appear on the Gulf board and in your dashboard.",
                "Request any Europe service when you need it — a consultant unlocks it for your account.",
              ].map((item, index) => (
                <li key={item} className="flex gap-3">
                  <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-gold-soft text-[0.65rem] font-bold text-gold-deep">
                    {index + 1}
                  </span>
                  <span className="text-xs leading-relaxed text-ink-soft">{item}</span>
                </li>
              ))}
            </ol>

            <div className="mt-6 flex items-start gap-2 rounded-xl bg-sand p-3.5 text-[0.7rem] leading-relaxed text-ink-soft">
              <Icon name="shield-check" className="mt-0.5 h-4 w-4 shrink-0 text-emerald" />
              Your passport number and documents are visible only to you and the
              admin team.
            </div>

            <p className="mt-5 text-center text-xs text-ink-soft">
              Already registered?{" "}
              <Link href="/login" className="link-underline">
                Log in
              </Link>
            </p>
          </div>
        </aside>
      </div>
    </section>
  );
}
