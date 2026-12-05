"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Logo } from "@/components/logo";
import { Icon } from "@/components/icons";

type HeaderUser = { name: string; role: "USER" | "ADMIN" } | null;

const NAV = [
  { href: "/gulf-jobs", label: "Gulf jobs" },
  { href: "/europe", label: "Europe guide" },
  { href: "/#how-it-works", label: "How it works" },
];

export function SiteHeader({ user }: { user: HeaderUser }) {
  const pathname = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);

  const isActive = (href: string) =>
    href === "/#how-it-works" ? false : pathname.startsWith(href);

  async function logout() {
    await fetch("/api/auth/logout", { method: "POST" });
    setOpen(false);
    router.push("/");
    router.refresh();
  }

  return (
    <header className="sticky top-0 z-50 border-b border-line/80 bg-cream/90 backdrop-blur-md">
      <div className="container-page flex h-[74px] items-center justify-between gap-6">
        <Logo />

        <nav className="hidden items-center gap-8 text-[0.84rem] font-medium text-ink-soft lg:flex">
          {NAV.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={`relative transition-colors hover:text-ink ${
                isActive(item.href) ? "text-ink" : ""
              }`}
            >
              {item.label}
              {isActive(item.href) && (
                <span className="absolute -bottom-2 left-0 right-0 mx-auto h-[2px] w-5 rounded-full bg-gold" />
              )}
            </Link>
          ))}
        </nav>

        <div className="hidden items-center gap-3 lg:flex">
          {user ? (
            <>
              {user.role === "ADMIN" && (
                <Link href="/admin" className="btn btn-outline btn-sm">
                  <Icon name="settings" className="h-4 w-4" />
                  Admin
                </Link>
              )}
              <Link href="/dashboard" className="btn btn-primary btn-sm">
                <Icon name="user" className="h-4 w-4" />
                {user.name.split(" ")[0]}
              </Link>
              <button
                onClick={logout}
                className="grid h-9 w-9 place-items-center rounded-full border border-line text-ink-soft transition-colors hover:border-ink hover:text-ink"
                aria-label="Log out"
                title="Log out"
              >
                <Icon name="log-out" className="h-4 w-4" />
              </button>
            </>
          ) : (
            <>
              <Link href="/login" className="text-[0.84rem] font-medium text-ink-soft hover:text-ink">
                Log in
              </Link>
              <Link href="/signup" className="btn btn-primary btn-sm">
                Create profile
                <Icon name="arrow-right" className="h-4 w-4" />
              </Link>
            </>
          )}
        </div>

        <button
          className="grid h-10 w-10 place-items-center rounded-full border border-line lg:hidden"
          onClick={() => setOpen((v) => !v)}
          aria-label="Toggle menu"
          aria-expanded={open}
        >
          <Icon name={open ? "x" : "menu"} className="h-5 w-5" />
        </button>
      </div>

      {open && (
        <div className="border-t border-line bg-cream lg:hidden">
          <nav className="container-page flex flex-col gap-1 py-4">
            {NAV.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setOpen(false)}
                className="rounded-xl px-3 py-3 text-sm font-medium text-ink-soft hover:bg-sand hover:text-ink"
              >
                {item.label}
              </Link>
            ))}
            {user ? (
              <>
                <Link
                  href={user.role === "ADMIN" ? "/admin" : "/dashboard"}
                  onClick={() => setOpen(false)}
                  className="rounded-xl px-3 py-3 text-sm font-medium text-ink-soft hover:bg-sand hover:text-ink"
                >
                  {user.role === "ADMIN" ? "Admin dashboard" : "My dashboard"}
                </Link>
                <button
                  onClick={logout}
                  className="flex items-center gap-2 rounded-xl px-3 py-3 text-left text-sm font-medium text-danger hover:bg-red-50"
                >
                  <Icon name="log-out" className="h-4 w-4" />
                  Log out
                </button>
              </>
            ) : (
              <div className="mt-2 flex gap-2 px-3 pb-2">
                <Link href="/login" className="btn btn-outline btn-sm flex-1">
                  Log in
                </Link>
                <Link href="/signup" className="btn btn-primary btn-sm flex-1">
                  Create profile
                </Link>
              </div>
            )}
          </nav>
        </div>
      )}
    </header>
  );
}
