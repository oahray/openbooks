import { supabaseServerRSC } from "@/lib/supabase/server-rsc";
import { getSelectedOrg } from "@/lib/get-selected-org";
import { ReportFilters } from "@/components/reports/ReportFilters";
import { FundBreakdownCard } from "@/components/reports/FundBreakdownCard";
import { CategoryBreakdownCard } from "@/components/reports/CategoryBreakdownCard";
import { PercentBar } from "@/components/reports/PercentBar";
import Link from "next/link";
import dynamicImport from "next/dynamic";
import { money } from "@/lib/money";
import { Download } from "lucide-react";
import { Button } from "@/components/ui/button";
import { DataError } from "@/components/common/DataError";
import { requireOrgRoleAccess } from "@/lib/require-page-access";
import { navShowsReports } from "@/lib/nav-access";
import { cn } from "@/lib/utils";

export const dynamic = "force-dynamic";

const NetTrendChartLazy = dynamicImport(
  () =>
    import("@/components/reports/NetTrendChart").then(
      (m) => m.NetTrendChart
    ),
  {
    loading: () => (
      <div className="flex h-48 items-center justify-center rounded-lg border border-dashed border-border bg-muted/20 text-xs text-muted-foreground">
        Loading chart…
      </div>
    ),
  }
);

