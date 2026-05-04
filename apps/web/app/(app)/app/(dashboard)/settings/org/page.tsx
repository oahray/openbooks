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
        <h1 className="text-2xl font-semibold">Organization & access</h1>
        <p className="text-sm text-muted-foreground">
          You&apos;re currently working in{" "}
          <span className="font-medium">{selected.name}</span>. Base currency:{" "}
          <span className="font-mono">
            {selected.base_currency ?? "not set"}
          </span>
          .
        </p>
      </header>

      <section className="space-y-3">
        <h2 className="text-sm font-medium">Roles in this organization</h2>
        <div className="rounded-xl border p-4 text-sm text-muted-foreground space-y-2">
          <p className="text-xs uppercase tracking-wide text-foreground">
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
        <h2 className="text-sm font-medium">Who can do what?</h2>
        <div className="rounded-xl border p-4 text-sm overflow-x-auto">
          <table className="w-full text-left text-muted-foreground">
            <thead>
              <tr className="border-b">
                <th className="pb-2 pr-4 font-medium text-foreground">Action</th>
                <th className="pb-2 pr-2">Owner/Admin</th>
                <th className="pb-2 pr-2">Treasurer</th>
                <th className="pb-2 pr-2">Auditor</th>
                <th className="pb-2 pr-2">Member</th>
              </tr>
            </thead>
            <tbody className="[&_tr]:border-b">
              <tr><td className="py-1.5 pr-4">View transactions</td><td>✓</td><td>✓</td><td>✓</td><td>✓</td></tr>
              <tr><td className="py-1.5 pr-4">Create, edit, void transactions</td><td>✓</td><td>✓</td><td>—</td><td>—</td></tr>
              <tr><td className="py-1.5 pr-4">Manage members & change roles</td><td>✓</td><td>—</td><td>—</td><td>—</td></tr>
              <tr><td className="py-1.5 pr-4">Export reports</td><td>✓</td><td>✓</td><td>✓</td><td>—</td></tr>
            </tbody>
          </table>
        </div>
      </section>

      <section className="space-y-3">
        <h2 className="text-sm font-medium">Access model guarantees</h2>
        <div className="rounded-xl border p-4 text-sm text-muted-foreground space-y-2">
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
        <h2 className="text-sm font-medium">Public transparency</h2>
        <PublicLinkSettings orgId={selected.id as string} />
      </section>
    </main>
  );
}

