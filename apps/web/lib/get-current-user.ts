
import { supabaseServer } from "@/lib/superbase-server";

export async function getCurrentUser() {
  const supabase = supabaseServer();
  const {
    data: { user },
  } = await supabase.auth.getUser()

  return user
}