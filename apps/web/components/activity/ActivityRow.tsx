import { ActivityEvent } from "@/lib/types";
import { cn, formatDateTime } from "@/lib/utils";

function capitalize(s?: string) {
  return (s?.[0]?.toUpperCase() ?? "") + (s?.slice(1) ?? "");
}

type ActivityEventSnapshot = {
  status?: string;
  amount_txn_cents?: number;
  txn_currency?: string;
  file_name?: string;
  deleted_at?: string | null;
  name?: string;
  label?: string;
  title?: string;
};

export function summarizeActivity(e: ActivityEvent): string {
  const before = (e.before_json ?? {}) as ActivityEventSnapshot;
  const after = (e.after_json ?? {}) as ActivityEventSnapshot;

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

  // Members: joining the org
  if (e.entity_type === "members" && e.action === "insert") {
    return "joined the org";
  }

  // Attachments: show file name and action
  if (e.entity_type === "attachments") {
    const fileName = (after && after.file_name) || (before && before.file_name) || "";
    const shortId = e.entity_id?.slice(0, 8) ?? "";

    if (e.action === "insert") {
      return fileName ? `Attachment "${fileName}" uploaded` : `Attachment ${shortId} uploaded`;
    } else if (e.action === "update") {
      // Check if it's a soft delete (deleted_at changed from null to a timestamp)
      if (!before.deleted_at && after.deleted_at) {
        return fileName ? `Attachment "${fileName}" deleted` : `Attachment ${shortId} deleted`;
      }
      return fileName ? `Attachment "${fileName}" updated` : `Attachment ${shortId} updated`;
    }
    return fileName ? `Attachment "${fileName}"` : `Attachment ${shortId}`;
  }

  // Funds / categories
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
  const isMemberJoined =
    e.entity_type === "members" && e.action === "insert";
  return (
    <li className="flex items-start justify-between gap-4 p-4">
      <div className="space-y-1">
        <div className="text-sm">
          {isMemberJoined ? (
            <span className="font-medium">Joined the org</span>
          ) : (
            <>
              <span className="font-medium">{capitalize(e.action) || "Event"}</span>
              {summary && (
                <span className="text-muted-foreground"> — {summary}</span>
              )}
            </>
          )}
        </div>
        <div className="text-xs text-muted-foreground">
          {formatDateTime(e.created_at)}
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
