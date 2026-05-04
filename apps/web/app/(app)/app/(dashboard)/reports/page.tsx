import { supabaseServerRSC } from "@/lib/supabase/server-rsc";
import { getSelectedOrg } from "@/lib/get-selected-org";
import { ReportFilters } from "@/components/reports/ReportFilters";
import { FundBreakdownCard } from "@/components/reports/FundBreakdownCard";
import { CategoryBreakdownCard } from "@/components/reports/CategoryBreakdownCard";
import { PercentBar } from "@/components/reports/PercentBar";
import Link from "next/link";
import dynamicImport from "next/dynamic";
import { money } from "@/lib/money";

export const dynamic = "force-dynamic";

const NetTrendChartLazy = dynamicImport(
  () =>
    import("@/components/reports/NetTrendChart").then(
      (m) => m.NetTrendChart
    ),
  {
    loading: () => (
      <div className="h-48 flex items-center justify-center text-xs text-muted-foreground">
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
  searchParams: Record<string, string | string[] | undefined>;
}) {
  const pageStart = Date.now();
  const { selected } = await getSelectedOrg();
  if (!selected) return null;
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

  return (
    <main className="space-y-4 md:space-y-6">
      <div className="flex flex-row gap-3 md:flex-row md:items-center md:justify-between">
        <h1 className="text-2xl font-semibold">Reports</h1>
        <div className="flex items-center gap-2">
          <Link
            href={`/api/reports/monthly.csv?org_id=${selected.id}&from=${from}&to=${to}`}
            className="underline text-sm"
          >
            Download CSV
          </Link>
        </div>
      </div>

      <div className="space-y-2">
        <ReportFilters defaultFrom={from} defaultTo={to} />
        <p className="text-xs text-muted-foreground">
          Reporting for <span className="font-medium">{selected.name}</span>{" "}
          • Base currency:{" "}
          <span className="font-mono">
            {selected.base_currency ?? "not set"}
          </span>
          {usingDefaultRange && (
            <>
              {" "}
              • <span className="italic">Current month</span>
            </>
          )}
        </p>
      </div>

      <section className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <Stat
          label="Income"
          value={money.format(income, selected.base_currency as string)}
        />
        <Stat
          label="Expenses"
          value={money.format(expense, selected.base_currency as string)}
        />
        <Stat
          label="Net"
          value={money.format(
            income - expense,
            selected.base_currency as string
          )}
        />
      </section>

      <section className="rounded-xl border p-4">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-sm font-medium">Net trend</h2>
          <div className="flex items-center gap-2 text-xs">
            <span className="text-muted-foreground">
              {from} → {to}
            </span>
            <span className="mx-1">•</span>
            <Link
              href={`?from=${from}&to=${to}&bucket=daily`}
              className={`underline ${
                bucket === "daily" ? "font-semibold" : ""
              }`}
            >
              Daily
            </Link>
            <Link
              href={`?from=${from}&to=${to}&bucket=weekly`}
              className={`underline ${
                bucket === "weekly" ? "font-semibold" : ""
              }`}
            >
              Weekly
            </Link>
            <Link
              href={`?from=${from}&to=${to}&bucket=monthly`}
              className={`underline ${
                bucket === "monthly" ? "font-semibold" : ""
              }`}
            >
              Monthly
            </Link>
          </div>
        </div>
        {chartData.length === 0 ? (
          <div className="h-48 flex items-center justify-center text-sm text-muted-foreground">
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
          (approved, non-voided transactions only).
        </p>
      </section>

      <section className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="rounded-xl border">
          <div className="flex items-center justify-between border-b px-4 py-2">
            <div>
              <h2 className="text-sm font-medium">Breakdown by fund</h2>
            </div>
            <Link
              href={`/api/reports/funds.csv?org_id=${selected.id}&from=${from}&to=${to}`}
              className="underline text-sm"
            >
              Funds CSV
            </Link>
          </div>

          {/* Mobile: Card view */}
          <div className="md:hidden space-y-3">
            {fundRows.length === 0 ? (
              <div className="p-4 text-sm text-muted-foreground text-center">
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
          <div className="hidden md:block overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-muted/50 text-muted-foreground">
                <tr>
                  <th className="px-3 py-2 text-left">Fund</th>
                  <th className="px-3 py-2 text-right">
                    <Link
                      href={`?from=${from}&to=${to}&fsort=${
                        fundSort === "income_desc"
                          ? "income_asc"
                          : "income_desc"
                      }`}
                      className="underline inline-flex items-center gap-1"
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
                  <th className="px-3 py-2 text-right">
                    <Link
                      href={`?from=${from}&to=${to}&fsort=${
                        fundSort === "expense_desc"
                          ? "expense_asc"
                          : "expense_desc"
                      }`}
                      className="underline inline-flex items-center gap-1"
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
                  <th className="px-3 py-2 text-right">
                    <Link
                      href={`?from=${from}&to=${to}&fsort=${
                        fundSort === "net_desc" ? "net_asc" : "net_desc"
                      }`}
                      className="underline inline-flex items-center gap-1"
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
                      className="px-3 py-4 text-sm text-muted-foreground"
                    >
                      No data in range.
                    </td>
                  </tr>
                ) : (
                  fundRows.map((r) => (
                    <tr key={r.fundId} className="border-t">
                      <td className="px-3 py-2">{r.fundName}</td>
                      <td className="px-3 py-2 text-right tabular-nums">
                        {money.format(
                          r.income,
                          selected.base_currency as string
                        )}
                        <PercentBar value={r.income} total={totalIncome} />
                      </td>
                      <td className="px-3 py-2 text-right tabular-nums">
                        {money.format(
                          r.expense,
                          selected.base_currency as string
                        )}
                        <PercentBar value={r.expense} total={totalExpense} />
                      </td>
                      <td className="px-3 py-2 text-right tabular-nums">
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

        <div className="rounded-xl border">
          <div className="flex items-center justify-between border-b px-4 py-2">
            <div>
              <h2 className="text-sm font-medium">Breakdown by category</h2>
            </div>
            <Link
              href={`/api/reports/categories.csv?org_id=${selected.id}&from=${from}&to=${to}`}
              className="underline text-sm"
            >
              Categories CSV
            </Link>
          </div>
          {/* Mobile: Card view */}
          <div className="md:hidden space-y-3">
            {catRows.length === 0 ? (
              <div className="p-4 text-sm text-muted-foreground text-center">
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
          <div className="hidden md:block overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-muted/50 text-muted-foreground">
                <tr>
                  <th className="px-3 py-2 text-left">Category</th>
                  <th className="px-3 py-2 text-left">Type</th>
                  <th className="px-3 py-2 text-right">
                    <Link
                      href={`?from=${from}&to=${to}&csort=${
                        catSort === "income_desc" ? "income_asc" : "income_desc"
                      }`}
                      className="underline inline-flex items-center gap-1"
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
                  <th className="px-3 py-2 text-right">
                    <Link
                      href={`?from=${from}&to=${to}&csort=${
                        catSort === "expense_desc"
                          ? "expense_asc"
                          : "expense_desc"
                      }`}
                      className="underline inline-flex items-center gap-1"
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
                  <th className="px-3 py-2 text-right">
                    <Link
                      href={`?from=${from}&to=${to}&csort=${
                        catSort === "abs_desc" ? "abs_asc" : "abs_desc"
                      }`}
                      className="underline inline-flex items-center gap-1"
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
                      className="px-3 py-4 text-sm text-muted-foreground"
                    >
                      No data in range.
                    </td>
                  </tr>
                ) : (
                  catRows.map((r) => (
                    <tr key={r.categoryId} className="border-t">
                      <td className="px-3 py-2">{r.categoryName}</td>
                      <td className="px-3 py-2 capitalize">{r.type}</td>
                      <td className="px-3 py-2 text-right tabular-nums">
                        {money.format(
                          r.income,
                          selected.base_currency as string
                        )}
                        <PercentBar value={r.income} total={totalIncome} />
                      </td>
                      <td className="px-3 py-2 text-right tabular-nums">
                        {money.format(
                          r.expense,
                          selected.base_currency as string
                        )}
                        <PercentBar value={r.expense} total={totalExpense} />
                      </td>
                      <td className="px-3 py-2 text-right tabular-nums">
                        {money.format(
                          r.income - r.expense,
                          selected.base_currency as string
                        )}
                        <PercentBar
                          value={Math.abs(r.income - r.expense)}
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
      </section>
    </main>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl border p-4">
      <div className="text-xs text-muted-foreground">{label}</div>
      <div className="mt-1 text-2xl font-semibold">{value}</div>
    </div>
  );
}
