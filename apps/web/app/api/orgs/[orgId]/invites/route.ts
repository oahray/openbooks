import { NextRequest, NextResponse } from "next/server";
import { supabaseServerRoute } from "@/lib/supabase/server-route";
import { getCurrentUser } from "@/lib/get-current-user";

const ALLOWED_ROLES = ["Admin", "Treasurer", "Auditor", "Member"] as const;

export async function GET(
  _req: NextRequest,
  ctx: { params: Promise<{ orgId: string }> }
) {
  const { orgId } = await ctx.params;
  const supabase = supabaseServerRoute();
  const user = await getCurrentUser();
  if (!user)
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { data, error } = await supabase
    .from("org_invites")
    .select("id, email, role, created_at, expires_at")
    .eq("org_id", orgId)
    .is("accepted_at", null)
    .order("created_at", { ascending: false });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  return NextResponse.json({ invites: data ?? [] });
}

export async function POST(
  req: NextRequest,
  ctx: { params: Promise<{ orgId: string }> }
) {
  const { orgId } = await ctx.params;
  const body = (await req.json().catch(() => ({}))) as {
    email?: string;
    role?: string;
  };
  const { email, role } = body;

  if (!email || typeof email !== "string" || !email.trim()) {
    return NextResponse.json(
      { error: "email is required" },
      { status: 400 }
    );
  }
  if (!role || !ALLOWED_ROLES.includes(role as (typeof ALLOWED_ROLES)[number])) {
    return NextResponse.json(
      { error: "role must be one of: " + ALLOWED_ROLES.join(", ") },
      { status: 400 }
    );
  }

  const supabase = supabaseServerRoute();
  const user = await getCurrentUser();
  if (!user)
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { data: invite, error: insertError } = await supabase
    .from("org_invites")
    .insert({
      org_id: orgId,
      email: email.trim().toLowerCase(),
      role,
      invited_by: user.id,
    })
    .select("id, token, expires_at")
    .single();

  if (insertError) {
    if (insertError.code === "23505") {
      return NextResponse.json(
        { error: "An invite for this email already exists for this organization" },
        { status: 409 }
      );
    }
    return NextResponse.json(
      { error: insertError.message },
      { status: 400 }
    );
  }

  await supabase.rpc("app_write_audit", {
    p_org_id: orgId,
    p_action: "insert",
    p_entity_type: "invites",
    p_entity_id: invite.id,
    p_before_json: null,
    p_after_json: { email: email.trim(), role },
    p_actor_id: user.id,
  });

  const baseUrl =
    process.env.NEXT_PUBLIC_APP_URL ||
    (req.headers.get("x-forwarded-proto") && req.headers.get("host")
      ? `${req.headers.get("x-forwarded-proto")}://${req.headers.get("host")}`
      : "");
  const inviteLink = baseUrl
    ? `${baseUrl}/accept-invite?token=${invite.token}`
    : null;

  return NextResponse.json({
    invite_id: invite.id,
    token: invite.token,
    expires_at: invite.expires_at,
    invite_link: inviteLink,
  });
}

export async function DELETE(
  req: NextRequest,
  ctx: { params: Promise<{ orgId: string }> }
) {
  const { orgId } = await ctx.params;
  const url = new URL(req.url);
  const id = url.searchParams.get("id");

  if (!id) {
    return NextResponse.json(
      { error: "id is required" },
      { status: 400 }
    );
  }

  const supabase = supabaseServerRoute();
  const user = await getCurrentUser();
  if (!user)
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { data: existing, error: fetchError } = await supabase
    .from("org_invites")
    .select("id, org_id, email, role, accepted_at")
    .eq("id", id)
    .eq("org_id", orgId)
    .maybeSingle();

  if (fetchError || !existing) {
    return NextResponse.json({ error: "Invite not found" }, { status: 404 });
  }

  if (existing.accepted_at) {
    return NextResponse.json(
      { error: "Cannot revoke an invite that has already been accepted" },
      { status: 400 }
    );
  }

  const { error: deleteError } = await supabase
    .from("org_invites")
    .delete()
    .eq("id", id);

  if (deleteError) {
    return NextResponse.json({ error: deleteError.message }, { status: 400 });
  }

  await supabase.rpc("app_write_audit", {
    p_org_id: orgId,
    p_action: "delete",
    p_entity_type: "invites",
    p_entity_id: id,
    p_before_json: {
      email: existing.email,
      role: existing.role,
    },
    p_after_json: null,
    p_actor_id: user.id,
  });

  return NextResponse.json({ ok: true });
}
