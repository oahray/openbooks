import { NextRequest, NextResponse } from "next/server";
import { supabaseServerRoute } from "@/lib/supabase/server-route";
import { getCurrentUser } from "@/lib/get-current-user";

export async function GET(
  req: NextRequest,
  ctx: { params: Promise<{ orgId: string }> }
) {
  const { orgId } = await ctx.params;
  const supabase = supabaseServerRoute();
  const user = await getCurrentUser();
  if (!user)
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const url = new URL(req.url);
  const page = Math.max(
    1,
    Number(url.searchParams.get("page") ?? "1") || 1
  );
  const pageSize = Math.min(
    100,
    Math.max(1, Number(url.searchParams.get("pageSize") ?? "25") || 25)
  );
  const offset = (page - 1) * pageSize;

  const [rpcResult, myMembership, countResult] = await Promise.all([
    supabase.rpc("app_org_members_list", {
      p_org_id: orgId,
      p_offset: offset,
      p_limit: pageSize,
    }),
    supabase
      .from("members")
      .select("role")
      .eq("org_id", orgId)
      .eq("user_id", user.id)
      .maybeSingle(),
    supabase
      .from("members")
      .select("*", { count: "exact", head: true })
      .eq("org_id", orgId),
  ]);

  const { data, error } = rpcResult;
  if (error) {
    if (error.message?.includes("Not a member")) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  const currentUserRole =
    ((myMembership.data as { role?: string } | null)?.role as string | null) ??
    null;
  const canManage = currentUserRole === "Owner";

  return NextResponse.json({
    members: data ?? [],
    total: countResult.count ?? (data?.length ?? 0),
    page,
    pageSize,
    current_user_role: currentUserRole,
    can_manage: canManage,
  });
}
