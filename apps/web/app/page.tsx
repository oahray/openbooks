import { redirect } from "next/navigation";
import { supabaseServerRSC } from "@/lib/supabase/server-rsc";

export default async function Home() {
  const supabase = supabaseServerRSC();
  const {
    data: { session },
  } = await supabase.auth.getSession();

  if (session) {
    redirect("/dashboard");
  } else {
    redirect("/auth");
  }
}
