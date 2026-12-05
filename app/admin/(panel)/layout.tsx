import Link from "next/link";
import { getCurrentUser } from "@/lib/auth";
import { LogoutButton } from "@/components/logout-button";
import { Icon, type IconName } from "@/components/icons";

const NAV: { href: string; label: string; icon: IconName }[] = [
  { href: "/admin", label: "Overview", icon: "chart" },
  { href: "/admin/users", label: "Users & access", icon: "users" },
  { href: "/admin/requests", label: "Requests", icon: "send" },
  { href: "/admin/materials", label: "Course materials", icon: "play-circle" },
  { href: "/admin/jobs", label: "Job listings", icon: "briefcase" },
  { href: "/admin/scraper", label: "Scraper", icon: "database" },
];

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const admin = await getCurrentUser();

  return (
    <div className="bg-sand/40">
      <div className="container-page py-8 lg:py-10">
        <div className="grid gap-6 lg:grid-cols-[16rem_1fr]">
          <aside className="card h-fit p-4 lg:sticky lg:top-24">
            <div className="border-b border-line px-2 pb-3">
              <p className="text-[0.6rem] font-semibold uppercase tracking-[0.2em] text-gold-deep">
                Consultant panel
              </p>
              <p className="mt-1 truncate text-sm font-semibold text-ink">
                {admin?.name ?? "Admin"}
              </p>
            </div>

            <nav className="mt-3 flex gap-1 overflow-x-auto lg:flex-col">
              {NAV.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className="flex shrink-0 items-center gap-2.5 rounded-xl px-3 py-2.5 text-xs font-medium text-ink-soft transition-colors hover:bg-sand hover:text-ink"
                >
                  <Icon name={item.icon} className="h-4 w-4" />
                  {item.label}
                </Link>
              ))}
            </nav>

            <div className="mt-3 border-t border-line pt-3">
              <LogoutButton />
              <Link
                href="/"
                className="mt-2 flex items-center gap-2 px-3 py-2 text-[0.7rem] text-ink-soft hover:text-ink"
              >
                <Icon name="arrow-left" className="h-3.5 w-3.5" />
                Back to site
              </Link>
            </div>
          </aside>

          <div className="min-w-0">{children}</div>
        </div>
      </div>
    </div>
  );
}
