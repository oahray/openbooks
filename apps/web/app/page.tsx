// apps/web/app/page.tsx
import { redirect } from "next/navigation";
import { supabaseServerRSC } from "@/lib/supabase-clients";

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
