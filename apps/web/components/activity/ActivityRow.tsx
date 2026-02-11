import { ActivityEvent } from "@/lib/types";
import { cn } from "@/lib/utils";

function capitalize(s?: string) {
  return (s?.[0]?.toUpperCase() ?? "") + (s?.slice(1) ?? "");
}

export function summarizeActivity(e: ActivityEvent): string {
  const before: any = e.before_json ?? {};
  const after: any = e.after_json ?? {};

  // Transactions: call out status and amount changes explicitly
  if (e.entity_type === "transactions") {
    const shortId = e.entity_id?.slice(0, 8) ?? "";

    if (before.status && after.status && before.status !== after.status) {
      return `Transaction ${shortId} status ${before.status} → ${after.status}`;
    }

    if (
      typeof before.amount_txn_cents === "number" &&
      typeof after.amount_txn_cents === "number" &&
      before.amount_txn_cents !== after.amount_txn_cents
    ) {
      const currency = after.txn_currency || before.txn_currency || "";
      const fromAmt = (before.amount_txn_cents / 100).toFixed(2);
      const toAmt = (after.amount_txn_cents / 100).toFixed(2);
      return `Transaction ${shortId} amount ${fromAmt} → ${toAmt} ${currency}`;
    }
  }

  // Funds / categories: prefer name + action
  const entity = e.entity_type;
  const name =
    (after && (after.name || after.label || after.title)) ||
    (before && (before.name || before.label || before.title));
  const id = e.entity_id;

  let s = "";
  if (entity) s += `${entity}`;
  if (name) s += (s ? ": " : "") + name;
  if (!name && id) s += (s ? " #" : "#") + id;
  return s;
}

export function ActivityRow({ e }: { e: ActivityEvent }) {
  const summary = summarizeActivity(e);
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
