import { NextRequest, NextResponse } from "next/server";
import { supabaseServerRoute } from "@/lib/supabase/server-route";
import { getCurrentUser } from "@/lib/get-current-user";
import { money } from "@/lib/money";

export async function PATCH(
  req: NextRequest,
  ctx: { params: Promise<{ id: string }> }
) {
  const { id } = await ctx.params;
  const body = await req.json().catch(() => ({}));
  const {
    memo,
    counterparty,
    date,
    fund_id,
    category_id,
    amount,
    currency,
    fx_rate,
  } = body;

  const supabase = supabaseServerRoute();
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  // Ensure session is established for auth.uid() to work in triggers
  const { data: { session } } = await supabase.auth.getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  // Check transaction exists and is editable (not approved)
  const { data: existing, error: fetchError } = await supabase
    .from("transactions")
    .select("status, org_id, txn_currency")
    .eq("id", id)
    .single();

  if (fetchError || !existing) {
    return NextResponse.json(
      { error: "Transaction not found" },
      { status: 404 }
    );
  }

  if (existing.status === "approved") {
    return NextResponse.json(
      { error: "Approved transactions cannot be edited" },
      { status: 400 }
    );
  }

  // Get org's base currency for FX calculations
  const { data: org } = await supabase
    .from("orgs")
    .select("base_currency")
    .eq("id", existing.org_id)
    .single();

  const baseCurrency = org?.base_currency ?? "USD";

  const updates: Record<string, unknown> = {};
  if (typeof memo === "string") updates.memo = memo;
  if (typeof counterparty === "string") updates.counterparty = counterparty;
  if (typeof date === "string") updates.date = date;
  if (typeof fund_id === "string") updates.fund_id = fund_id;
  if (typeof category_id === "string") updates.category_id = category_id;

  // Handle amount/currency/fx changes
  if (typeof amount === "number" && typeof currency === "string") {
    let rate = 1;
    if (currency === baseCurrency) {
      rate = 1;
    } else if (
      typeof fx_rate === "number" &&
      !isNaN(fx_rate) &&
      fx_rate > 0
    ) {
      rate = fx_rate;
    } else if (currency === existing.txn_currency) {
      // Currency unchanged, keep existing rate
      const { data: currentTx } = await supabase
        .from("transactions")
        .select("fx_rate_to_base")
        .eq("id", id)
        .single();
      rate = (currentTx?.fx_rate_to_base as number) ?? 1;
    } else {
      // New currency but no rate provided - default to 1 (user should provide rate)
      rate = 1;
    }

    updates.amount_txn_cents = money.toCents(amount);
    updates.txn_currency = currency;
    updates.fx_rate_to_base = rate;
    updates.amount_base_cents = money.toCents(amount * rate);
  }

  if (Object.keys(updates).length === 0) {
    return NextResponse.json({ error: "No valid fields" }, { status: 400 });
  }

  updates.updated_at = new Date().toISOString();

  const { error } = await supabase
    .from("transactions")
    .update(updates)
    .eq("id", id);

  if (error)
    return NextResponse.json({ error: error.message }, { status: 400 });

  return NextResponse.json({ ok: true });
}
