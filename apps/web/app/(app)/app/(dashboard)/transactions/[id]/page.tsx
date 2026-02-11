import { supabaseServerRSC } from "@/lib/supabase/server-rsc";
import { getSelectedOrg } from "@/lib/get-selected-org";
import { notFound } from "next/navigation";
import Link from "next/link";
import type { Transaction } from "@/lib/types";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { AttachmentsButton } from "@/components/transactions/AttachmentsButton";
import { ApproveTxButton } from "@/components/transactions/ApproveTxButton";
import { SubmitTxButton } from "@/components/transactions/SubmitTxButton";
import { ReturnTxButton } from "@/components/transactions/ReturnTxButton";
import { VoidTxButton } from "@/components/transactions/VoidTxButton";
import { money } from "@/lib/money";
import Image from "next/image";

export const dynamic = "force-dynamic";

export default async function TxDetail({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const { selected } = await getSelectedOrg();
  if (!selected) notFound();

  const supa = supabaseServerRSC();

  const [
    { data: txn },
    { data: fund },
    { data: cat },
    { data: attachments, count: attCount },
    { data: events },
  ] = await Promise.all([
    supa
      .from("transactions")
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
              .from("transactions")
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
              .from("transactions")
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
      .from("audit_events")
      .select(
        "id, created_at, actor_id, action, entity_type, entity_id, before_json, after_json"
      )
      .eq("entity_type", "transactions")
      .eq("entity_id", id)
      .order("created_at", { ascending: false })
      .limit(50),
  ]);

  if (!txn) notFound();

  const tx = txn as unknown as Transaction;

  const amountFmt = money.format(tx.amount_txn_cents, tx.txn_currency);

  console.log({attachments})

  return (
    <main className="mx-auto max-w-5xl py-6 space-y-6">
      <div className="flex items-center gap-2 text-sm text-muted-foreground">
        <Link href="/app/transactions" className="underline">
          Transactions
        </Link>
        <span>/</span>
        <span className="truncate">{tx.id}</span>
      </div>

      <header className="rounded-xl border p-5">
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
            <AttachmentsButton orgId={selected.id} txId={tx.id as string} />
          </div>
        </div>
      </header>

      <ActionBar tx={tx} />

      <Tabs defaultValue="details" className="space-y-4">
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
          <div className="rounded-xl border p-4">
            <AttachmentsButton orgId={selected.id} txId={tx.id as string} />
          </div>
          <div>{attachments?.map((att) => (<span key={att.id}><Image alt={att.file_name} src={`/${att.path}`} width={200} height={200}/></span>))}</div>
        </TabsContent>

        <TabsContent value="activity">
          <div className="rounded-xl border">
            <table className="w-full text-sm">
              <thead className="bg-muted/50 text-muted-foreground">
                <tr>
                  <th className="px-3 py-2 text-left">When</th>
                  <th className="px-3 py-2 text-left">Action</th>
                  <th className="px-3 py-2 text-left">Summary</th>
                </tr>
              </thead>
              <tbody>
                {(events ?? []).map((e) => (
                  <tr key={e.id} className="border-t">
                    <td className="px-3 py-2">
                      {new Date(e.created_at).toLocaleString()}
                    </td>
                    <td className="px-3 py-2">{e.action}</td>
                    <td className="px-3 py-2 truncate max-w-[560px]">
                      <code className="text-xs">
                        {JSON.stringify(e.after_json ?? e.before_json)?.slice(
                          0,
                          140
                        )}
                        {JSON.stringify(e.after_json ?? e.before_json ?? "").length! > 140
                          ? "…"
                          : ""}
                      </code>
                    </td>
                  </tr>
                ))}
                {(!events || events.length === 0) && (
                  <tr>
                    <td
                      colSpan={3}
                      className="px-3 py-4 text-sm text-center text-muted-foreground"
                    >
                      No activity yet.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </TabsContent>
      </Tabs>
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

function ActionBar({ tx }: { tx: Transaction }) {
  return (
    <div className="sticky top-0 z-10 -mx-2 flex flex-wrap items-center justify-between gap-2 bg-background/80 p-2 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="flex flex-wrap items-center gap-2">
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
