import { redirect } from "next/navigation";
import { cookies } from 'next/headers'
import { supabaseServerRSC } from "@/lib/supabase/server-rsc";
import { OrgSwitcher } from "@/components/org/OrgSwitcher";
import { SignOutButton } from "@/components/ui/AuthButton";
import { getCurrentUser } from "@/lib/get-current-user";
import { SessionProvider } from "@/components/providers/SessionProvider";
import { TopNav } from "@/components/layout/TopNav";
import { OBLogo } from "@/components/common/Logo";

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const user = await getCurrentUser();
  if (!user) redirect("/auth");

  const userSnapshot = { id: user.id, email: user.email }

  const supabase = supabaseServerRSC();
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
          <OBLogo />
          <div className="ml-auto flex items-center gap-4">
            {!!orgs.length && (
              <div className="flex items-center gap-2">
                <span className="text-[11px] font-medium uppercase tracking-wide text-muted-foreground">
                  Org
                </span>
                <OrgSwitcher orgs={orgs} currentId={selectedOrgId} />
              </div>
            )}
            <SignOutButton />
          </div>
        </div>

        {!!orgs.length && <TopNav />}
      </header>
      <main className="mx-auto max-w-7xl px-4 py-6">
        <SessionProvider user={userSnapshot}>{children}</SessionProvider>
      </main>
    </div>
  );
}
