import { NextRequest, NextResponse } from "next/server";
import { supabaseServerRoute } from "@/lib/supabase/server-route";
import { getCurrentUser } from "@/lib/get-current-user";

export async function POST(req: NextRequest) {
  const body = (await req.json().catch(() => ({}))) as { token?: string };
  const token = body.token;

  if (!token || typeof token !== "string") {
    return NextResponse.json(
      { error: "token is required" },
      { status: 400 }
    );
  }

  const supabase = supabaseServerRoute();
  const user = await getCurrentUser();
  if (!user)
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { data, error } = await supabase.rpc("app_invite_accept", {
    p_token: token,
  });

  if (error) {
    const msg = error.message ?? "Could not accept invite";
    if (msg.includes("not found") || msg.includes("expired")) {
      return NextResponse.json({ error: msg }, { status: 404 });
    }
    if (msg.includes("different email") || msg.includes("already a member")) {
      return NextResponse.json({ error: msg }, { status: 400 });
    }
    return NextResponse.json({ error: msg }, { status: 400 });
  }

  const payload = data as { org_id?: string; role?: string } | null;
  return NextResponse.json({
    ok: true,
    org_id: payload?.org_id ?? null,
    role: payload?.role ?? null,
  });
}
