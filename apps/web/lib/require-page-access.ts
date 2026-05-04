import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/get-current-user";
import { supabaseServerRSC } from "@/lib/supabase/server-rsc";
import { getOrgRoleForUser } from "@/lib/get-org-role";
import type { OrgRole } from "@/lib/types";

/**
 * Server guard for dashboard pages.
 *
 * - If `selectedOrgId` is null, returns null and lets the caller render its
 *   "select an organization" empty state (no role to check yet).
 * - Otherwise loads the user's role for that org and redirects to `/app`
 *   when the predicate rejects it. Use the same predicates that drive the
 *   navigation in `lib/nav-access.ts` so visible links and reachable URLs
 *   stay in sync.
 */
export async function requireOrgRoleAccess(
  selectedOrgId: string | null,
  predicate: (role: OrgRole | null) => boolean
): Promise<OrgRole | null> {
  if (!selectedOrgId) return null;

  const user = await getCurrentUser();
  if (!user) redirect("/auth");

  const supabase = supabaseServerRSC();
  const role = await getOrgRoleForUser(supabase, user.id, selectedOrgId);
  if (!predicate(role)) redirect("/app");

  return role;
}
