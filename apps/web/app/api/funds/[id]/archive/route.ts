import { NextResponse } from "next/server";
import { supabaseServerRoute } from "@/lib/supabase-clients";

export async function POST(_: Request, { params }: { params: { id: string } }) {
  const supabase = supabaseServerRoute();
  const { error } = await supabase
    .from("funds")
    .update({ archived_at: new Date().toISOString() })
    .eq("id", params.id);
  if (error)
    return NextResponse.json({ error: error.message }, { status: 400 });
  return NextResponse.json({ ok: true });
}
