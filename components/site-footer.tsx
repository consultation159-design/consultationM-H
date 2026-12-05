import Link from "next/link";
import { Logo } from "@/components/logo";
import { Icon } from "@/components/icons";

export function SiteFooter() {
  const year = new Date().getFullYear();

  return (
    <footer className="mt-24 bg-ink-deep text-sand/70">
      <div className="container-page grid gap-12 py-16 md:grid-cols-2 lg:grid-cols-[1.5fr_1fr_1fr_1fr]">
        <div className="max-w-sm">
          <Logo dark />
          <p className="mt-5 text-sm leading-relaxed text-sand/60">
            A career consultancy for Egyptian professionals. We match your CV to
            live Gulf vacancies and give you a guided, verified route into Europe.
          </p>
          <div className="mt-6 flex items-center gap-2 text-xs text-sand/50">
            <Icon name="map-pin" className="h-4 w-4 text-gold" />
            Cairo, Egypt · serving all governorates
          </div>
        </div>

        <div>
          <h3 className="text-xs font-semibold uppercase tracking-[0.2em] text-gold">
            Opportunities
          </h3>
          <ul className="mt-4 space-y-2.5 text-sm">
            <li><Link href="/gulf-jobs" className="hover:text-white">Gulf job board</Link></li>
            <li><Link href="/europe" className="hover:text-white">Europe guide</Link></li>
            <li><Link href="/#how-it-works" className="hover:text-white">How it works</Link></li>
          </ul>
        </div>

        <div>
          <h3 className="text-xs font-semibold uppercase tracking-[0.2em] text-gold">
            Europe services
          </h3>
          <ul className="mt-4 space-y-2.5 text-sm">
            <li><Link href="/europe/jobs" className="hover:text-white">Jobs by country</Link></li>
            <li><Link href="/europe/consultation" className="hover:text-white">Offer verification</Link></li>
            <li><Link href="/europe/company-lists" className="hover:text-white">Hiring lists</Link></li>
            <li><Link href="/europe/course" className="hover:text-white">Job-search course</Link></li>
          </ul>
        </div>

        <div>
          <h3 className="text-xs font-semibold uppercase tracking-[0.2em] text-gold">
            Account
          </h3>
          <ul className="mt-4 space-y-2.5 text-sm">
            <li><Link href="/signup" className="hover:text-white">Create profile</Link></li>
            <li><Link href="/login" className="hover:text-white">Log in</Link></li>
            <li><Link href="/admin/login" className="hover:text-white">Consultant login</Link></li>
          </ul>
        </div>
      </div>

      <div className="border-t border-white/10">
        <div className="container-page flex flex-col gap-2 py-6 text-[0.72rem] text-sand/45 md:flex-row md:items-center md:justify-between">
          <p>© {year} Masar Careers. All rights reserved.</p>
          <p>
            Listings marked “Sample” are demonstration data. Live vacancies refresh
            automatically from public sources.
          </p>
        </div>
      </div>
    </footer>
  );
}
