import { supabaseServerRSC } from "@/lib/supabase/server-rsc";
import { getSelectedOrg } from "@/lib/get-selected-org";
import { getOrgRoleForUser } from "@/lib/get-org-role";
import { notFound } from "next/navigation";
import Link from "next/link";
import type { Transaction, Category, ActivityEvent } from "@/lib/types";
import { TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { TransactionTabs } from "@/components/transactions/TransactionTabs";
import { AttachmentsButton } from "@/components/transactions/AttachmentsButton";
import { ApproveTxButton } from "@/components/transactions/ApproveTxButton";
import { SubmitTxButton } from "@/components/transactions/SubmitTxButton";
import { ReturnTxButton } from "@/components/transactions/ReturnTxButton";
import { VoidTxButton } from "@/components/transactions/VoidTxButton";
import { EditTransactionDialog } from "@/components/transactions/EditTransactionDialog";
import { money } from "@/lib/money";
import { ExpandableActivityRow } from "@/components/activity/ExpandableActivityRow";
import { PaginationControls } from "@/components/common/PaginationControl";
import { AttachmentList, type AttachmentRow } from "@/components/attachments/AttachmentList";
import { ReceiptsFAB } from "@/components/layout/ReceiptsFAB";
import {
  ChevronRight,
  Check,
  FileText,
  Pencil,
  Trash2,
  ShieldCheck,
} from "lucide-react";
import { cn, formatDateTime } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function TxDetail({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ [k: string]: string | string[] | undefined }>;
}) {
  const { id } = await params;
  const sp = await searchParams;
  const { selected } = await getSelectedOrg();
  if (!selected) notFound();

  const supa = supabaseServerRSC();

  const {
    data: { user },
  } = await supa.auth.getUser();
  const orgRole = await getOrgRoleForUser(supa, user?.id ?? "", selected.id);
  const canShowSensitiveFields = orgRole !== "Member";

  // Pagination for activity logs
  const pageSize = 20;
  const page = Number(sp.page ?? 1) || 1;
  const offset = (page - 1) * pageSize;

  const [
    { data: txn },
    { data: fund },
    { data: cat },
    { data: attachments, count: attCount },
    { data: funds },
    { data: categories },
  ] = await Promise.all([
    supa
      .from("transactions_v")
      .select("*")
      .eq("id", id)
      .eq("org_id", selected.id)
      .single(),
    supa
      .from("funds")
      .select("id,name")
      .eq(
        "id",
        (
          await (
            await supa
              .from("transactions_v")
              .select("fund_id")
              .eq("id", id)
              .single()
          ).data
        )?.fund_id ?? ""
      )
      .maybeSingle(),
    supa
      .from("categories")
      .select("id,name,type")
      .eq(
        "id",
        (
          await (
            await supa
              .from("transactions_v")
              .select("category_id")
              .eq("id", id)
              .single()
          ).data
        )?.category_id ?? ""
      )
      .maybeSingle(),
    supa
      .from("attachments")
      .select("id, path, file_name, content_type, size_bytes, uploaded_at", { count: "exact" })
      .eq("tx_id", id)
      .is("deleted_at", null)
      .order("uploaded_at", { ascending: false }),
    supa
      .from("funds")
      .select("id, name")
      .eq("org_id", selected.id)
      .is("archived_at", null)
      .order("name"),
    supa
      .from("categories")
      .select("id, name, type")
      .eq("org_id", selected.id)
      .is("archived_at", null)
      .order("name"),
  ]);

  if (!txn) notFound();

  const tx = txn as unknown as Transaction;

  // Get ALL attachment IDs (including deleted) for this transaction to include their audit events
  const { data: allAttachments } = await supa
    .from("attachments")
    .select("id")
    .eq("tx_id", id);
  const attachmentIds = (allAttachments ?? []).map(
    (att: { id: string }) => att.id
  );

  // Query audit events: transaction events OR attachment events for this transaction
  // We need to query both separately and merge since Supabase doesn't easily support complex OR with IN
  const [txEvents, attEvents] = await Promise.all([
    // Transaction events
    supa
      .from("audit_events")
      .select(
        "id, created_at, actor_id, action, entity_type, entity_id, before_json, after_json, actor_email:audit_events_actor_email"
      )
      .eq("org_id", selected.id)
      .eq("entity_type", "transactions")
      .eq("entity_id", id),
    // Attachment events (if any attachments exist)
    attachmentIds.length > 0
      ? supa
          .from("audit_events")
          .select(
            "id, created_at, actor_id, action, entity_type, entity_id, before_json, after_json, actor_email:audit_events_actor_email"
          )
          .eq("org_id", selected.id)
          .eq("entity_type", "attachments")
          .in("entity_id", attachmentIds)
      : Promise.resolve({ data: [] }),
  ]);

  // Merge and sort events
  const allEvents = [
    ...(txEvents.data ?? []),
    ...(attEvents.data ?? []),
  ] as ActivityEvent[];

  allEvents.sort(
    (a, b) =>
      new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
  );

  // Get total count for pagination
  const [txCount, attCountResult] = await Promise.all([
    supa
      .from("audit_events")
      .select("id", { count: "exact", head: true })
      .eq("org_id", selected.id)
      .eq("entity_type", "transactions")
      .eq("entity_id", id),
    attachmentIds.length > 0
      ? supa
          .from("audit_events")
          .select("id", { count: "exact", head: true })
          .eq("org_id", selected.id)
          .eq("entity_type", "attachments")
          .in("entity_id", attachmentIds)
      : Promise.resolve({ count: 0 }),
  ]);

  const eventsCount = (txCount.count ?? 0) + (attCountResult.count ?? 0);

  // Apply pagination to merged results
  const events = allEvents.slice(offset, offset + pageSize);
  const timelinePreview = allEvents.slice(0, 3);

  const amountFmt = money.format(tx.amount_txn_cents, tx.txn_currency);
  const categoryLine = cat
    ? `${cat.name} (${cat.type})`
    : "—";
  const shortRef = `TX · ${(tx.id as string).slice(0, 8)}`;

  return (
    <main className="mx-auto max-w-4xl px-1 py-6 space-y-8 sm:px-0">
      <div className="flex items-center gap-1.5 text-[13px] leading-[18px] text-muted-foreground">
        <Link
          href="/app/transactions"
          className="hover:text-foreground transition-colors"
        >
          Transactions
        </Link>
        <ChevronRight className="h-3.5 w-3.5 shrink-0 opacity-70" aria-hidden />
        <span className="truncate font-mono text-xs">{shortRef}</span>
      </div>

      <header className="space-y-6">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="font-heading text-3xl font-bold tracking-tight text-foreground md:text-[30px] md:leading-9">
              {shortRef}
            </h1>
            <StatusBadge status={tx.status} />
          </div>
          <ActionBar
            tx={tx}
            org={selected}
            funds={(funds ?? []) as { id: string; name: string }[]}
            categories={(categories ?? []) as Category[]}
          />
        </div>
      </header>

      <TransactionTabs defaultTab="details">
        <TabsList className="flex h-auto w-full justify-start gap-8 rounded-none border-b border-border bg-transparent p-0">
          <TabsTrigger
            value="details"
            className="rounded-none border-b-2 border-transparent bg-transparent px-0 pb-4 pt-0 text-base font-medium text-muted-foreground shadow-none data-[state=active]:border-primary data-[state=active]:bg-transparent data-[state=active]:font-bold data-[state=active]:text-foreground data-[state=active]:shadow-none"
          >
            Details
          </TabsTrigger>
          <TabsTrigger
            value="receipts"
            className="rounded-none border-b-2 border-transparent bg-transparent px-0 pb-4 pt-0 text-base font-medium text-muted-foreground shadow-none data-[state=active]:border-primary data-[state=active]:bg-transparent data-[state=active]:font-bold data-[state=active]:text-foreground data-[state=active]:shadow-none"
          >
            Receipts ({attCount ?? 0})
          </TabsTrigger>
          <TabsTrigger
            value="activity"
            className="rounded-none border-b-2 border-transparent bg-transparent px-0 pb-4 pt-0 text-base font-medium text-muted-foreground shadow-none data-[state=active]:border-primary data-[state=active]:bg-transparent data-[state=active]:font-bold data-[state=active]:text-foreground data-[state=active]:shadow-none"
          >
            Activity logs
          </TabsTrigger>
        </TabsList>

        <TabsContent value="details" className="mt-6">
          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            <div className="md:col-span-2 rounded-xl border border-border bg-card p-6 shadow-sm">
              <h2 className="font-heading text-xl font-semibold text-foreground">
                Transaction details
              </h2>
              <div className="mt-6 grid grid-cols-1 gap-y-6 gap-x-8 sm:grid-cols-2">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                    Amount
                  </p>
                  <p className="mt-1 font-heading text-2xl font-semibold tracking-tight text-foreground">
                    {amountFmt}
                  </p>
                  <p className="mt-1 text-[13px] leading-[18px] text-muted-foreground italic">
                    {categoryLine}
                  </p>
                </div>
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                    Date
                  </p>
                  <p className="mt-1 text-base font-semibold text-foreground">
                    {new Date(tx.date).toLocaleDateString(undefined, {
                      year: "numeric",
                      month: "long",
                      day: "numeric",
                    })}
                  </p>
                </div>
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                    Fund
                  </p>
                  <div className="mt-1 flex items-center gap-2">
                    <span
                      className="h-3 w-3 shrink-0 rounded-full bg-primary"
                      aria-hidden
                    />
                    <span className="text-base font-medium text-foreground">
                      {fund?.name ?? "—"}
                    </span>
                  </div>
                </div>
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                    Category
                  </p>
                  <p className="mt-1 text-base font-medium text-foreground">
                    {cat?.name ?? "—"}
                  </p>
                </div>

                {tx.txn_currency !== selected.base_currency && (
                  <>
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                        {`FX rate (${tx.txn_currency} → ${selected.base_currency})`}
                      </p>
                      <p className="mt-1 text-base font-medium text-foreground">
                        {String(tx.fx_rate_to_base)}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                        Base amount
                      </p>
                      <p className="mt-1 text-base font-medium text-foreground">
                        {money.format(
                          tx.amount_base_cents,
                          selected.base_currency as string
                        )}
                      </p>
                    </div>
                  </>
                )}

                <div className="border-t border-border pt-4 sm:col-span-2">
                  <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                    Memo
                  </p>
                  <p className="mt-2 text-base leading-relaxed text-foreground">
                    {canShowSensitiveFields ? tx.memo ?? "—" : "—"}
                  </p>
                  {!canShowSensitiveFields && (
                    <p className="mt-2 text-xs text-muted-foreground">
                      Hidden for Members.
                    </p>
                  )}
                </div>
              </div>
            </div>

            <div className="flex flex-col gap-6">
              <div className="rounded-xl border border-border bg-card p-6 shadow-sm">
                <h2 className="font-heading text-xl font-semibold text-foreground">
                  Counterparty
                </h2>
                {canShowSensitiveFields ? (
                  <>
                    <div className="mt-4">
                      <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                        Entity
                      </p>
                      <p className="mt-1 text-base font-bold text-foreground">
                        {tx.counterparty?.trim() ? tx.counterparty : "—"}
                      </p>
                    </div>
                    <div className="mt-4">
                      <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                        Internal reference
                      </p>
                      <p className="mt-1 font-mono text-sm text-muted-foreground">
                        {(tx.id as string).slice(0, 8)}…
                      </p>
                    </div>
                  </>
                ) : (
                  <p className="mt-4 text-sm text-muted-foreground">
                    Counterparty details are hidden for Members.
                  </p>
                )}
              </div>

              <AuditCallout tx={tx} />

              <div className="rounded-xl border border-border bg-muted/30 p-4 text-sm">
                <p className="font-medium text-foreground">Record metadata</p>
                <dl className="mt-3 space-y-2 text-muted-foreground">
                  <div className="flex justify-between gap-4">
                    <dt>Currency</dt>
                    <dd className="font-medium text-foreground">
                      {tx.txn_currency}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-4">
                    <dt>Created</dt>
                    <dd className="text-right font-medium text-foreground">
                      {new Date(tx.created_at).toLocaleString()}
                    </dd>
                  </div>
                  {tx.status === "review" && !!tx.review_requested_at && (
                    <div className="flex justify-between gap-4">
                      <dt>Review requested</dt>
                      <dd className="text-right font-medium text-foreground">
                        {new Date(tx.review_requested_at).toLocaleString()}
                      </dd>
                    </div>
                  )}
                  {tx.status === "approved" && !!tx.approved_at && (
                    <div className="flex justify-between gap-4">
                      <dt>Approved</dt>
                      <dd className="text-right font-medium text-foreground">
                        {new Date(tx.approved_at).toLocaleString()}
                      </dd>
                    </div>
                  )}
                  {!!tx.voided_at && (
                    <div className="flex justify-between gap-4">
                      <dt>Voided</dt>
                      <dd className="text-right font-medium text-foreground">
                        {new Date(tx.voided_at).toLocaleString()}
                      </dd>
                    </div>
                  )}
                </dl>
              </div>
            </div>

            <LifecycleTimelineCard
              txId={id}
              events={timelinePreview}
              totalCount={eventsCount}
            />
          </div>
        </TabsContent>

        <TabsContent value="receipts" id="receipts" className="mt-6">
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-sm font-medium">Receipts</h3>
                <p className="text-xs text-muted-foreground mt-1">
                  {attCount ?? 0} {attCount === 1 ? "receipt" : "receipts"} attached to this transaction
                </p>
              </div>
              <AttachmentsButton orgId={selected.id} txId={tx.id as string} />
            </div>
            <AttachmentList
              attachments={(attachments ?? []) as AttachmentRow[]}
            />
          </div>
        </TabsContent>

        <TabsContent value="activity" className="mt-6">
          <div className="space-y-4">
            <div className="rounded-xl border">
              <table className="w-full text-sm">
                <thead className="bg-muted/50 text-muted-foreground">
                  <tr>
                    <th className="px-3 py-2 text-left">When</th>
                    <th className="px-3 py-2 text-left">Action</th>
                    <th className="px-3 py-2 text-left">Summary</th>
                    <th className="px-3 py-2 text-left">Actor</th>
                  </tr>
                </thead>
                <tbody>
                  {(events ?? []).map((e) => (
                    <ExpandableActivityRow key={e.id} e={e} />
                  ))}
                  {(!events || events.length === 0) && (
                    <tr>
                      <td
                        colSpan={4}
                        className="px-3 py-4 text-sm text-center text-muted-foreground"
                      >
                        No activity yet.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
            {eventsCount && eventsCount > pageSize && (
              <PaginationControls
                page={page}
                totalPages={Math.ceil(eventsCount / pageSize)}
                baseHref={`/app/transactions/${id}`}
                showPages
                siblingCount={1}
                boundaryCount={1}
              />
            )}
          </div>
        </TabsContent>
      </TransactionTabs>

      <ReceiptsFAB orgId={selected.id} txId={tx.id as string} />
    </main>
  );
}

function StatusBadge({ status }: { status: string }) {
  const title =
    status === "approved"
      ? "Approved • no further edits are allowed."
      : status === "review"
      ? "In review • approvers can approve, return, or void."
      : "Draft • you can still edit details or submit for review.";
  const styles =
    status === "approved"
      ? "border-success/20 bg-success/10 text-success"
      : status === "review"
      ? "border-warning/25 bg-warning/10 text-warning"
      : "border-border bg-muted/40 text-foreground";
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full border px-3 py-1 text-xs font-semibold uppercase tracking-wider",
        styles
      )}
      title={title}
    >
      {status === "approved" && (
        <Check className="h-3.5 w-3.5" aria-hidden strokeWidth={2.5} />
      )}
      <span className="capitalize">{status}</span>
    </span>
  );
}

