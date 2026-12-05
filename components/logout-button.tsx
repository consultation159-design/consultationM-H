"use client";

import { useRouter } from "next/navigation";
import { Icon } from "@/components/icons";

export function LogoutButton({
  className = "btn btn-outline btn-sm w-full",
  children = "Log out",
}: {
  className?: string;
  children?: React.ReactNode;
}) {
  const router = useRouter();

  async function logout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/");
    router.refresh();
  }

  return (
    <button type="button" onClick={logout} className={className}>
      <Icon name="log-out" className="h-4 w-4" />
      {children}
    </button>
  );
}
