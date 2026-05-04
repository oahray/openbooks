import { supabaseServerRSC } from "@/lib/supabase/server-rsc";
import { getSelectedOrg } from "@/lib/get-selected-org";
import { CreateOrgDialog } from "@/components/org/CreateOrgDialog";
import { SettingsLink } from "@/components/common/SettingsLink";
import { MobileFAB } from "@/components/layout/MobileFAB";
import Link from "next/link";
import { ActivityEvent, Fund, Category } from "@/lib/types";
import { BalancesByFundCard } from "./(overview)/_balances-card";
import { redirect } from "next/navigation";
import { DataError } from "@/components/common/DataError";

export default async function DashboardPage() {
  const supabase = supabaseServerRSC();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) { redirect("/auth") }

  const { orgs, selected, orgsLoadError } = await getSelectedOrg();

  if (orgsLoadError) {
    return (
      <main className="mx-auto max-w-3xl py-8">
        <DataError
          title="We couldn't load your organizations."
          message="Check your connection and Supabase configuration, then refresh the page."
        />
      </main>
    );
  }

  // No orgs yet → empty state + create org dialog
  if (orgs.length === 0) {
    return (
      <main className="mx-auto max-w-3xl py-8">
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

  const [{ data: events }, { data: funds }, { data: categories }] = await Promise.all([
    supabase
      .from("audit_events")
      .select(
        "id, created_at, action, entity_type, entity_id, before_json, after_json, actor_email:audit_events_actor_email"
      )
      .eq("org_id", selected?.id)
      .order("created_at", { ascending: false })
      .limit(3),
    supabase
      .from("funds")
      .select("id, name")
      .eq("org_id", selected?.id)
      .is("archived_at", null)
      .order("name"),
    supabase
      .from("categories")
      .select("id, name, type")
      .eq("org_id", selected?.id)
      .is("archived_at", null)
      .order("name"),
  ]);

  return (
    <main className="space-y-4 md:space-y-6">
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

      {/* Overview cards - wire these to real queries next */}
      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <BalancesByFundCard org={selected} />
        <div className="rounded-xl border p-4">
          <div className="flex items-center justify-between">
            <h3 className="font-medium">Recent activity</h3>
            <Link href="/app/activity" className="text-sm underline">See all</Link>
          </div>

          {(!events || events.length === 0) ? (
            <p className="mt-2 text-sm text-muted-foreground">Latest actions for this org will appear here.</p>
          ) : (
            <ul className="mt-2 space-y-2">
              {events.map((e) => (
                <li key={e.id} className="text-sm">
                  <span className="font-medium">{capitalize(e.action)}</span>
                  {" - "}
                  <span className="text-muted-foreground">
                    {summarize(e as ActivityEvent)}
                  </span>
                  <div className="text-xs text-muted-foreground">
                    {new Date(e.created_at).toLocaleString()}
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
        <div className="rounded-xl border p-4">
          <h3 className="font-medium">Quick actions</h3>
          <ul className="mt-2 list-disc pl-4 text-sm text-muted-foreground space-y-1">
            <li>New Transaction</li>
            <li>Add fund</li>
            <li>Add category</li>
          </ul>
        </div>
      </section>

      <MobileFAB
        org={selected}
        funds={(funds ?? []) as Fund[]}
        categories={(categories ?? []) as Category[]}
      />
    </main>
  );
}

function capitalize(s?: string): string {
  return s ? s[0].toUpperCase() + s.slice(1) : "";
}

// Tries to show a nice label from `after` or `before` JSON; otherwise falls back to type/id
function summarize(e: ActivityEvent) {
  const afterName = e?.after_json?.name ?? e?.after_json?.title ?? e?.after_json?.label;
  const beforeName = e?.before_json?.name ?? e?.before_json?.title ?? e?.before_json?.label;
  const name = afterName ?? beforeName;
  const entity = e?.entity_type ?? "item";
  if (name) return `${entity}: ${name}`;
  if (e?.entity_id) return `${entity} #${e.entity_id}`;
  return entity;
}
