import { supabaseServerRSC } from "@/lib/supabase/server-rsc";
import { getSelectedOrg } from "@/lib/get-selected-org";
import { AddFundDialog } from "@/components/funds/AddFundDialog";
import { Breadcrumbs } from "@/components/common/Breadcrumbs";
import { ConfirmArchive } from "@/components/common/ConfirmArchive";
import { ArchiveToggle } from "@/components/common/ArchiveToggle";
import { RestoreButton } from "@/components/common/RestoreButton";
import { EditFundDialog } from "@/components/funds/EditFundDialog";
import { requireOrgRoleAccess } from "@/lib/require-page-access";
import { settingsShowsFundsCategoriesLinks } from "@/lib/nav-access";

export default async function FundsPage({
  searchParams,
}: {
  searchParams: { [k: string]: string | string[] | undefined };
}) {
  const { selected } = await getSelectedOrg();
  await requireOrgRoleAccess(
    selected?.id ?? null,
    settingsShowsFundsCategoriesLinks
  );
  if (!selected)
    return (
      <main className="py-10">
        <p className="text-sm text-muted-foreground">
          Select or create an organization first.
        </p>
      </main>
    );

  const supabase = supabaseServerRSC();
  const showArchived = searchParams.archived === "1";

  const query = () =>
    supabase
      .from("funds")
      .select("id, name, created_at, archived_at")
      .eq("org_id", selected.id)
      .order("created_at", { ascending: false });

  const { data, error } = await (showArchived
    ? query().not("archived_at", "is", "NULL")
    : query().is("archived_at", "NULL"));

  if (error) console.error(error);
  const funds = (data ?? []) as {
    id: string;
    name: string;
    created_at: string;
    archived_at: string | null;
  }[];

  return (
    <main className="space-y-6">
      <Breadcrumbs
        items={[
          { href: "/app", label: selected.name },
          { href: "/app/settings", label: "Settings" },
          { label: "Funds" },
        ]}
      />

      <header className="space-y-4">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div className="flex-1">
            <h2 className="text-2xl font-semibold">Funds</h2>
            <p className="text-sm text-muted-foreground mt-1">
              Funds are named buckets of money in{" "}
              <span className="font-medium">{selected.name}</span> (for example
              {'"General", "Building", or "Benevolence"'}).
            </p>
          </div>
          <div className="flex items-center justify-between">
            <ArchiveToggle />
            {!showArchived && <AddFundDialog orgId={selected.id} />}
          </div>
        </div>
      </header>

      {funds.length === 0 ? (
        <div className="rounded-xl border p-6 text-sm text-muted-foreground">
          {showArchived
            ? "No archived funds."
            : "No funds yet. Funds are buckets of money you want to track separately (for example General, Building, or Benevolence). Create your first fund to get started."}
        </div>
      ) : (
        <ul className="divide-y rounded-xl border">
          {funds.map((f) => (
            <li key={f.id} className="flex items-center justify-between p-4">
              <div>
                <div className="font-medium">{f.name}</div>
                <div className="text-xs text-muted-foreground">
                  {new Date(f.created_at).toLocaleString()}
                </div>
              </div>
              {showArchived ? (
                <RestoreButton resource="funds" id={f.id} />
              ) : (
                <div className="flex items-center gap-2">
                  <EditFundDialog id={f.id} name={f.name} />
                  <ConfirmArchive resource="funds" id={f.id} />
                </div>
              )}
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}
