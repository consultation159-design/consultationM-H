import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Privacy policy",
  description: "How Masar Careers stores and uses your personal data.",
};

export default function PrivacyPage() {
  return (
    <section className="container-page max-w-3xl py-16 lg:py-24">
      <span className="eyebrow">Privacy</span>
      <h1 className="display mt-4 text-4xl text-ink">Privacy policy</h1>
      <p className="mt-4 text-sm leading-relaxed text-ink-soft">
        Masar Careers is a career consultancy for Egyptian professionals. This
        page explains what we store and why. It is written in plain language on
        purpose.
      </p>

      <div className="mt-10 space-y-8">
        {[
          {
            title: "What we collect",
            body: "When you create a profile we store your name, email address, age, passport number, phone number, city, nationality, current job title, years of experience, job preferences, your CV and any certificates you upload. We also store the messages you send through the consultation and company-list forms.",
          },
          {
            title: "Why we need it",
            body: "Your CV and preferences power the job matching. Your age, passport and nationality are used to check eligibility for specific work-permit routes and employer requirements. Consultation messages are used to verify job offers. We do not sell your data to third parties.",
          },
          {
            title: "Who can see it",
            body: "Your profile is visible to you and to the small admin team that operates the service. Employers never receive your profile from us unless you explicitly apply to them using the contact details on a listing. Uploaded files are served only after a login and access check.",
          },
          {
            title: "Job listings and third parties",
            body: "Job listings are collected from public sources and displayed with the contact details published in the original advertisement. Listings marked “Sample” are demonstration data. We are not responsible for the content of third-party sites linked from the board.",
          },
          {
            title: "Deleting your data",
            body: "You can ask us to delete your profile and uploaded documents at any time by contacting the admin team through the site. Deletion removes your account, CV, certificates and service history from the database.",
          },
        ].map((section) => (
          <div key={section.title}>
            <h2 className="text-lg font-semibold text-ink">{section.title}</h2>
            <p className="mt-2 text-sm leading-relaxed text-ink-soft">{section.body}</p>
          </div>
        ))}
      </div>

      <div className="mt-12 rounded-2xl bg-sand p-5 text-xs leading-relaxed text-ink-soft">
        Questions about your data?{" "}
        <Link href="/login" className="link-underline">
          Log in
        </Link>{" "}
        and use the consultation form, or contact the admin team.
      </div>
    </section>
  );
}
