import { redirect } from "next/navigation";
import { cookies } from "next/headers";
import { supabaseServerRSC } from "@/lib/supabase/server-rsc";
import { OrgSwitcher } from "@/components/org/OrgSwitcher";
import { getCurrentUser } from "@/lib/get-current-user";
import { SessionProvider } from "@/components/providers/SessionProvider";
import { TopNav } from "@/components/layout/TopNav";
import { MobileBottomNav } from "@/components/layout/MobileBottomNav";
import { MobileHeaderMenu } from "@/components/layout/MobileHeaderMenu";
import { AccountMenu } from "@/components/layout/AccountMenu";
import { OBLogo } from "@/components/common/Logo";
import { DataError } from "@/components/common/DataError";
import { getOrgRoleForUser } from "@/lib/get-org-role";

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
  const orgRole = await getOrgRoleForUser(supabase, user.id, selectedOrgId);

  return (
    <div className="min-h-screen flex flex-col">
      <header className="fixed top-0 left-0 right-0 z-50 border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/80 md:sticky md:bg-background/80">
        <div className="mx-auto max-w-7xl px-3 sm:px-4 py-2.5 md:py-3 flex items-center gap-2 md:gap-3">
          <OBLogo />
          <div className="ml-auto flex items-center gap-2 md:gap-4">
            {/* Mobile: Menu button */}
            {!!orgs.length && (
              <MobileHeaderMenu
                orgs={orgs}
                currentOrgId={selectedOrgId}
                orgRole={orgRole}
              />
            )}
            {/* Desktop: Org switcher and account menu */}
            {!!orgs.length && (
              <div className="hidden md:flex items-center gap-2">
                <span className="text-[11px] font-medium uppercase tracking-wide text-muted-foreground">
                  Org
                </span>
                <OrgSwitcher orgs={orgs} currentId={selectedOrgId} />
              </div>
            )}
            <div className="hidden md:block">
              <AccountMenu />
            </div>
          </div>
        </div>

        {!!orgs.length && <TopNav orgRole={orgRole} />}
      </header>
      <main className="flex-1 pt-20 md:pt-0 pb-24 md:pb-6">
        <div className="mx-auto max-w-7xl px-3 sm:px-4 py-4 md:py-6">
          {error && (
            <div className="mb-4">
              <DataError
                title="We couldn't load your navigation."
                message="Your organizations may be unavailable until the connection or database issue is resolved."
              />
            </div>
          )}
          <SessionProvider user={userSnapshot}>{children}</SessionProvider>
        </div>
      </main>
      {!!orgs.length && <MobileBottomNav orgRole={orgRole} />}
    </div>
  );
}
