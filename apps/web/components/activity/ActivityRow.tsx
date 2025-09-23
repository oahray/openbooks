import { cn } from "@/lib/utils";

function capitalize(s?: string) {
  return (s?.[0]?.toUpperCase() ?? "") + (s?.slice(1) ?? "");
}

export function ActivityRow({ e }: { e: any }) {
  const summary = buildSummary(e);
  return (
    <li className="flex items-start justify-between gap-4 p-4">
      <div className="space-y-1">
        <div className="text-sm">
          <span className="font-medium">{capitalize(e.action) || "Event"}</span>
          {summary && (
            <span className="text-muted-foreground"> — {summary}</span>
          )}
        </div>
        <div className="text-xs text-muted-foreground">
          {new Date(e.created_at).toLocaleString()}
        </div>
      </div>

      <div
        className={cn(
          "text-xs text-muted-foreground",
          !e.actor_email && "hidden"
        )}
      >
        {e.actor_email}
      </div>
    </li>
  );
}

function buildSummary(e: any) {
  // Best-effort summary using common fields; adapt to your actual audit schema
  const entity = e.entity || e.table || e.resource;
  const name = e.meta?.name || e.meta?.title || e.meta?.label;
  const id = e.entity_id || e.row_id || e.meta?.id;
  let s = "";
  if (entity) s += `${entity}`;
  if (name) s += (s ? ": " : "") + name;
  if (!name && id) s += (s ? " #" : "#") + id;
  return s;
}
