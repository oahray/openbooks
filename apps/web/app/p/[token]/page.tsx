import { notFound } from "next/navigation";
import Link from "next/link";
import { supabaseAdmin } from "@/lib/supabase/admin";
import { NetTrendChart } from "@/components/reports/NetTrendChart";
import { money } from "@/lib/money";
import { OBLogo } from "@/components/common/Logo";

export const dynamic = "force-dynamic";

type PublicSummaryRow = {
  day: string;
  txn_type: string;
  category: string;
  amount_base_cents: number;
};

export default async function PublicSummaryPage({
  params,
}: {
  params: Promise<{ token: string }>;
}) {
  const { token } = await params;

  // Basic token sanity check (UUID format). If it doesn't look like a token, 404.
  if (!/^[0-9a-fA-F-]{36}$/.test(token)) {
    notFound();
  }

  // Look up the org for this public link and make sure it's enabled.
  const { data: link, error: linkError } = await supabaseAdmin
    .from("public_links")
    .select("enabled, org:orgs(name, base_currency)")
    .eq("token", token)
    .maybeSingle();

  if (linkError) {
    // For public pages, avoid leaking details; just 404 if something goes wrong.
    notFound();
  }

  if (!link || !link.enabled) {
    return (
      <main className="min-h-screen bg-white text-slate-900 flex items-center justify-center px-4">
        <div className="max-w-md text-center space-y-3">
          <h1 className="text-xl font-semibold">This public link is not active</h1>
          <p className="text-sm text-slate-600">
            The organization has disabled this public summary or it is no longer
            available.
          </p>
          <p className="text-xs text-slate-500">
            If you believe this is a mistake, please contact the organization
            owner directly.
          </p>
          <div className="pt-2">
            <Link
              href="/"
              className="text-sm font-medium text-emerald-700 hover:text-emerald-800 underline underline-offset-4"
            >
              Back to OpenBooks
            </Link>
          </div>
        </div>
      </main>
    );
  }

  const org = link?.org as { name?: string; base_currency?: string | null } | null;
  const orgName = org?.name;
  const baseCurrency = org?.base_currency;

  const { data: rows, error } = await supabaseAdmin.rpc(
    "rpc_public_summaries_by_token",
    { p_token: token }
  );

  if (error) {
    notFound();
  }

  const summaries = (rows ?? []) as PublicSummaryRow[];

  let totalIncome = 0;
  let totalExpense = 0;

  const byCategory = new Map<
    string,
    { income: number; expense: number }
  >();

  const byDay = new Map<string, number>();

  for (const row of summaries) {
    const categoryKey = row.category || "Uncategorized";
    const amt = row.amount_base_cents ?? 0;

    if (!byCategory.has(categoryKey)) {
      byCategory.set(categoryKey, { income: 0, expense: 0 });
    }
    const entry = byCategory.get(categoryKey)!;

    if (row.txn_type === "expense") {
      entry.expense += amt;
      totalExpense += amt;
    } else {
      entry.income += amt;
      totalIncome += amt;
    }

    const sign = row.txn_type === "expense" ? -1 : 1;
    const prev = byDay.get(row.day) ?? 0;
    byDay.set(row.day, prev + sign * amt);
  }

  const net = totalIncome - totalExpense;

  // Build cumulative net over time so the chart matches the "net over time"
  // label and shows how the balance evolves, not just daily deltas.
  const chartData = (() => {
    const entries = Array.from(byDay.entries()).sort(([a], [b]) =>
      a.localeCompare(b)
    );
    let runningNet = 0;
    return entries.map(([date, netCents]) => {
      runningNet += netCents;
      return {
        date,
        net: runningNet / 100,
      };
    });
  })();

  const categoryRows = Array.from(byCategory.entries())
    .map(([category, v]) => ({
      category,
      income: v.income,
      expense: v.expense,
      net: v.income - v.expense,
    }))
    .sort((a, b) => Math.abs(b.net) - Math.abs(a.net))
    .slice(0, 10);

  const currency = baseCurrency ?? "USD";

  return (
    <main className="min-h-screen bg-background text-foreground">
      <header className="sticky top-0 z-10 border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/80">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-4 px-4 py-3">
          <div className="flex min-w-0 items-center gap-3">
            <OBLogo href="/" />
            <div className="min-w-0 border-l border-border pl-3">
              <p className="text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
                Public summary
              </p>
              <h1 className="truncate text-base font-semibold">
                {orgName ?? "Organization"}
              </h1>
              <p className="text-xs text-muted-foreground">
                Base currency: <span className="font-mono">{currency}</span>
              </p>
            </div>
          </div>
          <p className="hidden shrink-0 text-right text-xs text-muted-foreground sm:block">
            Powered by{" "}
            <Link href="/" className="font-medium text-brand hover:underline underline-offset-2">
              OpenBooks
            </Link>
          </p>
        </div>
      </header>

      <div className="mx-auto max-w-5xl px-4 py-6 space-y-6">
        <section className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <Stat
            label="Total income"
            value={money.format(totalIncome, currency)}
          />
          <Stat
            label="Total expenses"
            value={money.format(totalExpense, currency)}
          />
          <Stat
            label="Net"
            value={money.format(net, currency)}
            tone={net >= 0 ? "positive" : "negative"}
          />
        </section>

        <section className="rounded-xl border bg-card p-4 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-sm font-medium text-foreground">
              Net over time
            </h2>
            <p className="text-xs text-muted-foreground">
              Approved, non-voided transactions only.
            </p>
          </div>
          {chartData.length === 0 ? (
            <div className="h-40 flex items-center justify-center text-sm text-muted-foreground">
              No approved transactions yet for this public link.
            </div>
          ) : (
            <NetTrendChart data={chartData} currency={currency} />
          )}
        </section>

        <section className="rounded-xl border bg-card p-4 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-sm font-medium text-foreground">
              Top categories by net amount
            </h2>
            <p className="text-xs text-muted-foreground">
              Positive values mean more income than expenses; negative means
              net outflow.
            </p>
          </div>
          {categoryRows.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              No categorized activity yet.
            </p>
          ) : (
            <div className="space-y-2">
              {categoryRows.map((row) => (
                <div
                  key={row.category}
                  className="flex items-center justify-between rounded-lg border bg-background px-3 py-2 text-sm"
                >
                  <div className="min-w-0">
                    <p className="truncate font-medium text-foreground">
                      {row.category}
                    </p>
                  </div>
                  <div className="text-right text-xs tabular-nums">
                    <div
                      className={
                        row.net >= 0
                          ? "text-emerald-600 dark:text-emerald-400"
                          : "text-rose-600 dark:text-rose-400"
                      }
                    >
                      {money.format(row.net, currency)}
                    </div>
                    <div className="text-muted-foreground">
                      <span className="mr-1">
                        {money.format(row.income, currency)}
                      </span>
                      ·
                      <span className="ml-1">
                        {money.format(row.expense, currency)}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        <footer className="pt-4 border-t mt-4">
          <p className="text-xs text-muted-foreground">
            This page shows only aggregated, redacted data.
          </p>
        </footer>
      </div>
    </main>
  );
}

function Stat({
  label,
  value,
  tone = "neutral",
}: {
  label: string;
  value: string;
  tone?: "neutral" | "positive" | "negative";
}) {
  const toneClasses =
    tone === "positive"
      ? "text-emerald-600 dark:text-emerald-400"
      : tone === "negative"
      ? "text-rose-600 dark:text-rose-400"
      : "text-foreground";

  return (
    <div className="rounded-xl border bg-card p-4">
      <div className="text-xs text-muted-foreground">{label}</div>
      <div className={`mt-1 text-xl font-semibold tabular-nums ${toneClasses}`}>
        {value}
      </div>
    </div>
  );
}

