import { supabaseServerRSC } from "@/lib/supabase/server-rsc";

export async function getCurrentUser() {
  const supabase = supabaseServerRSC();
  const {
    data: { user },
  } = await supabase.auth.getUser()

  return user
}