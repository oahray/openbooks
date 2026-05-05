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
  searchParams: Promise<{ [k: string]: string | string[] | undefined }>;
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
  const sp = await searchParams;
  const showArchived = sp.archived === "1";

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
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div className="flex-1">
            <h1 className="font-heading text-3xl font-bold tracking-tight text-foreground">
              Funds
            </h1>
            <p className="mt-1 text-sm text-muted-foreground">
              Funds are named buckets of money in{" "}
              <span className="font-medium text-foreground">{selected.name}</span>{" "}
              (for example{" "}
              <span className="italic">&quot;General&quot;, &quot;Building&quot;, or &quot;Benevolence&quot;</span>
              ).
            </p>
          </div>
          <div className="flex items-center justify-between">
            <ArchiveToggle />
            {!showArchived && <AddFundDialog orgId={selected.id} />}
          </div>
        </div>
      </header>

      {funds.length === 0 ? (
        <div className="rounded-xl border border-border bg-card p-8 text-center text-sm text-muted-foreground shadow-sm">
          {showArchived
            ? "No archived funds."
            : "No funds yet. Funds are buckets of money you want to track separately (for example General, Building, or Benevolence). Create your first fund to get started."}
        </div>
      ) : (
        <ul className="divide-y divide-border overflow-hidden rounded-xl border border-border bg-card shadow-sm">
          {funds.map((f) => (
            <li
              key={f.id}
              className="flex items-center justify-between gap-4 p-4 transition-colors hover:bg-muted/40 md:p-5"
            >
              <div>
                <div className="font-medium text-foreground">{f.name}</div>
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
