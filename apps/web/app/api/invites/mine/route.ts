import { NextResponse } from "next/server";
import { supabaseServerRoute } from "@/lib/supabase/server-route";
import { getCurrentUser } from "@/lib/get-current-user";

export async function GET() {
  const supabase = supabaseServerRoute();
  const user = await getCurrentUser();
  if (!user)
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { data, error } = await supabase.rpc("app_my_pending_invites");

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  return NextResponse.json({
    invites: (data ?? []).map((row: { invite_id: string; org_id: string; org_name: string; token: string; role: string; expires_at: string }) => ({
      invite_id: row.invite_id,
      org_id: row.org_id,
      org_name: row.org_name,
      token: row.token,
      role: row.role,
      expires_at: row.expires_at,
    })),
  });
}
