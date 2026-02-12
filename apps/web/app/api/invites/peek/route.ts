import { NextRequest, NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase/admin";

export async function GET(req: NextRequest) {
  const url = new URL(req.url);
  const token = url.searchParams.get("token");

  if (!token || !/^[0-9a-fA-F-]{36}$/.test(token)) {
    return NextResponse.json(
      { error: "Invalid or missing token" },
      { status: 400 }
    );
  }

  const { data, error } = await supabaseAdmin.rpc("app_invite_peek", {
    p_token: token,
  });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  const rows = (data ?? []) as { email: string; org_name: string }[];
  if (rows.length === 0) {
    return NextResponse.json(
      { error: "Invite not found or expired" },
      { status: 404 }
    );
  }

  return NextResponse.json({
    email: rows[0].email,
    org_name: rows[0].org_name,
  });
}
