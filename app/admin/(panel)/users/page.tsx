import type { Metadata } from "next";
import { prisma } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";
import { AccessToggles } from "@/components/admin/access-toggles";
import { Icon } from "@/components/icons";
import { formatDate, maskPassport, timeAgo } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Users & access",
};

export const revalidate = 0;

export default async function AdminUsersPage() {
  await requireAdmin();

  const users = await prisma.user.findMany({
    where: { role: "USER" },
    orderBy: { createdAt: "desc" },
    include: {
      serviceAccess: { select: { service: true } },
    },
  });

  return (
    <div className="space-y-6">
      <div>
        <span className="eyebrow">Admin panel</span>
        <h1 className="display mt-2 text-3xl text-ink">Registered users</h1>
        <p className="mt-1 text-xs text-ink-soft">
          {users.length} candidate{users.length === 1 ? "" : "s"} · toggle Europe
          services per account. The Gulf board is public and needs no access.
        </p>
      </div>

      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="table-modern min-w-[760px]">
            <thead>
              <tr>
                <th>Candidate</th>
                <th>Age</th>
                <th>Passport</th>
                <th>Joined</th>
                <th>Europe access</th>
              </tr>
            </thead>
            <tbody>
              {users.map((user) => (
                <tr key={user.id}>
                  <td>
                    <p className="font-medium text-ink">{user.name}</p>
                    <p className="text-[0.7rem] text-ink-soft">{user.email}</p>
                    {user.currentTitle && (
                      <p className="text-[0.65rem] text-gold-deep">{user.currentTitle}</p>
                    )}
                  </td>
                  <td>{user.age ?? "—"}</td>
                  <td title={user.passportNumber ?? ""}>
                    {maskPassport(user.passportNumber)}
                  </td>
                  <td className="whitespace-nowrap text-ink-soft">
                    {formatDate(user.createdAt)}
                    <span className="block text-[0.65rem]">
                      {timeAgo(user.createdAt)}
                    </span>
                  </td>
                  <td>
                    <AccessToggles
                      userId={user.id}
                      initial={user.serviceAccess.map((a) => a.service)}
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {users.length === 0 && (
          <p className="px-6 py-10 text-center text-sm text-ink-soft">
            No registered users yet.
          </p>
        )}
      </div>

      <div className="flex items-start gap-2 rounded-2xl border border-line bg-white p-4 text-xs leading-relaxed text-ink-soft">
        <Icon name="info" className="mt-0.5 h-4 w-4 shrink-0 text-gold-deep" />
        <p>
          Toggling a service on also approves any pending request for that service
          and user. Toggling it off removes access immediately.
        </p>
      </div>
    </div>
  );
}
