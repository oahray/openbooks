import { supabaseServerRSC } from "@/lib/supabase/server-rsc";
import { getSelectedOrg } from "@/lib/get-selected-org";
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
import { summarizeActivity } from "@/components/activity/ActivityRow";
import { ExpandableActivityRow } from "@/components/activity/ExpandableActivityRow";
import { PaginationControls } from "@/components/common/PaginationControl";
import { AttachmentList, type AttachmentRow } from "@/components/attachments/AttachmentList";
import { ReceiptsFAB } from "@/components/layout/ReceiptsFAB";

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

  const amountFmt = money.format(tx.amount_txn_cents, tx.txn_currency);

  return (
    <main className="mx-auto max-w-5xl py-6 space-y-6">
      <div className="flex items-center gap-2 text-sm text-muted-foreground">
        <Link href="/app/transactions" className="underline">
          Transactions
        </Link>
        <span>/</span>
        <span className="truncate">{tx.id}</span>
      </div>

      <header className="rounded-xl border p-5 space-y-3">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <div className="text-3xl font-semibold leading-none">
              {amountFmt}
            </div>
            <div className="mt-1 text-sm text-muted-foreground">
              {fund?.name ?? "—"} • {cat ? `${cat.name} (${cat.type})` : "—"} •{" "}
              {new Date(tx.date).toLocaleDateString()}
            </div>
          </div>
          <div className="flex items-center gap-2">
            <StatusBadge status={tx.status} />
            {/* Manage Receipts only in Receipts tab on mobile to avoid duplicate entry points */}
            <div className="hidden md:block">
              <AttachmentsButton orgId={selected.id} txId={tx.id as string} />
            </div>
          </div>
        </div>
              <div className="text-xs text-muted-foreground">
                {(events ?? []).slice(0, 3).map((e) => {
                  const date = new Date(e.created_at);
                  const dateStr = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")} ${String(date.getHours()).padStart(2, "0")}:${String(date.getMinutes()).padStart(2, "0")}:${String(date.getSeconds()).padStart(2, "0")}`;
                  return (
                    <div key={e.id}>
                      {dateStr} —{" "}
                      <span className="font-medium">{e.action}</span>
                      {": "}
                  <span>{summarizeActivity(e)}</span>
                    </div>
                  );
                })}
                {(!events || events.length === 0) && (
                  <span>No activity for this transaction yet.</span>
                )}
              </div>
      </header>

      <ActionBar
        tx={tx}
        org={selected}
        funds={(funds ?? []) as { id: string; name: string }[]}
        categories={(categories ?? []) as Category[]}
      />

      <TransactionTabs defaultTab="details">
        <TabsList>
          <TabsTrigger value="details">Details</TabsTrigger>
          <TabsTrigger value="receipts">Receipts ({attCount ?? 0})</TabsTrigger>
          <TabsTrigger value="activity">Activity logs</TabsTrigger>
        </TabsList>

        <TabsContent value="details">
          <section className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Info label="Memo" value={tx.memo ?? "—"} />
            <Info label="Currency" value={tx.txn_currency} />
            {tx.txn_currency !== selected.base_currency && <Info label={`FX rate (${tx.txn_currency} → ${selected.base_currency})`} value={String(tx.fx_rate_to_base)} />}

            <Info
              label="Transaction Amount"
              value={money.format(tx.amount_txn_cents, tx.txn_currency)}
            />
            {tx.txn_currency !== selected.base_currency && <Info
              label="Base Amount"
              value={money.format(tx.amount_base_cents, selected.base_currency as string)}
            />}
            <Info
              label="Created"
              value={new Date(tx.created_at).toLocaleString()}
            />
            {tx.status === "review" && <Info
              label="Review requested at"
              value={new Date(tx.review_requested_at ?? "").toLocaleString()}
            />}
            {tx.status === "approved" && <Info
              label="Approved at"
              value={new Date(tx.approved_at ?? "").toLocaleString()}
            />}
            {!!tx.voided_at && <Info
              label="Voided at"
              value={new Date(tx.approved_at ?? "").toLocaleString()}
            />}
          </section>
        </TabsContent>

        <TabsContent value="receipts" id="receipts">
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

        <TabsContent value="activity">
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
  return (
    <span
      className="inline-flex items-center rounded-full border px-2 py-0.5 text-xs capitalize"
      title={title}
    >
      {status}
    </span>
  );
}

function Info({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="rounded-lg border p-3">
      <div className="text-xs text-muted-foreground">{label}</div>
      <div className="mt-1">{value}</div>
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
    <div className="-mx-2 flex flex-wrap items-center justify-between gap-2 bg-background/80 p-2 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="flex flex-wrap items-center gap-2">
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
      <div className="text-xs text-muted-foreground">
        {tx.status === "draft" &&
          "Draft: you can still edit details or submit for review."}
        {tx.status === "review" &&
          "Review: approvers can approve, return to draft, or void this transaction."}
        {tx.status === "approved" &&
          "Approved: this transaction is locked and cannot be edited."}
      </div>
    </div>
  );
}
