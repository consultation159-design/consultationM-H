import type { Metadata } from "next";
import { redirect } from "next/navigation";
import Link from "next/link";
import { getCurrentUser } from "@/lib/auth";
import { LoginForm } from "@/components/auth/login-form";
import { Icon } from "@/components/icons";

export const metadata: Metadata = {
  title: "Log in",
  description: "Log in to your Masar Careers profile.",
};

export default async function LoginPage() {
  const user = await getCurrentUser();
  if (user) redirect(user.role === "ADMIN" ? "/admin" : "/dashboard");

  return (
    <section className="container-page py-16 lg:py-24">
      <div className="mx-auto grid max-w-4xl gap-10 lg:grid-cols-[1.05fr_1fr]">
        <div>
          <span className="eyebrow">Welcome back</span>
          <h1 className="display mt-4 text-4xl text-ink">Log in to your profile</h1>
          <p className="mt-4 max-w-md text-sm leading-relaxed text-ink-soft">
            Pick up where you left off — your matches, your Europe services and
            your consultant replies are all in one place.
          </p>

          <div className="mt-8 space-y-3">
            {[
              "CV-based job matches for the Gulf and Europe",
              "Per-service access to the Europe guide",
              "Consultant replies and hiring lists",
            ].map((item) => (
              <div key={item} className="flex items-start gap-2.5 text-sm text-ink-soft">
                <Icon name="check-circle" className="mt-0.5 h-4 w-4 shrink-0 text-emerald" />
                {item}
              </div>
            ))}
          </div>

          <div className="mt-8 rounded-2xl border border-line bg-sand/60 p-4 text-xs leading-relaxed text-ink-soft">
            <span className="font-semibold text-ink">New to Masar?</span>{" "}
            <Link href="/signup" className="link-underline">
              Create a free profile
            </Link>{" "}
            and upload your CV — it takes about five minutes.
          </div>
        </div>

        <div className="card p-7 sm:p-8">
          <h2 className="text-lg font-semibold text-ink">Sign in</h2>
          <p className="mt-1 text-xs text-ink-soft">
            Use the email you registered with. Consultants use their username.
          </p>
          <div className="mt-6">
            <LoginForm />
          </div>
        </div>
      </div>
    </section>
  );
}
