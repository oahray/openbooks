import { supabaseServer } from "@/lib/superbase-server";
import { getSelectedOrg } from "@/lib/get-selected-org";
import { CreateOrgDialog } from "@/components/org/CreateOrgDialog";
import { SettingsLink } from "@/components/common/SettingsLink";

export default async function DashboardPage() {
  const supabase = supabaseServer();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { orgs, selected } = await getSelectedOrg();

  // No orgs yet → empty state + create org dialog
  if (orgs.length === 0) {
    return (
      <main className="mx-auto max-w-3xl py-12">
        <h1 className="text-2xl font-semibold">
          Welcome{user?.email ? `, ${user.email}` : ""}
        </h1>
        <p className="text-sm text-muted-foreground mt-2">
          Let’s get you set up. Create your first organization to start tracking
          funds and transactions.
        </p>

        <div className="mt-6">
          <CreateOrgDialog />
        </div>

        <section className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <div className="rounded-xl border p-4">
            <h3 className="font-medium">What you’ll be able to do</h3>
            <ul className="mt-2 list-disc pl-4 text-sm text-muted-foreground space-y-1">
              <li>Define funds and categories</li>
              <li>Record income & expenses (multi-currency)</li>
              <li>Invite a treasurer or auditor</li>
              <li>Publish an optional public summary page</li>
            </ul>
          </div>
          <div className="rounded-xl border p-4">
            <h3 className="font-medium">Need help later?</h3>
            <p className="mt-2 text-sm text-muted-foreground">
              We’ll add quick tips inside each page. You can always change
              settings.
            </p>
          </div>
        </section>
      </main>
    );
  }

  // Has orgs → show selected org overview
  return (
    <main className="mx-auto max-w-5xl py-10 space-y-6">
      <header className="flex items-center justify-between gap-4">
        <div className="flex flex-col">
          <h1 className="text-2xl font-semibold">
            {selected?.name ?? "Overview"}
          </h1>
          <p className="text-sm text-muted-foreground">
            Base currency: {selected?.base_currency ?? "—"}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <SettingsLink />
        </div>
      </header>

      {/* Overview cards — wire these to real queries next */}
      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <div className="rounded-xl border p-4">
          <h3 className="font-medium">Balances</h3>
          <p className="mt-2 text-sm text-muted-foreground">
            Per-fund running balances (scoped to org {selected?.name})
          </p>
        </div>
        <div className="rounded-xl border p-4">
          <h3 className="font-medium">Recent activity</h3>
          <p className="mt-2 text-sm text-muted-foreground">
            Latest transactions for this org will appear here.
          </p>
          <div className="mt-3"><a href="/dashboard/activity" className="text-sm underline">Open full activity</a></div>
        </div>
        <div className="rounded-xl border p-4">
          <h3 className="font-medium">Quick actions</h3>
          <ul className="mt-2 list-disc pl-4 text-sm text-muted-foreground space-y-1">
            <li>New transaction</li>
            <li>Add fund</li>
            <li>Add category</li>
          </ul>
        </div>
      </section>
    </main>
  );
}
