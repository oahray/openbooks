import { NextResponse } from "next/server";
import { supabaseServerRoute } from "@/lib/supabase/server-route";
import { money } from "@/lib/money";
import { getCurrentUser } from "@/lib/get-current-user";

// app/api/transactions/route.ts (POST)
type TxCreateBody = {
  org_id: string;
  fund_id: string;
  category_id: string;
  // incoming UI decimals:
  amount: number;              // e.g. 123.45
  currency: string;            // ISO
  fx_rate?: number | null;     // to base
  date?: string;               // YYYY-MM-DD
  counterparty?: string | null;
  memo?: string | null;
};

export async function POST(req: Request) {
  const body = (await req.json()) as Partial<TxCreateBody>;
  const { org_id, fund_id, category_id, amount, currency, fx_rate, date, counterparty, memo } = body;

  if (!org_id || !fund_id || !category_id || typeof amount !== "number" || !currency) {
    return NextResponse.json({ error: "org_id, fund_id, category_id, amount, currency required" }, { status: 400 });
  }

  const rate = typeof fx_rate === "number" && !Number.isNaN(fx_rate) ? fx_rate : 1;
  const amount_txn_cents  = money.toCents(amount);
  const amount_base_cents = money.toCents(amount * rate);

  const supabase = supabaseServerRoute();
  const { data: { session } } = await supabase.auth.getSession();
  const user = await getCurrentUser()
  if (!session?.user || !user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { error } = await supabase.from("transactions").insert({
    org_id,
    fund_id,
    category_id,
    date: date ?? new Date().toISOString().slice(0,10),
    status: "draft",
    amount_txn_cents,
    txn_currency: currency,
    fx_rate_to_base: rate,
    amount_base_cents,
    counterparty: counterparty ?? null,
    memo: memo ?? null,
    created_by: user.id,
  });

  if (error) return NextResponse.json({ error: error.message }, { status: 400 });
  return NextResponse.json({ ok: true });
}
