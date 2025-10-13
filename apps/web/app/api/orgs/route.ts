import { NextResponse } from "next/server";
import { supabaseServerRoute } from "@/lib/supabase/server-route";

export async function POST(req: Request) {
  const { name, base_currency } = await req.json().catch(() => ({}));
  if (!name || !base_currency) {
    return NextResponse.json({ error: "name and base_currency are required" }, { status: 400 });
  }

  const supabase = supabaseServerRoute();

  const {
    data: { user },
    error: userErr,
  } = await supabase.auth.getUser();
  if (userErr || !user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { data: org_id, error: orgErr } = await supabase.rpc("app_create_org", {
    p_name: name,
    p_base_currency: base_currency,
  });

  if (orgErr) {
    return NextResponse.json({ error: orgErr.message }, { status: 400 });
  }

  // Switch to the newly created org
  const res =  NextResponse.json({ id: org_id });
  res.cookies.set("org_id", org_id, { path: "/app" });

  return res
}
