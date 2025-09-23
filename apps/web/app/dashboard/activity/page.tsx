import { supabaseServerRSC } from "@/lib/supabase-clients";
import { getSelectedOrg } from "@/lib/get-selected-org";
import { ActivityFilters } from "@/components/activity/ActivityFilters";
import { ActivityRow } from "@/components/activity/ActivityRow";
import { PaginationControls } from "@/components/common/PaginationControl";

export const dynamic = "force-dynamic"; // always reflect latest events

export default async function ActivityPage({
  searchParams,
}: {
  searchParams: { [k: string]: string | string[] | undefined };
}) {
  const { selected } = await getSelectedOrg();
  if (!selected) {
    return (
      <main className="py-10">
        <p className="text-sm text-muted-foreground">
          Select or create an organization first.
        </p>
      </main>
    );
  }

  const supabase = supabaseServerRSC();

  const limit = 2;
  const page = Number((await searchParams).page ?? 1) || 1;
  const offset = (page - 1) * limit;

  // parse filters coming from ActivityFilters
  const q = ((await searchParams).q as string) ?? "";
  const actionParam = ((await searchParams).action as string) ?? "";
  const action = actionParam === "all" ? "" : actionParam;
  const itemTypeParam = ((await searchParams).item_type as string) ?? "";
  const itemType = itemTypeParam === "all" ? "" : itemTypeParam;
  const from = ((await searchParams).from as string) ?? ""; // ISO, set by filters
  const to = ((await searchParams).to as string) ?? ""; // ISO, set by filters

  let query = supabase
    .from("audit_events")
    .select(
      "id, created_at, action, entity_table, entity_id, before_json, after_json, actor_email:audit_events_actor_email",
      { count: "exact" }
    )
    .eq("org_id", selected.id)
    .order("created_at", { ascending: false })
    .range(offset, offset + limit - 1);

  console.log({ itemType })

  if (from) query = query.gte("created_at", from);
  if (to) query = query.lte("created_at", to);
  if (action) query = query.eq("action", action);
  if (itemType) query = query.eq("entity_table", itemType);

  if (q) {
    query = query.or(`action.ilike.%${q}%,entity_table.ilike.%${q}%`);
  }

  const { data, count } = await query;
  const events = (data ?? []) as any[];

  const totalPages = Math.ceil((count ?? 0) / limit);

  return (
    <main className="mx-auto max-w-5xl py-4 space-y-6">
      {/* <div className="flex items-center justify-between"> */}
        <h1 className="flex flex-col text-2xl font-semibold">Activity</h1>
        <div className="flex items-center"><ActivityFilters/></div>
      {/* </div> */}

      {events.length === 0 ? (
        <div className="rounded-xl border p-6 text-sm text-muted-foreground">
          No activity yet.
        </div>
      ) : (
        <ul className="divide-y rounded-xl border">
          {events.map((e) => (
            <ActivityRow key={e.id} e={e} />
          ))}
        </ul>
      )}

      {!!count && count > limit && (
        <PaginationControls
          page={page}
          totalPages={totalPages}
          baseHref="/dashboard/activity"
          showPages
          siblingCount={1}
          boundaryCount={1}
        />
      )}
    </main>
  );
}
