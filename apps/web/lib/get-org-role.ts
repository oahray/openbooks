import type { SupabaseClient } from "@supabase/supabase-js";
import type { OrgRole } from "./types";

export async function getOrgRoleForUser(
  supabase: SupabaseClient,
  userId: string,
  orgId: string | null
): Promise<OrgRole | null> {
  if (!orgId) return null;
  const { data, error } = await supabase
    .from("members")
    .select("role")
    .eq("org_id", orgId)
    .eq("user_id", userId)
    .maybeSingle();
  if (error || !data?.role) return null;
  return data.role as OrgRole;
}
