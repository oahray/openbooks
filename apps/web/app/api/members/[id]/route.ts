import { NextRequest, NextResponse } from "next/server";
import { supabaseServerRoute } from "@/lib/supabase/server-route";
import { getCurrentUser } from "@/lib/get-current-user";

const ALLOWED_ROLES = ["Admin", "Treasurer", "Auditor", "Member"] as const;

export async function PATCH(
  req: NextRequest,
  ctx: { params: Promise<{ id: string }> }
) {
  const { id } = await ctx.params;
  const body = (await req.json().catch(() => ({}))) as { role?: string };
  const { role } = body;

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

  const { data: existing, error: fetchError } = await supabase
    .from("members")
    .select("id, org_id, user_id, role")
    .eq("id", id)
    .single();

  if (fetchError || !existing) {
    return NextResponse.json({ error: "Member not found" }, { status: 404 });
  }

  if (existing.role === "Owner") {
    return NextResponse.json(
      { error: "Cannot change the role of the organization owner" },
      { status: 400 }
    );
  }

  const { error: updateError } = await supabase
    .from("members")
    .update({ role })
    .eq("id", id);

  if (updateError) {
    return NextResponse.json(
      { error: updateError.message },
      { status: 400 }
    );
  }

  await supabase.rpc("app_write_audit", {
    p_org_id: existing.org_id,
    p_action: "update",
    p_entity_type: "members",
    p_entity_id: id,
    p_before_json: { role: existing.role },
    p_after_json: { role },
    p_actor_id: user.id,
  });

  return NextResponse.json({ ok: true });
}

export async function DELETE(
  _req: NextRequest,
  ctx: { params: Promise<{ id: string }> }
) {
  const { id } = await ctx.params;
  const supabase = supabaseServerRoute();
  const user = await getCurrentUser();
  if (!user)
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { data: existing, error: fetchError } = await supabase
    .from("members")
    .select("id, org_id, user_id, role")
    .eq("id", id)
    .single();

  if (fetchError || !existing) {
    return NextResponse.json({ error: "Member not found" }, { status: 404 });
  }

  if (existing.role === "Owner") {
    const { count } = await supabase
      .from("members")
      .select("*", { count: "exact", head: true })
      .eq("org_id", existing.org_id)
      .eq("role", "Owner");
    if (count != null && count <= 1) {
      return NextResponse.json(
        { error: "Cannot remove the only owner. Transfer ownership first." },
        { status: 400 }
      );
    }
  }

  const { error: deleteError } = await supabase
    .from("members")
    .delete()
    .eq("id", id);

  if (deleteError) {
    return NextResponse.json(
      { error: deleteError.message },
      { status: 400 }
    );
  }

  await supabase.rpc("app_write_audit", {
    p_org_id: existing.org_id,
    p_action: "delete",
    p_entity_type: "members",
    p_entity_id: id,
    p_before_json: { user_id: existing.user_id, role: existing.role },
    p_after_json: null,
    p_actor_id: user.id,
  });

  return NextResponse.json({ ok: true });
}
