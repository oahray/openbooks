import { NextResponse } from "next/server";
import { supabaseServer } from "@/lib/superbase-server";

export async function POST(req: Request) {
  const { name, base_currency } = await req.json().catch(() => ({}));
  if (!name || !base_currency) {
    return NextResponse.json({ error: "name and base_currency are required" }, { status: 400 });
  }

  const supabase = supabaseServer();

  const {
    data: { user },
    error: userErr,
  } = await supabase.auth.getUser();
  if (userErr || !user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { data: org, error: orgErr } = await supabase
    .from("orgs")
    .insert({ name, base_currency })
    .select("*")
    .single();

  if (orgErr) {
    return NextResponse.json({ error: orgErr.message }, { status: 400 });
  }

  const { error: memErr } = await supabase
    .from("members")
    .insert({ org_id: org.id, user_id: user.id, role: "Owner", accepted_at: new Date().toISOString() });

  if (memErr) {
    await supabase.from("orgs").delete().eq("id", org.id);
    return NextResponse.json({ error: memErr.message }, { status: 400 });
  }

  return NextResponse.json({ id: org.id });
}
