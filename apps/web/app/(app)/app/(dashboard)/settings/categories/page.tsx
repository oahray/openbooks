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
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div className="flex-1">
            <h1 className="font-heading text-3xl font-bold tracking-tight text-foreground">
              Categories
            </h1>
            <p className="mt-1 text-sm text-muted-foreground">
              Categories describe what each transaction is for in{" "}
              <span className="font-medium text-foreground">{selected.name}</span>{" "}
              (income vs expense).
            </p>
          </div>
          <div className="flex items-center justify-between">
            <ArchiveToggle />
            {!showArchived && <AddCategoryDialog orgId={selected.id} />}
          </div>
        </div>
      </header>

      {cats.length === 0 ? (
        <div className="rounded-xl border border-border bg-card p-8 text-center text-sm text-muted-foreground shadow-sm">
          {showArchived
            ? "No archived categories."
            : "No categories yet. Categories describe what money is for (for example Tithes, Rent, Salaries). Create your first category to start classifying transactions."}
        </div>
      ) : (
        <ul className="divide-y divide-border overflow-hidden rounded-xl border border-border bg-card shadow-sm">
          {cats.map((c) => (
            <li
              key={c.id}
              className="flex items-center justify-between gap-4 p-4 transition-colors hover:bg-muted/40 md:p-5"
            >
              <div>
                <div className="font-medium text-foreground">{c.name}</div>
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
