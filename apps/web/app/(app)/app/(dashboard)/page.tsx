import { supabaseServerRSC } from "@/lib/supabase/server-rsc";
import { getSelectedOrg } from "@/lib/get-selected-org";
import { CreateOrgDialog } from "@/components/org/CreateOrgDialog";
import { MobileFAB } from "@/components/layout/MobileFAB";
import Link from "next/link";
import { ActivityEvent, Fund, Category } from "@/lib/types";
import { redirect } from "next/navigation";
import { DataError } from "@/components/common/DataError";
import { money } from "@/lib/money";
import { Button } from "@/components/ui/button";
import { AddTransactionDialog } from "@/components/transactions/AddTransactionDialog";
import { AddFundDialog } from "@/components/funds/AddFundDialog";
import {
  AlertTriangle,
  BarChart3,
  CheckCircle2,
  ClipboardCheck,
  Mail,
  Pencil,
  PlusCircle,
  User,
  Wallet,
} from "lucide-react";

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
        <h1 className="font-heading text-3xl font-bold tracking-tight">
          Welcome{user?.email ? `, ${user.email}` : ""}
        </h1>
        <p className="text-sm text-muted-foreground mt-2">
          Let’s get you set up. Create your first organization to start tracking
          funds and transactions.
        </p>

        <div className="mt-6">
          <CreateOrgDialog />
        </div>

        <section className="mt-10 grid gap-4 sm:grid-cols-2">
          <div className="rounded-lg border border-border bg-card p-6 shadow-sm">
            <h3 className="font-medium">What you’ll be able to do</h3>
            <ul className="mt-2 list-disc pl-4 text-sm text-muted-foreground space-y-1">
              <li>Define funds and categories</li>
              <li>Record income & expenses (multi-currency)</li>
              <li>Invite a treasurer or auditor</li>
              <li>Publish an optional public summary page</li>
            </ul>
          </div>
          <div className="rounded-lg border border-border bg-card p-6 shadow-sm">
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

  if (!selected) {
    return (
      <main className="mx-auto max-w-3xl py-8">
        <DataError
          title="We couldn't select an organization."
          message="Choose an organization or refresh the page to continue."
        />
      </main>
    );
  }

  const monthStart = new Date();
  monthStart.setDate(1);
  monthStart.setHours(0, 0, 0, 0);

  const [
    { data: events },
    { data: funds },
    { data: categories },
    { data: approvedTransactions },
    { count: reviewCount },
  ] = await Promise.all([
    supabase
      .from("audit_events")
      .select(
        "id, created_at, action, entity_type, entity_id, before_json, after_json, actor_email:audit_events_actor_email"
      )
      .eq("org_id", selected.id)
      .order("created_at", { ascending: false })
      .limit(5),
    supabase
      .from("funds")
      .select("id, name")
      .eq("org_id", selected.id)
      .is("archived_at", null)
      .order("name"),
    supabase
      .from("categories")
      .select("id, name, type")
      .eq("org_id", selected.id)
      .is("archived_at", null)
      .order("name"),
    supabase
      .from("transactions_v")
      .select("amount_base_cents, fund_id, category_id, date")
      .eq("org_id", selected.id)
      .is("voided_at", null)
      .eq("status", "approved"),
    supabase
      .from("transactions_v")
      .select("id", { count: "exact", head: true })
      .eq("org_id", selected.id)
      .is("voided_at", null)
      .eq("status", "review"),
  ]);

  const currency = selected.base_currency ?? "USD";
  const fundsList = (funds ?? []) as Fund[];
  const categoriesList = (categories ?? []) as Category[];
  const categoryType = new Map(
    categoriesList.map((category) => [
      category.id,
      category.type as "income" | "expense",
    ])
  );
  const fundBalances = new Map<string, number>(
    fundsList.map((fund) => [fund.id as string, 0])
  );
  let totalBalanceCents = 0;
  let monthlySpendingCents = 0;

  (approvedTransactions ?? []).forEach((transaction) => {
    const categoryId = transaction.category_id as string | null;
    const fundId = transaction.fund_id as string | null;
    const cents = transaction.amount_base_cents ?? 0;
    const type = categoryType.get(categoryId ?? "") ?? "income";
    const signedCents = type === "expense" ? -cents : cents;
    totalBalanceCents += signedCents;
    if (fundId) {
      fundBalances.set(fundId, (fundBalances.get(fundId) ?? 0) + signedCents);
    }
    if (type === "expense" && transaction.date) {
      const transactionDate = new Date(`${transaction.date}T00:00:00`);
      if (transactionDate >= monthStart) monthlySpendingCents += cents;
    }
  });

  const fundRows = fundsList
    .map((fund, index) => ({
      id: fund.id as string,
      name: fund.name as string,
      cents: fundBalances.get(fund.id as string) ?? 0,
      dotClass:
        index % 3 === 0
          ? "bg-success"
          : index % 3 === 1
            ? "bg-warning"
            : "bg-brand",
    }))
    .sort((a, b) => Math.abs(b.cents) - Math.abs(a.cents));

  return (
    <main className="space-y-8 overflow-hidden">
      <section className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
        <div>
          <h1 className="font-heading text-3xl font-bold tracking-tight text-foreground">
            Dashboard
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {selected.name} <span className="mx-2 text-border">|</span>{" "}
            <span className="font-semibold text-primary">{currency}</span>
          </p>
        </div>
        <div className="text-sm italic text-muted-foreground">
          Last updated: {new Date().toLocaleDateString()}
        </div>
      </section>

      <section className="grid grid-cols-1 gap-6 md:grid-cols-3">
        <KpiCard
          label="Total balance"
          value={money.format(totalBalanceCents, currency)}
          helper={
            approvedTransactions?.length
              ? `${approvedTransactions.length} approved transaction${approvedTransactions.length === 1 ? "" : "s"}`
              : "No approved transactions yet"
          }
          helperClassName="text-success"
          icon={<Wallet className="size-5" aria-hidden />}
        />
        <KpiCard
          label="Pending reviews"
          value={String(reviewCount ?? 0)}
          helper={`${reviewCount ?? 0} awaiting review`}
          icon={<ClipboardCheck className="size-5 text-warning" aria-hidden />}
        />
        <KpiCard
          label="Monthly spending"
          value={money.format(monthlySpendingCents, currency)}
          helper="Approved expenses this month"
          icon={<BarChart3 className="size-5" aria-hidden />}
          progress={approvedTransactions?.length ? 65 : 0}
        />
      </section>

      <section className="grid grid-cols-1 gap-8 lg:grid-cols-3">
        <div className="space-y-4 lg:col-span-2">
          <div className="overflow-hidden rounded-lg border border-border bg-card shadow-sm">
            <div className="flex items-center justify-between border-b border-border bg-muted/50 px-6 py-5">
              <div>
                <h3 className="font-heading text-xl font-semibold text-foreground">
                  Balances by Fund
                </h3>
                <p className="text-sm italic text-muted-foreground">
                  Allocated resources across organization departments
                </p>
              </div>
              <Link
                href="/app/reports"
                className="text-sm font-medium text-primary hover:underline"
              >
                View details
              </Link>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead>
                  <tr className="border-b border-border text-xs font-semibold uppercase tracking-[0.05em] text-muted-foreground">
                    <th className="px-6 py-4">Fund name</th>
                    <th className="px-6 py-4 text-right">Net balance</th>
                    <th className="px-6 py-4 text-right">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {fundRows.length === 0 ? (
                    <tr>
                      <td
                        className="px-6 py-8 text-center text-sm text-muted-foreground"
                        colSpan={3}
                      >
                        Create a fund to start tracking balances.
                      </td>
                    </tr>
                  ) : (
                    fundRows.map((fund) => (
                      <tr
                        key={fund.id}
                        className="transition-colors hover:bg-muted/50"
                      >
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-3">
                            <div className={`size-2 rounded-full ${fund.dotClass}`} />
                            <span className="font-medium text-foreground">
                              {fund.name}
                            </span>
                          </div>
                        </td>
                        <td className="px-6 py-4 text-right font-semibold tabular-nums">
                          {money.format(fund.cents, currency)}
                        </td>
                        <td className="px-6 py-4 text-right">
                          <span className="inline-flex items-center rounded-full bg-success/10 px-2.5 py-0.5 text-xs font-medium text-success">
                            Active
                          </span>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>

          <div className="relative overflow-hidden rounded-lg border border-border bg-card p-6 shadow-sm">
            <div className="absolute inset-0 opacity-40 [background-image:radial-gradient(circle_at_20%_20%,var(--brand-muted)_0,transparent_28%)]" />
            <div className="relative z-10 flex flex-col items-start justify-between gap-6 md:flex-row md:items-center">
              <div>
                <h3 className="font-heading text-xl font-semibold text-foreground">
                  Quick Actions
                </h3>
                <p className="text-sm text-muted-foreground">
                  Perform common administrative tasks instantly.
                </p>
              </div>
              <div className="flex flex-wrap gap-3">
                <AddTransactionDialog
                  org={selected}
                  funds={fundsList}
                  categories={categoriesList}
                  triggerLabel="Create Transaction"
                />
                <AddFundDialog orgId={selected.id} triggerVariant="outline" />
                <Button
                  asChild
                  variant="outline"
                  className="bg-background"
                >
                  <Link href="/app/invites">
                    <PlusCircle className="size-4" aria-hidden />
                    Invite Member
                  </Link>
                </Button>
              </div>
            </div>
          </div>
        </div>

        <div className="lg:col-span-1">
          <div className="flex h-full flex-col rounded-lg border border-border bg-card shadow-sm">
            <div className="border-b border-border px-6 py-5">
              <h3 className="font-heading text-xl font-semibold text-foreground">
                Recent Activity
              </h3>
              <p className="text-sm italic text-muted-foreground">
                Audit trail of latest system events
              </p>
            </div>
            <div className="max-h-[500px] flex-1 overflow-y-auto px-6 py-4">
              {!events || events.length === 0 ? (
                <p className="text-sm text-muted-foreground">
                  Latest actions for this org will appear here.
                </p>
              ) : (
                <div className="relative space-y-6 before:absolute before:inset-0 before:ml-5 before:h-full before:w-0.5 before:-translate-x-px before:bg-gradient-to-b before:from-transparent before:via-border before:to-transparent">
                  {events.map((event) => (
                    <ActivityItem
                      key={event.id}
                      event={event as ActivityEvent}
                    />
                  ))}
                </div>
              )}
            </div>
            <div className="rounded-b-lg border-t border-border bg-muted/50 p-4">
              <Link
                href="/app/activity"
                className="block w-full text-center text-sm font-medium text-muted-foreground transition-colors hover:text-primary"
              >
                See all activity
              </Link>
            </div>
          </div>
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

function KpiCard({
  label,
  value,
  helper,
  helperClassName = "text-muted-foreground",
  icon,
  progress,
}: {
  label: string;
  value: string;
  helper: string;
  helperClassName?: string;
  icon: React.ReactNode;
  progress?: number;
}) {
  return (
    <div className="rounded-lg border border-border bg-card p-6 shadow-sm">
      <div className="mb-4 flex items-start justify-between">
        <span className="text-xs font-semibold uppercase tracking-[0.05em] text-muted-foreground">
          {label}
        </span>
        <span className="text-muted-foreground">{icon}</span>
      </div>
      <div className="space-y-1">
        <p className="font-heading text-2xl font-semibold text-foreground">
          {value}
        </p>
        {progress == null ? (
          <p className={`text-sm ${helperClassName}`}>{helper}</p>
        ) : (
          <>
            <div className="mt-2 h-1.5 w-full rounded-full bg-muted">
              <div
                className="h-1.5 rounded-full bg-primary"
                style={{ width: `${progress}%` }}
              />
            </div>
            <p className={`text-sm ${helperClassName}`}>{helper}</p>
          </>
        )}
      </div>
    </div>
  );
}

function ActivityItem({ event }: { event: ActivityEvent }) {
  const { icon, className } = activityIcon(event.action);
  return (
    <div className="relative flex items-start gap-4">
      <div
        className={`z-10 flex size-10 shrink-0 items-center justify-center rounded-full ring-4 ring-card ${className}`}
      >
        {icon}
      </div>
      <div>
        <p className="text-sm text-foreground">
          <span className="font-bold">{event.actor_email ?? "Someone"}</span>{" "}
          {activityVerb(event.action)}
        </p>
        <p className="text-xs text-muted-foreground">
          {new Date(event.created_at).toLocaleString()}
        </p>
        <div className="mt-2 rounded border border-border bg-muted/50 p-2 text-xs italic text-muted-foreground">
          {summarize(event)}
        </div>
      </div>
    </div>
  );
}

function activityIcon(action?: string) {
  if (action?.includes("approve")) {
    return {
      icon: <CheckCircle2 className="size-5" aria-hidden />,
      className: "bg-success/10 text-success",
    };
  }
  if (action?.includes("update") || action?.includes("edit")) {
    return {
      icon: <Pencil className="size-5" aria-hidden />,
      className: "bg-brand/10 text-brand",
    };
  }
  if (action?.includes("invite")) {
    return {
      icon: <Mail className="size-5" aria-hidden />,
      className: "bg-muted text-muted-foreground",
    };
  }
  if (action?.includes("void") || action?.includes("delete")) {
    return {
      icon: <AlertTriangle className="size-5" aria-hidden />,
      className: "bg-warning/10 text-warning",
    };
  }
  return {
    icon: <User className="size-5" aria-hidden />,
    className: "bg-muted text-muted-foreground",
  };
}

function activityVerb(action?: string): string {
  const normalized = capitalize(action?.replaceAll("_", " "));
  return normalized ? normalized.toLowerCase() : "updated a record";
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
