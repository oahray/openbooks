// =============================
// File: apps/web/app/api/reports/monthly.csv/route.ts
// =============================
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

  // Determine caller's orgs (could pass org_id via cookie/param; here we expect UI to filter by selected org)
  // If you store selected org in a cookie, resolve it; for simplicity assume a single org in context would be passed as header or param later.
  // Here we will fetch all rows visible to the user and aggregate client-side; better would be require ?org_id=

  const { data: txs, error } = await supa
    .from("transactions")
    .select("date, amount_base_cents, category_id, org_id, status, voided_at")
    .is("voided_at", null)
    .eq("status", "approved")
    .gte("date", from)
    .lte("date", to);

  if (error) return NextResponse.json({ error: error.message }, { status: 400 });

  const { data: cats } = await supa.from("categories").select("id, type, name, org_id");
  const catType = new Map((cats ?? []).map((c: any) => [c.id, { type: c.type as string, name: c.name as string, org: c.org_id as string }]));

  // CSV: date, org_id, category, type, amount_base
  const lines = ["date,org_id,category,type,amount_base"];
  (txs ?? []).forEach((t: any) => {
    const c = catType.get(t.category_id);
    const sign = c?.type === "expense" ? -1 : 1;
    const amt = sign * t.amount_base_cents / 100;
    const row = [t.date, t.org_id, (c?.name ?? ""), (c?.type ?? ""), amt.toFixed(2)];
    lines.push(row.map(s => String(s).replaceAll('"', '""')).join(","));
  });

  return new NextResponse(lines.join("\n"), {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="${slug(org!.name)}_monthly_${from}_${to}.csv"`,
      "Cache-Control": "no-store",
    }
  });
}