function AuditCallout({ tx }: { tx: Transaction }) {
  if (tx.status === "approved" && !tx.voided_at) {
    return (
      <div className="rounded-xl border border-border bg-accent/60 p-6">
        <h3 className="text-sm font-bold text-foreground">
          Audit status
        </h3>
        <div className="mt-3 flex items-start gap-3">
          <ShieldCheck
            className="mt-0.5 h-5 w-5 shrink-0 text-foreground"
            aria-hidden
          />
          <p className="text-[13px] leading-[18px] text-muted-foreground">
            This transaction is approved
            {tx.approved_at
              ? ` (${new Date(tx.approved_at).toLocaleString()})`
              : ""}
            . Further edits are not allowed.
          </p>
        </div>
      </div>
    );
  }

  if (tx.status === "review") {
    return (
      <div className="rounded-xl border border-warning/20 bg-warning/5 p-6">
        <h3 className="text-sm font-bold text-foreground">Review status</h3>
        <p className="mt-2 text-[13px] leading-relaxed text-muted-foreground">
          This transaction is in review. Approvers can approve, return it to
          draft, or void it.
        </p>
      </div>
    );
  }

  return (
    <div className="rounded-xl border border-border bg-muted/20 p-6">
      <h3 className="text-sm font-bold text-foreground">Draft</h3>
      <p className="mt-2 text-[13px] leading-relaxed text-muted-foreground">
        This transaction is still a draft. Edit details, attach receipts, then
        submit for review when ready.
      </p>
    </div>
  );
}

