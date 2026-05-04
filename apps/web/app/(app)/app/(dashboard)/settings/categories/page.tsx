import { supabaseServerRSC } from "@/lib/supabase/server-rsc";
import { ConfirmArchive } from "@/components/common/ConfirmArchive";
import { ArchiveToggle } from "@/components/common/ArchiveToggle";
import { RestoreButton } from "@/components/common/RestoreButton";
import { getSelectedOrg } from "@/lib/get-selected-org";
import { Breadcrumbs } from "@/components/common/Breadcrumbs";
import { AddCategoryDialog } from "@/components/categories/AddCategoryDialog";
import { EditCategoryDialog } from "@/components/categories/EditCategoryDialog";
import { requireOrgRoleAccess } from "@/lib/require-page-access";
import { settingsShowsFundsCategoriesLinks } from "@/lib/nav-access";

export default async function CategoriesPage({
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
  const showArchived = (await searchParams).archived === "1";
  const query = () =>
    supabase
      .from("categories")
      .select("id, name, type, created_at, archived_at")
      .eq("org_id", selected.id)
      .order("created_at", { ascending: false });

  const { data, error } = await (showArchived
    ? query().not("archived_at", "is", "NULL")
    : query().is("archived_at", "NULL"));

  if (error) console.error(error);
  const cats = (data ?? []) as {
    id: string;
    name: string;
    type: string;
    created_at: string;
    archived_at: string | null;
  }[];

  return (
    <main className="space-y-6">
      <Breadcrumbs
        items={[
          { href: "/app", label: selected.name },
          { href: "/app/settings", label: "Settings" },
          { label: "Categories" },
        ]}
      />

      <header className="space-y-4">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div className="flex-1">
            <h2 className="text-2xl font-semibold">Categories</h2>
            <p className="text-sm text-muted-foreground mt-1">
              Categories describe what each transaction is for in{" "}
              <span className="font-medium">{selected.name}</span> (income vs
              expense).
            </p>
          </div>
          <div className="flex items-center justify-between">
            <ArchiveToggle />
            {!showArchived && <AddCategoryDialog orgId={selected.id} />}
          </div>
        </div>
      </header>

      {cats.length === 0 ? (
        <div className="rounded-xl border p-6 text-sm text-muted-foreground">
          {showArchived
            ? "No archived categories."
            : "No categories yet. Categories describe what money is for (for example Tithes, Rent, Salaries). Create your first category to start classifying transactions."}
        </div>
      ) : (
        <ul className="divide-y rounded-xl border">
          {cats.map((c) => (
            <li key={c.id} className="flex items-center justify-between p-4">
              <div>
                <div className="font-medium">{c.name}</div>
                <div className="text-xs text-muted-foreground">
                  {c.type.charAt(0).toUpperCase() + c.type.slice(1)} •{" "}
                  {new Date(c.created_at).toLocaleString()}
                </div>
              </div>
              {showArchived ? (
                <RestoreButton resource="categories" id={c.id} />
              ) : (
                <div className="flex items-center gap-2">
                  <EditCategoryDialog id={c.id} name={c.name} type={c.type} />
                  <ConfirmArchive resource="categories" id={c.id} />
                </div>
              )}
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}
