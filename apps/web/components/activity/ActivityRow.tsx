import Link from "next/link";
import type { LucideIcon } from "lucide-react";
import {
  Layers,
  Paperclip,
  Receipt,
  Tag,
  UserPlus,
  Wallet,
} from "lucide-react";
import { ActivityEvent } from "@/lib/types";
import { cn, formatDateTime } from "@/lib/utils";

function capitalize(s?: string) {
  return (s?.[0]?.toUpperCase() ?? "") + (s?.slice(1) ?? "");
}

function entityIcon(entityType: string): LucideIcon {
  switch (entityType) {
    case "transactions":
      return Receipt;
    case "funds":
      return Wallet;
    case "categories":
      return Tag;
    case "members":
      return UserPlus;
    case "attachments":
      return Paperclip;
    default:
      return Layers;
  }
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
  const Icon = entityIcon(e.entity_type);
  const shortEntityId = e.entity_id?.slice(0, 8) ?? "";

  return (
    <li className="group transition-colors hover:bg-muted/40">
      <div className="flex gap-4 p-4 md:gap-5 md:p-5">
        <div
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-border bg-muted/50 text-muted-foreground transition-colors group-hover:bg-muted"
          aria-hidden
        >
          <Icon className="h-4 w-4" />
        </div>

        <div className="min-w-0 flex-1 space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-full border border-border bg-muted/60 px-2.5 py-0.5 text-xs font-medium capitalize text-foreground">
              {e.entity_type?.replace(/_/g, " ") ?? "Record"}
            </span>
            {!isMemberJoined && (
              <span className="rounded-full border border-border px-2.5 py-0.5 text-xs font-medium capitalize text-muted-foreground">
                {e.action || "event"}
              </span>
            )}
            {e.entity_type === "transactions" && !!shortEntityId && (
              <Link
                href={`/app/transactions/${e.entity_id}`}
                className="font-mono text-xs font-medium text-primary underline-offset-4 hover:underline"
              >
                TX · {shortEntityId}
              </Link>
            )}
          </div>

          <div className="text-sm leading-snug">
            {isMemberJoined ? (
              <span className="font-semibold text-foreground">
                Joined the org
              </span>
            ) : (
              <>
                <span className="font-semibold text-foreground">
                  {capitalize(e.action) || "Event"}
                </span>
                {summary ? (
                  <span className="font-normal text-muted-foreground">
                    {" "}
                    — {summary}
                  </span>
                ) : null}
              </>
            )}
          </div>

          <p className="text-xs text-muted-foreground">
            {formatDateTime(e.created_at)}
          </p>
          {e.actor_email && (
            <p className="truncate text-xs text-muted-foreground sm:hidden">
              {e.actor_email}
            </p>
          )}
        </div>

        <div
          className={cn(
            "hidden max-w-[min(200px,40vw)] shrink-0 text-right text-xs text-muted-foreground sm:block",
            !e.actor_email && "hidden"
          )}
        >
          <span className="block truncate" title={e.actor_email ?? undefined}>
            {e.actor_email}
          </span>
        </div>
      </div>
    </li>
  );
}