function lifecycleEventTitle(e: ActivityEvent): string {
  if (e.entity_type === "attachments") {
    if (e.action === "insert") return "Receipt uploaded";
    if (e.action === "delete") return "Receipt removed";
    return "Receipt updated";
  }
  if (e.entity_type === "transactions") {
    if (e.action === "insert") return "Transaction created";
    if (e.action === "delete") return "Transaction removed";
    return "Transaction updated";
  }
  return e.action || "Event";
}

function LifecycleTimelineCard({
  txId,
  events,
  totalCount,
}: {
  txId: string;
  events: ActivityEvent[];
  totalCount: number;
}) {
  return (
    <div className="md:col-span-3 overflow-hidden rounded-xl border border-border bg-card shadow-sm">
      <div className="flex items-center justify-between border-b border-border bg-muted/30 px-6 py-4">
        <h3 className="font-heading text-base font-bold text-foreground">
          Lifecycle timeline
        </h3>
        <span className="text-[13px] text-muted-foreground">
          {totalCount} {totalCount === 1 ? "event" : "events"} total
        </span>
      </div>
      <div className="p-6">
        {events.length === 0 ? (
          <p className="text-sm text-muted-foreground">
            No activity for this transaction yet.
          </p>
        ) : (
          <div className="relative space-y-8 pl-8 before:absolute before:left-[11px] before:top-2 before:bottom-2 before:w-[2px] before:bg-border">
            {events.map((e, i) => {
              const Icon =
                e.entity_type === "attachments"
                  ? FileText
                  : e.action === "insert"
                  ? Check
                  : e.action === "delete"
                  ? Trash2
                  : Pencil;
              const primary = i === 0;
              return (
                <div key={e.id} className="relative">
                  <span
                    className={cn(
                      "absolute -left-8 flex h-6 w-6 items-center justify-center rounded-full border-2 bg-card z-10",
                      primary ? "border-primary" : "border-border"
                    )}
                  >
                    <Icon
                      className={cn(
                        "h-3.5 w-3.5",
                        primary ? "text-primary" : "text-muted-foreground"
                      )}
                      aria-hidden
                    />
                  </span>
                  <div className="flex flex-col gap-1">
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <p className="text-base font-bold text-foreground">
                        {lifecycleEventTitle(e)}
                      </p>
                      <p className="text-[13px] text-muted-foreground">
                        {formatDateTime(e.created_at)}
                      </p>
                    </div>
                    <p className="text-sm text-muted-foreground">
                      {e.actor_email ? (
                        <>
                          By{" "}
                          <span className="font-semibold text-foreground">
                            {e.actor_email}
                          </span>
                        </>
                      ) : (
                        <span className="text-muted-foreground">
                          Actor not shown
                        </span>
                      )}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        )}
        {totalCount > 0 && (
          <div className="mt-6 border-t border-border pt-4">
            <Link
              href={`/app/transactions/${txId}?tab=activity`}
              className="text-sm font-medium text-primary underline-offset-4 hover:underline"
            >
              View full activity log
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}

function ActionBar({
  tx,
  org,
  funds,
  categories,
}: {
  tx: Transaction;
  org: { id: string; name: string; base_currency: string | null } | null;
  funds: { id: string; name: string }[];
  categories: Category[];
}) {
  if (!org) return null;
  return (
    <div className="flex w-full flex-col gap-3 md:w-auto md:items-end">
      <div className="flex flex-wrap items-center justify-end gap-2">
        {(tx.status === "draft" || tx.status === "review") && (
          <EditTransactionDialog
            org={org}
            tx={tx}
            funds={funds}
            categories={categories}
          />
        )}
        {tx.status === "draft" && (
          <>
            <SubmitTxButton id={tx.id as string} />
            <VoidTxButton id={tx.id as string} />
          </>
        )}
        {tx.status === "review" && (
          <>
            <ApproveTxButton id={tx.id as string} />
            <ReturnTxButton id={tx.id as string} />
            <VoidTxButton id={tx.id as string} />
          </>
        )}
      </div>
      <p className="max-w-md text-right text-xs text-muted-foreground md:max-w-sm">
        {tx.status === "draft" &&
          "Draft: you can still edit details or submit for review."}
        {tx.status === "review" &&
          "Review: approvers can approve, return to draft, or void this transaction."}
        {tx.status === "approved" &&
          "Approved: this transaction is locked and cannot be edited."}
      </p>
    </div>
  );
}
