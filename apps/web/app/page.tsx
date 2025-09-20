// apps/web/app/page.tsx
import { redirect } from "next/navigation";
import { supabaseServer } from "@/lib/superbase-server";

export default async function Home() {
  const supabase = supabaseServer();
  const {
    data: { session },
  } = await supabase.auth.getSession();

  if (session) {
    redirect("/dashboard");
  } else {
    redirect("/auth");
  }
}
