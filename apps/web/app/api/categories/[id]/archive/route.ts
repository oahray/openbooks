// apps/web/app/api/categories/[id]/archive/route.ts
import { NextResponse } from "next/server";
import { supabaseServerRoute } from "@/lib/supabase-clients";

export async function POST(_: Request, { params }: { params: { id: string } }) {
  const supabase = supabaseServerRoute();
  const { error } = await supabase
    .from("categories")
    .update({ archived_at: new Date().toISOString() })
    .eq("id", params.id);
  if (error)
    return NextResponse.json({ error: error.message }, { status: 400 });
  return NextResponse.json({ ok: true });
}
