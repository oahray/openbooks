import { redirect } from "next/navigation";
import { cookies } from 'next/headers'
import { supabaseServer } from "@/lib/superbase-server";
import { OrgSwitcher } from "@/components/org/OrgSwitcher";
import { SignOutButton } from "@/components/ui/AuthButton";
import { getCurrentUser } from "@/lib/get-current-user";
import { TopNav } from "@/components/layout/TopNav";

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const supabase = supabaseServer();
  const {
    data: { session },
  } = await supabase.auth.getSession();
  const user = await  getCurrentUser()
  if (!session || !user) redirect("/auth");

  const { data: orgsData, error } = await supabase
  .from("orgs")
  .select("id, name, members!inner(user_id)")
  .eq("members.user_id", user.id);

  if (error) console.error(error);

  const orgs = (orgsData ?? []) as { id: string; name: string }[];
  const selectedOrgId = (await cookies()).get("org_id")?.value || orgs[0]?.id || null;

  return (
    <div className="min-h-screen">
      <header className="sticky top-0 z-10 border-b bg-background/80 backdrop-blur">
        <div className="mx-auto max-w-7xl px-4 py-3 flex items-center gap-3">
          <div className="font-semibold">OpenBooks</div>
          <div className="ml-auto flex items-center gap-3">
            <OrgSwitcher orgs={orgs} currentId={selectedOrgId} />
            <SignOutButton />
          </div>
        </div>

        {/* <TopNav/> */}
      </header>
      <main className="mx-auto max-w-7xl px-4 py-6">
        {children}
      </main>
    </div>
  );
}
