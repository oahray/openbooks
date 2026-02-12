import { supabaseServerRSC } from "@/lib/supabase/server-rsc";
import { getSelectedOrg } from "@/lib/get-selected-org";
import { ActivityFilters } from "@/components/activity/ActivityFilters";
import { ActivityRow } from "@/components/activity/ActivityRow";
import { PaginationControls } from "@/components/common/PaginationControl";
import { ActivityEvent } from "@/lib/types";

export const dynamic = "force-dynamic"; // always reflect latest events

export default async function ActivityPage({
  searchParams,
}: {
  searchParams: { [k: string]: string | string[] | undefined };
}) {
  type ActivityDateRangeParams = {
    from?: string | string[];
    to?: string | string[];
  };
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

  const limit = 25;
  const sp = await searchParams;
  const page = Number(sp.page ?? 1) || 1;
  const offset = (page - 1) * limit;

  const { q, action: actionParam, item_type: itemTypeParam } = sp;
  let { from } = sp as ActivityDateRangeParams;
  const { to } = sp as ActivityDateRangeParams;

  // Default to recent history (last 90 days) to keep this view fast for large orgs
  if (!from && !to) {
    const d = new Date();
    d.setDate(d.getDate() - 90);
    from = d.toISOString();
  }
  const action = actionParam === "all" ? "" : actionParam;
  const itemType = itemTypeParam === "all" ? "" : itemTypeParam;

  let query = supabase
    .from("audit_events")
    .select(
      "id, created_at, action, entity_type, entity_id, before_json, after_json, actor_email:audit_events_actor_email",
      { count: "exact" }
    )
    .eq("org_id", selected.id)
    .order("created_at", { ascending: false })
    .range(offset, offset + limit - 1);

  if (from) query = query.gte("created_at", Array.isArray(from) ? from[0] : from);
  if (to) query = query.lte("created_at", Array.isArray(to) ? to[0] : to);
  if (action) query = query.eq("action", action);
  if (itemType) query = query.eq("entity_type", itemType);

  if (q) {
    query = query.or(`action.ilike.%${q}%,entity_type.ilike.%${q}%`);
  }

  const { data, count } = await query;
  const events = (data ?? []) as unknown as ActivityEvent[];

  const totalPages = Math.ceil((count ?? 0) / limit);

  return (
    <main className="mx-auto max-w-5xl py-4 space-y-6">
      <div className="flex flex-col gap-1">
        <h1 className="text-2xl font-semibold">Activity</h1>
        <p className="text-xs text-muted-foreground">
          Showing recent activity{!sp.from && !sp.to ? " (last 90 days)" : ""}.
        </p>
      </div>
      <div className="flex items-center"><ActivityFilters/></div>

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
          baseHref="/app/activity"
          showPages
          siblingCount={1}
          boundaryCount={1}
        />
      )}
    </main>
  );
}
