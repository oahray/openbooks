import { supabaseServerRSC } from "@/lib/supabase/server-rsc";
import { money } from "@/lib/money";
import { Org } from "@/lib/types";
import Link from "next/link";
import { DataError } from "@/components/common/DataError";

export async function BalancesByFundCard({ org }: { org: Org | null }) {
  if (!org) return null;
  const supa = supabaseServerRSC();

  // Limit to recent history to keep this card fast even for large orgs
  const since = new Date();
  since.setMonth(since.getMonth() - 6);

  const { data, error } = await supa
    .from("transactions_v")
    .select("amount_base_cents, fund_id, category_id, status, voided_at")
    .eq("org_id", org.id)
    .is("voided_at", null)
    .eq("status", "approved")
    .gte("created_at", since.toISOString());

  const { data: funds, error: fundsError } = await supa
    .from("funds")
    .select("id, name")
    .eq("org_id", org.id)
    .is("archived_at", null);
  const { data: cats, error: catsError } = await supa
    .from("categories")
    .select("id, type")
    .eq("org_id", org.id);

  if (error || fundsError || catsError) {
    console.error(error ?? fundsError ?? catsError);
    return (
      <DataError
        title="We couldn't load balances."
        message="The overview is still available, but balances could not be calculated."
      />
    );
  }
  const catType = new Map(
    (cats ?? []).map((c) => [c.id, c.type as "income" | "expense"])
  );
  const names = new Map(
    (funds ?? []).map((f) => [f.id, f.name as string])
  );

  const byFund = new Map<string, number>();
  (data ?? []).forEach((t) => {
    const sign = catType.get(t.category_id) === "expense" ? -1 : 1;
    byFund.set(
      t.fund_id,
      (byFund.get(t.fund_id) ?? 0) + sign * t.amount_base_cents
    );
  });

  const rows = Array.from(byFund.entries()).map(([id, cents]) => ({
    id,
    name: names.get(id) ?? "—",
    cents,
  }));
  rows.sort((a, b) => Math.abs(b.cents) - Math.abs(a.cents));

  return (
    <div className="rounded-xl border p-4">
      <div className="flex items-center justify-between">
        <div className="flex flex-col">
          <h3 className="font-medium">Balances by fund</h3>
          <p className="text-xs text-muted-foreground">
            Net change by fund over the last 6 months.
          </p>
        </div>

        <Link href="/app/reports" className="text-sm underline">See full report</Link>
      </div>
      <div className="divide-y">
        {rows.length === 0 ? (
          <div className="p-4 text-sm text-muted-foreground">
            No approved transactions yet.
          </div>
        ) : (
          rows.map((r) => (
            <div
              key={r.id}
              className="flex items-center justify-between px-4 py-2 text-sm"
            >
              <span className="truncate">{r.name}</span>
              <span className="tabular-nums">
                {money.format(r.cents, (org.base_currency as string) ?? "USD")}
              </span>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
