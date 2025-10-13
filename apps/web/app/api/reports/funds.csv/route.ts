import { NextRequest, NextResponse } from "next/server";
import { supabaseServerRoute } from "@/lib/supabase/server-route";

function slug(s: string) { return s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, ""); }

export async function GET(req: NextRequest) {
  const supa = supabaseServerRoute();
  const { data: { session } } = await supa.auth.getSession();
  if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { searchParams } = new URL(req.url);
  const from = searchParams.get("from");
  const to = searchParams.get("to");
  const orgId = searchParams.get("org_id");
  if (!from || !to) return NextResponse.json({ error: "from/to required" }, { status: 400 });
  if (!orgId) return NextResponse.json({ error: "org_id required" }, { status: 400 });

  const { data: org, error: orgErr } = await supa.from("orgs").select("id,name").eq("id", orgId).single();
  if (orgErr) return NextResponse.json({ error: orgErr.message }, { status: 400 });

  const { data: txs, error } = await supa
    .from("transactions")
    .select("fund_id, amount_base_cents, category_id, status, voided_at, org_id, date")
    .eq("org_id", orgId)
    .is("voided_at", null)
    .eq("status", "approved")
    .gte("date", from)
    .lte("date", to);
  if (error) return NextResponse.json({ error: error.message }, { status: 400 });

  const { data: cats } = await supa.from("categories").select("id, type").eq("org_id", orgId);
  const { data: funds } = await supa.from("funds").select("id, name").eq("org_id", orgId);
  const catType = new Map((cats ?? []).map((c: any) => [c.id, c.type as string]));
  const fundName = new Map((funds ?? []).map((f: any) => [f.id, f.name as string]));

  type Agg = { income: number; expense: number };
  const byFund = new Map<string, Agg>();
  (txs ?? []).forEach((t: any) => {
    const type = catType.get(t.category_id);
    const agg = byFund.get(t.fund_id) ?? { income: 0, expense: 0 };
    if (type === "expense") agg.expense += t.amount_base_cents; else agg.income += t.amount_base_cents;
    byFund.set(t.fund_id, agg);
  });

  const lines = ["fund,income,expenses,net"];
  for (const [fid, v] of byFund.entries()) {
    const row = [fundName.get(fid) ?? fid, (v.income/100).toFixed(2), (v.expense/100).toFixed(2), ((v.income - v.expense)/100).toFixed(2)];
    lines.push(row.map(s => String(s).replaceAll('"', '""')).join(","));
  }

  return new NextResponse(lines.join("\n"), {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="${slug(org!.name)}_funds_${from}_${to}.csv"`,
      "Cache-Control": "no-store",
    }
  });
}
