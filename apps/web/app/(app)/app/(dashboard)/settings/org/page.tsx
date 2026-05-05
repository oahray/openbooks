import { Breadcrumbs } from "@/components/common/Breadcrumbs";
import { getSelectedOrg } from "@/lib/get-selected-org";
import { PublicLinkSettings } from "@/components/org/PublicLinkSettings";
import { requireOrgRoleAccess } from "@/lib/require-page-access";
import { settingsShowsOrgLink } from "@/lib/nav-access";

export default async function OrgAccessSettingsPage() {
  const { selected } = await getSelectedOrg();
  await requireOrgRoleAccess(selected?.id ?? null, settingsShowsOrgLink);

  if (!selected) {
    return (
      <main className="py-10">
        <p className="text-sm text-muted-foreground">
          Select or create an organization first.
        </p>
      </main>
    );
  }

  return (
    <main className="space-y-6">
      <Breadcrumbs
        items={[
          { href: "/app", label: selected.name },
          { href: "/app/settings", label: "Settings" },
          { label: "Org & access" },
        ]}
      />

      <header className="space-y-1">
        <h1 className="font-heading text-3xl font-bold tracking-tight text-foreground">
          Organization & access
        </h1>
        <p className="text-sm text-muted-foreground">
          You&apos;re currently working in{" "}
          <span className="font-medium text-foreground">{selected.name}</span>.
          Base currency:{" "}
          <span className="font-mono text-foreground">
            {selected.base_currency ?? "not set"}
          </span>
          .
        </p>
      </header>

      <section className="space-y-3">
        <h2 className="font-heading text-base font-semibold text-foreground">
          Roles in this organization
        </h2>
        <div className="space-y-2 rounded-xl border border-border bg-card p-5 text-sm text-muted-foreground shadow-sm">
          <p className="text-xs font-semibold uppercase tracking-[0.05em] text-foreground">
            Plainly
          </p>
          <ul className="list-disc pl-5 space-y-1">
            <li>
              <span className="font-medium text-foreground">Owner/Admin</span> can
              manage the organization itself (name, public link), invite or
              remove members, and change roles.
            </li>
            <li>
              <span className="font-medium text-foreground">Treasurer</span>{" "}
              manages day-to-day money: funds, categories, and transactions
              (including approvals and receipts).
            </li>
            <li>
              <span className="font-medium text-foreground">Auditor</span> can
              see financial data and audit logs but cannot change money-moving
              records.
            </li>
            <li>
              <span className="font-medium text-foreground">Member</span> has
              limited, mostly read-only access to summaries and reports that the
              org chooses to share.
            </li>
          </ul>
        </div>
      </section>

      <section className="space-y-3">
        <h2 className="font-heading text-base font-semibold text-foreground">
          Who can do what?
        </h2>
        <div className="overflow-x-auto rounded-xl border border-border bg-card p-4 text-sm shadow-sm md:p-5">
          <table className="w-full min-w-[520px] border-collapse text-left text-muted-foreground">
            <thead>
              <tr className="border-b border-border">
                <th className="pb-3 pr-4 text-xs font-semibold uppercase tracking-[0.05em] text-muted-foreground">
                  Action
                </th>
                <th className="pb-3 pr-2 text-xs font-semibold uppercase tracking-[0.05em] text-muted-foreground">
                  Owner/Admin
                </th>
                <th className="pb-3 pr-2 text-xs font-semibold uppercase tracking-[0.05em] text-muted-foreground">
                  Treasurer
                </th>
                <th className="pb-3 pr-2 text-xs font-semibold uppercase tracking-[0.05em] text-muted-foreground">
                  Auditor
                </th>
                <th className="pb-3 pr-2 text-xs font-semibold uppercase tracking-[0.05em] text-muted-foreground">
                  Member
                </th>
              </tr>
            </thead>
            <tbody className="[&_tr]:border-b [&_tr]:border-border">
              <tr><td className="py-2.5 pr-4 text-foreground">View transactions</td><td>✓</td><td>✓</td><td>✓</td><td>✓</td></tr>
              <tr><td className="py-2.5 pr-4 text-foreground">Create, edit, void transactions</td><td>✓</td><td>✓</td><td>—</td><td>—</td></tr>
              <tr><td className="py-2.5 pr-4 text-foreground">Manage members & change roles</td><td>✓</td><td>—</td><td>—</td><td>—</td></tr>
              <tr><td className="py-2.5 pr-4 text-foreground">Export reports</td><td>✓</td><td>✓</td><td>✓</td><td>—</td></tr>
            </tbody>
          </table>
        </div>
      </section>

      <section className="space-y-3">
        <h2 className="font-heading text-base font-semibold text-foreground">
          Access model guarantees
        </h2>
        <div className="space-y-2 rounded-xl border border-border bg-card p-5 text-sm text-muted-foreground shadow-sm">
          <ul className="list-disc pl-5 space-y-1">
            <li>
              All data on this page is{" "}
              <span className="font-medium">scoped to your selected org</span>{" "}.
            </li>
            <li>
              Each user only sees organizations where they are a{" "}
              <span className="font-medium">member</span>; other orgs are
              invisible.
            </li>
            <li>
              Changing someone&apos;s role changes what actions they can take,
              but <span className="font-medium">audit logs remain</span> for all
              past activity.
            </li>
            <li>
              Public pages will only ever show{" "}
              <span className="font-medium">aggregated, redacted data</span>—
              never memos, counterparties, or member email addresses.
            </li>
          </ul>
        </div>
      </section>

      <section className="space-y-3">
        <h2 className="font-heading text-base font-semibold text-foreground">
          Public transparency
        </h2>
        <PublicLinkSettings orgId={selected.id as string} />
      </section>
    </main>
  );
}