function ymd(d: Date) {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

function monthStart(date: Date) {
  return new Date(date.getFullYear(), date.getMonth(), 1);
}
function monthEnd(date: Date) {
  return new Date(date.getFullYear(), date.getMonth() + 1, 0);
}


export default async function ReportsPage({
  searchParams,
}: {
  searchParams: Promise<{ [k: string]: string | string[] | undefined }>;
}) {
  const pageStart = Date.now();
  const { selected, orgsLoadError } = await getSelectedOrg();
  await requireOrgRoleAccess(selected?.id ?? null, navShowsReports);
  if (orgsLoadError) {
    return (
      <main className="py-10">
        <DataError
          title="We couldn't load your organization."
          message="Reports are unavailable until the organization query succeeds."
        />
      </main>
    );
  }

  if (!selected) {
    return (
      <main className="py-10">
        <p className="text-sm text-muted-foreground">
          Select or create an organization first.
        </p>
      </main>
    );
  }

  const supa = supabaseServerRSC();

  const sp = await searchParams;

  const bucket = ((sp.bucket as string) ?? "daily") as
    | "daily"
    | "weekly"
    | "monthly";
  const now = new Date();
  const from = (sp.from as string) ?? ymd(monthStart(now));
  const to = (sp.to as string) ?? ymd(monthEnd(now));
  const usingDefaultRange = !sp.from && !sp.to;

  const fundSort = (sp.fsort as string) ?? "net_desc";
  const catSort = (sp.csort as string) ?? "abs_desc";

  // Pull approved, non-voided transactions in range with fund/category
  const txQueryStart = Date.now();
  const { data: rows } = await supa
    .from("transactions_v")
    .select("date, amount_base_cents, category_id, fund_id, status, voided_at")
    .eq("org_id", selected.id)
    .is("voided_at", null)
    .eq("status", "approved")
    .gte("date", from)
    .lte("date", to);
  const txQueryDuration = Date.now() - txQueryStart;
  if (txQueryDuration > 500) {
    console.info(
      `[reports] transactions query slow org=${selected.id} from=${from} to=${to} bucket=${bucket} duration_ms=${txQueryDuration} rows=${rows?.length ?? 0}`
    );
  }

  const [{ data: cats }, { data: funds }] = await Promise.all([
    supa.from("categories").select("id, type, name").eq("org_id", selected.id),
    supa.from("funds").select("id, name").eq("org_id", selected.id),
  ]);

  type CategoryRow = { id: string; type: "income" | "expense"; name: string };
  type FundRow = { id: string; name: string };

  const catById = new Map(
    (cats ?? []).map((c) => [
      (c as CategoryRow).id,
      {
        type: (c as CategoryRow).type,
        name: (c as CategoryRow).name,
      },
    ])
  );
  const fundName = new Map(
    (funds ?? []).map((f) => [(f as FundRow).id, (f as FundRow).name])
  );

  let income = 0,
    expense = 0;
  const byFund: Record<string, { income: number; expense: number }> = {};
  const byCategory: Record<
    string,
    { name: string; type: "income" | "expense"; amount: number }
  > = {};

  (rows ?? []).forEach((t) => {
    const row = t as {
      date: string;
      amount_base_cents: number;
      category_id: string | null;
      fund_id: string | null;
    };
    const c = catById.get(row.category_id ?? "");
    const type = c?.type ?? "income";
    const amt = row.amount_base_cents;

    if (type === "expense") expense += amt;
    else income += amt;

    if (!byFund[row.fund_id ?? ""]) {
      byFund[row.fund_id ?? ""] = { income: 0, expense: 0 };
    }
    if (type === "expense") byFund[row.fund_id ?? ""].expense += amt;
    else byFund[row.fund_id ?? ""].income += amt;

    const key = row.category_id ?? "";
    if (!byCategory[key])
      byCategory[key] = { name: c?.name ?? "—", type: type, amount: 0 };
    byCategory[key].amount += type === "expense" ? -amt : amt;
  });

  function startOfISOWeek(d: Date) {
    const day = (d.getDay() + 6) % 7; // Monday=0
    const res = new Date(d);
    res.setDate(d.getDate() - day);
    res.setHours(0, 0, 0, 0);
    return res;
  }

  const byKey = new Map<string, number>(); // net in cents
  (rows ?? []).forEach((t) => {
    const row = t as {
      date: string;
      amount_base_cents: number;
      category_id: string | null;
      fund_id: string | null;
    };
    const meta = catById.get(row.category_id ?? "");
    const sign = meta?.type === "expense" ? -1 : 1;
    const d = new Date(`${row.date}T00:00:00`);
    let key: string;

    if (bucket === "weekly") key = ymd(startOfISOWeek(d));
    else if (bucket === "monthly")
      key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
    else key = row.date as string; // daily

    byKey.set(key, (byKey.get(key) ?? 0) + sign * row.amount_base_cents);
  });

  const chartData = Array.from(byKey.entries())
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([key, netCents]) => ({ date: key, net: netCents / 100 }));

  const totalIncome = income;
  const totalExpense = expense;
  const fundEntries = Object.entries(byFund).map(([fid, v]) => ({
    fundId: fid,
    fundName: fundName.get(fid) ?? "—",
    income: v.income,
    expense: v.expense,
    net: v.income - v.expense,
  }));
  let fundRows = fundEntries;
  if (fundSort === "income_desc")
    fundRows = fundEntries.sort((a, b) => b.income - a.income);
  else if (fundSort === "income_asc")
    fundRows = fundEntries.sort((a, b) => a.income - b.income);
  else if (fundSort === "expense_desc")
    fundRows = fundEntries.sort((a, b) => b.expense - a.expense);
  else if (fundSort === "expense_asc")
    fundRows = fundEntries.sort((a, b) => a.expense - b.expense);
  else if (fundSort === "net_asc")
    fundRows = fundEntries.sort((a, b) => a.net - b.net);
  /* net_desc (default) */ else
    fundRows = fundEntries.sort((a, b) => b.net - a.net);
  const totalAbsNet = fundEntries.reduce((sum, r) => sum + Math.abs(r.net), 0);

  const catEntries = Object.entries(byCategory).map(([cid, v]) => ({
    categoryId: cid,
    categoryName: v.name,
    type: v.type,
    signed: v.amount,
    income: v.amount > 0 ? v.amount : 0,
    expense: v.amount < 0 ? Math.abs(v.amount) : 0,
  }));
  let catRows = catEntries;
  if (catSort === "income_desc")
    catRows = catEntries.sort((a, b) => b.income - a.income);
  else if (catSort === "income_asc")
    catRows = catEntries.sort((a, b) => a.income - b.income);
  else if (catSort === "expense_desc")
    catRows = catEntries.sort((a, b) => b.expense - a.expense);
  else if (catSort === "expense_asc")
    catRows = catEntries.sort((a, b) => a.expense - b.expense);
  else if (catSort === "abs_asc")
    catRows = catEntries.sort(
      (a, b) => Math.abs(a.signed) - Math.abs(b.signed)
    );
  /* abs_desc (default) */ else
    catRows = catEntries.sort(
      (a, b) => Math.abs(b.signed) - Math.abs(a.signed)
    );

  const pageDuration = Date.now() - pageStart;
  if (pageDuration > 800) {
    console.info(
      `[reports] page render slow org=${selected.id} from=${from} to=${to} bucket=${bucket} duration_ms=${pageDuration}`
    );
  }

  const netCents = income - expense;

  return (
    <main className="space-y-6 py-2">
      <div className="flex flex-col justify-between gap-4 md:flex-row md:items-start">
        <div>
          <h1 className="font-heading text-3xl font-bold tracking-tight text-foreground">
            Reports
          </h1>
          <p className="mt-1 text-sm italic text-muted-foreground">
            Income, expenses, and net over time — approved transactions in base
            currency.
          </p>
        </div>
        <Button asChild variant="outline" className="rounded-lg shrink-0">
          <Link
            href={`/api/reports/monthly.csv?org_id=${selected.id}&from=${from}&to=${to}`}
            title="One row per approved transaction in the selected date range (same data regardless of Daily/Weekly/Monthly on the chart)."
          >
            <Download className="size-4" aria-hidden />
            Transactions CSV
          </Link>
        </Button>
      </div>

      <div className="space-y-3">
        <ReportFilters defaultFrom={from} defaultTo={to} />
        <p className="text-sm text-muted-foreground">
          <span className="font-medium text-foreground">{selected.name}</span>
          {" · "}
          Base{" "}
          <span className="font-mono text-foreground">
            {selected.base_currency ?? "—"}
          </span>
          {usingDefaultRange && (
            <>
              {" · "}
              <span className="italic">Date range defaults to this month</span>
            </>
          )}
        </p>
      </div>

      <section className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <Stat
          label="Income"
          value={money.format(income, selected.base_currency as string)}
          tone="income"
        />
        <Stat
          label="Expenses"
          value={money.format(expense, selected.base_currency as string)}
          tone="expense"
        />
        <Stat
          label="Net"
          value={money.format(netCents, selected.base_currency as string)}
          tone={netCents >= 0 ? "positive" : "negative"}
        />
      </section>

      <section className="rounded-xl border border-border bg-card p-5 shadow-sm md:p-6">
        <div className="mb-4 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="font-heading text-lg font-semibold text-foreground">
              Net trend
            </h2>
            <p className="mt-0.5 text-xs text-muted-foreground">
              {from} → {to}
            </p>
          </div>
          <div className="-mx-1 flex w-full min-w-0 gap-2 border-b border-border pb-px sm:gap-6">
            {(
              [
                ["daily", "Daily"],
                ["weekly", "Weekly"],
                ["monthly", "Monthly"],
              ] as const
            ).map(([key, label]) => (
              <Link
                key={key}
                href={`?from=${from}&to=${to}&bucket=${key}&fsort=${fundSort}&csort=${catSort}`}
                className={cn(
                  "border-b-2 px-1 pb-3 text-sm font-medium transition-colors sm:px-2",
                  bucket === key
                    ? "border-primary font-bold text-foreground"
                    : "border-transparent text-muted-foreground hover:text-foreground"
                )}
              >
                {label}
              </Link>
            ))}
          </div>
        </div>
        {chartData.length === 0 ? (
          <div className="flex h-48 items-center justify-center rounded-lg border border-dashed border-border bg-muted/20 text-sm text-muted-foreground">
            No approved transactions in this date range yet.
          </div>
        ) : (
          <NetTrendChartLazy
            data={chartData}
            currency={selected.base_currency ?? "USD"}
          />
        )}
        <p className="mt-2 text-xs text-muted-foreground">
          Net per{" "}
          {bucket === "daily"
            ? "day"
            : bucket === "weekly"
            ? "week"
            : "month"}{" "}
          (approved, non-voided transactions only). This only affects the chart
          — CSV exports are always one row per transaction for your date range.
        </p>
      </section>

      <section className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="overflow-hidden rounded-xl border border-border bg-card shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border bg-muted/30 px-4 py-4 md:px-5">
            <h2 className="font-heading text-base font-semibold text-foreground">
              Breakdown by fund
            </h2>
            <Button asChild variant="outline" size="sm" className="rounded-lg">
              <Link
                href={`/api/reports/funds.csv?org_id=${selected.id}&from=${from}&to=${to}`}
              >
                Funds CSV
              </Link>
            </Button>
          </div>

          {/* Mobile: Card view */}
          <div className="space-y-3 p-4 md:hidden">
            {fundRows.length === 0 ? (
              <div className="py-8 text-center text-sm text-muted-foreground">
                No data in range.
              </div>
            ) : (
              fundRows.map((r) => (
                <FundBreakdownCard
                  key={r.fundId}
                  fundName={r.fundName}
                  income={r.income}
                  expense={r.expense}
                  net={r.net}
                  baseCurrency={selected.base_currency as string}
                  totalIncome={totalIncome}
                  totalExpense={totalExpense}
                  totalAbsNet={totalAbsNet}
                />
              ))
            )}
          </div>

          {/* Desktop: Table view */}
          <div className="hidden overflow-x-auto md:block">
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-border bg-muted/50">
                  <th className="px-5 py-4 text-xs font-semibold uppercase tracking-[0.05em] text-muted-foreground">
                    Fund
                  </th>
                  <th className="px-5 py-4 text-right text-xs font-semibold uppercase tracking-[0.05em] text-muted-foreground">
                    <Link
                      href={`?from=${from}&to=${to}&bucket=${bucket}&fsort=${
                        fundSort === "income_desc"
                          ? "income_asc"
                          : "income_desc"
                      }&csort=${catSort}`}
                      className="inline-flex items-center gap-1 underline-offset-4 hover:underline"
                    >
                      Income{" "}
                      <span>
                        {fundSort.startsWith("income_")
                          ? fundSort.endsWith("desc")
                            ? "▼"
                            : "▲"
                          : ""}
                      </span>
                    </Link>
                  </th>
                  <th className="px-5 py-4 text-right text-xs font-semibold uppercase tracking-[0.05em] text-muted-foreground">
                    <Link
                      href={`?from=${from}&to=${to}&bucket=${bucket}&fsort=${
                        fundSort === "expense_desc"
                          ? "expense_asc"
                          : "expense_desc"
                      }&csort=${catSort}`}
                      className="inline-flex items-center gap-1 underline-offset-4 hover:underline"
                    >
                      Expenses{" "}
                      <span>
                        {fundSort.startsWith("expense_")
                          ? fundSort.endsWith("desc")
                            ? "▼"
                            : "▲"
                          : ""}
                      </span>
                    </Link>
                  </th>
                  <th className="px-5 py-4 text-right text-xs font-semibold uppercase tracking-[0.05em] text-muted-foreground">
                    <Link
                      href={`?from=${from}&to=${to}&bucket=${bucket}&fsort=${
                        fundSort === "net_desc" ? "net_asc" : "net_desc"
                      }&csort=${catSort}`}
                      className="inline-flex items-center gap-1 underline-offset-4 hover:underline"
                    >
                      Net{" "}
                      <span>
                        {fundSort.startsWith("net_")
                          ? fundSort.endsWith("desc")
                            ? "▼"
                            : "▲"
                          : ""}
                      </span>
                    </Link>
                  </th>
                </tr>
              </thead>
              <tbody>
                {fundRows.length === 0 ? (
                  <tr>
                    <td
                      colSpan={4}
                      className="px-5 py-8 text-center text-sm text-muted-foreground"
                    >
                      No data in range.
                    </td>
                  </tr>
                ) : (
                  fundRows.map((r) => (
                    <tr
                      key={r.fundId}
                      className="border-t border-border transition-colors hover:bg-muted/40"
                    >
                      <td className="px-5 py-3 font-medium text-foreground">
                        {r.fundName}
                      </td>
                      <td className="px-5 py-3 text-right tabular-nums text-foreground">
                        {money.format(
                          r.income,
                          selected.base_currency as string
                        )}
                        <PercentBar value={r.income} total={totalIncome} />
                      </td>
                      <td className="px-5 py-3 text-right tabular-nums text-foreground">
                        {money.format(
                          r.expense,
                          selected.base_currency as string
                        )}
                        <PercentBar value={r.expense} total={totalExpense} />
                      </td>
                      <td
                        className={cn(
                          "px-5 py-3 text-right tabular-nums font-medium",
                          r.net >= 0 ? "text-success" : "text-destructive"
                        )}
                      >
                        {money.format(r.net, selected.base_currency as string)}
                        <PercentBar
                          value={Math.abs(r.net)}
                          total={totalAbsNet}
                        />
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        <div className="overflow-hidden rounded-xl border border-border bg-card shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border bg-muted/30 px-4 py-4 md:px-5">
            <h2 className="font-heading text-base font-semibold text-foreground">
              Breakdown by category
            </h2>
            <Button asChild variant="outline" size="sm" className="rounded-lg">
              <Link
                href={`/api/reports/categories.csv?org_id=${selected.id}&from=${from}&to=${to}`}
              >
                Categories CSV
              </Link>
            </Button>
          </div>
          {/* Mobile: Card view */}
          <div className="space-y-3 p-4 md:hidden">
            {catRows.length === 0 ? (
              <div className="py-8 text-center text-sm text-muted-foreground">
                No data in range.
              </div>
            ) : (
              catRows.map((r) => (
                <CategoryBreakdownCard
                  key={r.categoryId}
                  categoryName={r.categoryName}
                  type={r.type}
                  income={r.income}
                  expense={r.expense}
                  baseCurrency={selected.base_currency as string}
                  totalIncome={totalIncome}
                  totalExpense={totalExpense}
                  totalAbsNet={totalAbsNet}
                />
              ))
            )}
          </div>

          {/* Desktop: Table view */}
          <div className="hidden overflow-x-auto md:block">
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-border bg-muted/50">
                  <th className="px-5 py-4 text-left text-xs font-semibold uppercase tracking-[0.05em] text-muted-foreground">
                    Category
                  </th>
                  <th className="px-5 py-4 text-left text-xs font-semibold uppercase tracking-[0.05em] text-muted-foreground">
                    Type
                  </th>
                  <th className="px-5 py-4 text-right text-xs font-semibold uppercase tracking-[0.05em] text-muted-foreground">
                    <Link
                      href={`?from=${from}&to=${to}&bucket=${bucket}&fsort=${fundSort}&csort=${
                        catSort === "income_desc" ? "income_asc" : "income_desc"
                      }`}
                      className="inline-flex items-center gap-1 underline-offset-4 hover:underline"
                    >
                      Income{" "}
                      <span>
                        {catSort.startsWith("income_")
                          ? catSort.endsWith("desc")
                            ? "▼"
                            : "▲"
                          : ""}
                      </span>
                    </Link>
                  </th>
                  <th className="px-5 py-4 text-right text-xs font-semibold uppercase tracking-[0.05em] text-muted-foreground">
                    <Link
                      href={`?from=${from}&to=${to}&bucket=${bucket}&fsort=${fundSort}&csort=${
                        catSort === "expense_desc"
                          ? "expense_asc"
                          : "expense_desc"
                      }`}
                      className="inline-flex items-center gap-1 underline-offset-4 hover:underline"
                    >
                      Expenses{" "}
                      <span>
                        {catSort.startsWith("expense_")
                          ? catSort.endsWith("desc")
                            ? "▼"
                            : "▲"
                          : ""}
                      </span>
                    </Link>
                  </th>
                  <th className="px-5 py-4 text-right text-xs font-semibold uppercase tracking-[0.05em] text-muted-foreground">
                    <Link
                      href={`?from=${from}&to=${to}&bucket=${bucket}&fsort=${fundSort}&csort=${
                        catSort === "abs_desc" ? "abs_asc" : "abs_desc"
                      }`}
                      className="inline-flex items-center gap-1 underline-offset-4 hover:underline"
                    >
                      Net{" "}
                      <span>
                        {catSort.startsWith("abs_")
                          ? catSort.endsWith("desc")
                            ? "▼"
                            : "▲"
                          : ""}
                      </span>
                    </Link>
                  </th>
                </tr>
              </thead>
              <tbody>
                {catRows.length === 0 ? (
                  <tr>
                    <td
                      colSpan={5}
                      className="px-5 py-8 text-center text-sm text-muted-foreground"
                    >
                      No data in range.
                    </td>
                  </tr>
                ) : (
                  catRows.map((r) => {
                    const net = r.income - r.expense;
                    return (
                      <tr
                        key={r.categoryId}
                        className="border-t border-border transition-colors hover:bg-muted/40"
                      >
                        <td className="px-5 py-3 font-medium text-foreground">
                          {r.categoryName}
                        </td>
                        <td className="px-5 py-3 capitalize text-muted-foreground">
                          {r.type}
                        </td>
                        <td className="px-5 py-3 text-right tabular-nums text-foreground">
                          {money.format(
                            r.income,
                            selected.base_currency as string
                          )}
                          <PercentBar value={r.income} total={totalIncome} />
                        </td>
                        <td className="px-5 py-3 text-right tabular-nums text-foreground">
                          {money.format(
                            r.expense,
                            selected.base_currency as string
                          )}
                          <PercentBar value={r.expense} total={totalExpense} />
                        </td>
                        <td
                          className={cn(
                            "px-5 py-3 text-right tabular-nums font-medium",
                            net >= 0 ? "text-success" : "text-destructive"
                          )}
                        >
                          {money.format(
                            net,
                            selected.base_currency as string
                          )}
                          <PercentBar
                            value={Math.abs(net)}
                            total={totalAbsNet}
                          />
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      </section>
    </main>
  );
}

function Stat({
  label,
  value,
  tone,
}: {
  label: string;
  value: string;
  tone?: "income" | "expense" | "positive" | "negative";
}) {
  const valueClass =
    tone === "income" || tone === "positive"
      ? "text-success"
      : tone === "expense" || tone === "negative"
      ? "text-destructive"
      : "text-foreground";

  return (
    <div className="rounded-xl border border-border bg-card p-5 shadow-sm">
      <div className="text-xs font-semibold uppercase tracking-[0.05em] text-muted-foreground">
        {label}
      </div>
      <div
        className={cn(
          "mt-2 font-heading text-2xl font-bold tracking-tight tabular-nums",
          valueClass
        )}
      >
        {value}
      </div>
    </div>
  );
}
