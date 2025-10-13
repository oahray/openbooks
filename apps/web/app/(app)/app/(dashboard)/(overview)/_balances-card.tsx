import { supabaseServerRSC } from "@/lib/supabase/server-rsc";
import { getSelectedOrg } from "@/lib/get-selected-org";
import { money } from "@/lib/money";
import Link from "next/link";

export async function BalancesByFundCard() {
  const { selected } = await getSelectedOrg();
  if (!selected) return null;
  const supa = supabaseServerRSC();

  const { data, error } = await supa
    .from("transactions")
    .select("amount_base_cents, fund_id, category_id, status, voided_at")
    .eq("org_id", selected.id)
    .is("voided_at", null)
    .eq("status", "approved");

  const { data: funds } = await supa
    .from("funds")
    .select("id, name")
    .eq("org_id", selected.id)
    .is("archived_at", null);
  const { data: cats } = await supa
    .from("categories")
    .select("id, type")
    .eq("org_id", selected.id);

  if (error) return null;
  const catType = new Map(
    (cats ?? []).map((c: any) => [c.id, c.type as "income" | "expense"])
  );
  const names = new Map(
    (funds ?? []).map((f: any) => [f.id, f.name as string])
  );

  const byFund = new Map<string, number>();
  (data ?? []).forEach((t: any) => {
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
        <h3 className="font-medium">Balances by fund</h3>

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
              <span className="tabular-nums">{money.format(r.cents, selected.base_currency as string)}</span>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
