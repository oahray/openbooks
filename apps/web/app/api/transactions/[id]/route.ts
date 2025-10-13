import { NextRequest, NextResponse } from "next/server";
import { supabaseServerRoute } from "@/lib/supabase/server-route";

export async function PATCH(
  req: NextRequest,
  ctx: { params: Promise<{ id: string }> }
) {
  const { id } = await ctx.params;
  const { memo, counterparty, date } = await req.json().catch(() => ({}));

  const updates: Record<string, unknown> = {};
  if (typeof memo === "string") updates.memo = memo;
  if (typeof counterparty === "string") updates.counterparty = counterparty;
  if (typeof date === "string") updates.date = date;
  if (Object.keys(updates).length === 0) return NextResponse.json({ error: "No valid fields" }, { status: 400 });

  const supabase = supabaseServerRoute();
  const { error } = await supabase.from("transactions").update(updates).eq("id", id);
  if (error) return NextResponse.json({ error: error.message }, { status: 400 });
  return NextResponse.json({ ok: true });
}
