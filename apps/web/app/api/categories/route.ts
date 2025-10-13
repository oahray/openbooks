import { NextResponse } from "next/server";
import { supabaseServerRoute } from "@/lib/supabase/server-route";
import { getCurrentUser } from "@/lib/get-current-user";

export async function POST(req: Request) {
  const { name, org_id, type } = await req.json().catch(() => ({}));
  if (!name || !org_id || !type) {
    return NextResponse.json({ error: "name, org_id and type are required" }, { status: 400 });
  }

  const supabase = supabaseServerRoute();
  const { data: { session } } = await supabase.auth.getSession();
  const user = await getCurrentUser()
  if (!session || !user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { error } = await supabase.from("categories")
    .insert({ name, org_id, type, created_by: user.id });

  if (error) return NextResponse.json({ error: error.message }, { status: 400 });
  return NextResponse.json({ ok: true });
}

export async function DELETE(req: Request) {
  const url = new URL(req.url);
  const id = url.searchParams.get("id");
  if (!id) return NextResponse.json({ error: "id required" }, { status: 400 });
  const supabase = supabaseServerRoute();
  const { error } = await supabase.from("categories")
    .update({ archived_at: new Date().toISOString() })
    .eq("id", id);
  if (error) return NextResponse.json({ error: error.message }, { status: 400 });
  return NextResponse.json({ ok: true });
}
