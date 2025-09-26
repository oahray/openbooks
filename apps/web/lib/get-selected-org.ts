import { cookies } from "next/headers";
import { supabaseServerRSC } from "@/lib/supabase/server-rsc";
import { getCurrentUser } from "@/lib/get-current-user"
import { Org } from "./types";

export async function getSelectedOrg() {
  const supabase = supabaseServerRSC();

  // 1) load all orgs the user belongs to
  const {
    data: { session },
  } = await supabase.auth.getSession();
  const user = await getCurrentUser()

  if (!session || !user) return { orgs: [], selected: null as null };

  const { data: orgsData, error } = await supabase
    .from("orgs")
    .select("id, name, base_currency, members!inner(user_id)")
    .eq("members.user_id", user.id);

  if (error) {
    console.error(error);
    return { orgs: [], selected: null as null };
  }

  const orgs = (orgsData ?? []).map((o: Org) => ({
    id: o.id as string,
    name: o.name as string,
    base_currency: o.base_currency as string | null,
  }));

  const cookieId = (await cookies()).get("org_id")?.value ?? null;
  const selected =
    (cookieId && orgs.find((o) => o.id === cookieId)) || orgs[0] || null;

  return { orgs, selected };
}
