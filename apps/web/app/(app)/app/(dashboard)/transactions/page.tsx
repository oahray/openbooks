import { supabaseServerRSC } from "@/lib/supabase/server-rsc";
import { getSelectedOrg } from "@/lib/get-selected-org";
import { AddTransactionDialog } from "@/components/transactions/AddTransactionDialog";
import { TransactionFilters } from "@/components/transactions/TransactionFilters";
import { TransactionCard } from "@/components/transactions/TransactionCard";
import { MobileFAB } from "@/components/layout/MobileFAB";
import type { Category, Transaction, CategoryType } from "@/lib/types";
import { PaginationControls } from "@/components/common/PaginationControl";
import { money } from "@/lib/money";
import Link from "next/link";
import { Download, Paperclip } from "lucide-react";
import { DataError } from "@/components/common/DataError";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { getOrgRoleForUser } from "@/lib/get-org-role";

export const dynamic = "force-dynamic";

export default async function TransactionsPage({
  searchParams,
}: {
  searchParams: { [k: string]: string | string[] | undefined };
}) {
  const { selected, orgsLoadError } = await getSelectedOrg();
  if (orgsLoadError) {
    return (
      <main className="py-10">
        <DataError
          title="We couldn't load your organization."
          message="Transactions are unavailable until the organization query succeeds."
        />
      </main>
    );
  }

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

  // Fetch reference data (active only)
  const [
    { data: funds, error: fundsError },
    { data: categories, error: categoriesError },
  ] = await Promise.all([
    supabase
      .from("funds")
      .select("id, name")
      .eq("org_id", selected.id)
      .is("archived_at", null)
      .order("name"),
    supabase
      .from("categories")
      .select("id, name, type")
      .eq("org_id", selected.id)
      .is("archived_at", null)
      .order("name"),
  ]);

  const {
    status: statusParam,
    fund: fundParam,
    category: categoryParam,
    from,
    to,
    q,
    page: pageParam,
  } = await searchParams;

  // Filters
  const pageSize = 10;
  const page = Number(pageParam ?? 1) || 1;
  const offset = (page - 1) * pageSize;

  const status = statusParam === "all" ? "" : statusParam; // draft|review|approved|""
  const fund = fundParam === "all" ? "" : fundParam;
  const cat = categoryParam === "all" ? "" : categoryParam; // category_id
  const {
    data: { user },
  } = await supabase.auth.getUser();
  const orgRole = await getOrgRoleForUser(supabase, user?.id ?? "", selected.id);
  const canShowSensitiveFields = orgRole !== "Member";

  let query = supabase
    .from("transactions_v")
    .select(
      "id, created_at, date, status, memo, counterparty, amount_txn_cents, txn_currency, amount_base_cents, fund_id, category_id",
      { count: "exact" }
    )
    .eq("org_id", selected.id)
    .is("voided_at", null)
    .order("created_at", { ascending: false })
    .range(offset, offset + pageSize - 1);

  if (status) query = query.eq("status", status);
  if (fund) query = query.eq("fund_id", fund);
  if (cat) query = query.eq("category_id", cat);
  if (from) query = query.gte("date", from);
  if (to) query = query.lte("date", to);
  if (q && canShowSensitiveFields) {
    query = query.or(`memo.ilike.%${q}%,counterparty.ilike.%${q}%`);
  }

  const { data: txsRaw, count, error } = await query;

  if (fundsError || categoriesError || error) {
    console.error(fundsError ?? categoriesError ?? error);
    return (
      <main className="space-y-4 md:space-y-6">
        <h1 className="text-2xl font-semibold">Transactions</h1>
        <DataError
          title="We couldn't load transactions."
          message="Refresh the page after checking your connection and Supabase access."
        />
      </main>
    );
  }

  // For performance, only load attachment counts for transactions on this page
  const attachmentCounts = new Map<string, number>();
  if (txsRaw && txsRaw.length > 0) {
    const ids = (txsRaw as { id: string }[]).map((t) => t.id);
    const { data: attachmentsData } = await supabase
      .from("attachments")
      .select("tx_id, id")
      .is("deleted_at", null)
      .eq("org_id", selected.id)
      .in("tx_id", ids);

    (attachmentsData ?? []).forEach((r: { tx_id: string; id: string }) => {
      attachmentCounts.set(r.tx_id, (attachmentCounts.get(r.tx_id) ?? 0) + 1);
    });
  }

  const txs = (txsRaw ?? []) as unknown as Transaction[];

  const totalPages = Math.ceil((count ?? 0) / pageSize);

  const fundsMap = new Map<string, string>(
    (funds ?? []).map((f) => [f.id, f.name])
  );
  const catsLabelMap = new Map(
    (categories ?? []).map((c: Category) => [
      c.id,
      { label: c.name, type: c.type },
    ])
  );

  const categoryType = (categoryId: string) => {
    return catsLabelMap.get(categoryId)?.type as CategoryType;
  };

  const categoryTypeColorClass = (categoryId: string) => {
    switch (categoryType(categoryId)) {
      case "income":
        return "text-success";
      case "expense":
        return "text-destructive";
      default:
        return null;
    }
  };

  const categoryLabel = (categoryId: string): string => {
    return catsLabelMap.get(categoryId)?.label ?? "—";
  };

  return (
    <main className="space-y-6">
      <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
        <div>
          <h1 className="font-heading text-3xl font-bold tracking-tight text-foreground">
            Transactions
          </h1>
          <p className="mt-1 text-sm italic text-muted-foreground">
            Detailed ledger of all community financial movements.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Button asChild variant="outline" className="rounded-lg">
            <Link href="/app/reports">
              <Download className="size-4" aria-hidden />
              Export CSV
            </Link>
          </Button>
          <AddTransactionDialog
            org={selected}
            funds={funds ?? []}
            categories={categories ?? []}
            triggerLabel="Create Transaction"
          />
        </div>
      </div>

      <TransactionFilters
        funds={funds ?? []}
        categories={categories ?? []}
        canSearchSensitiveFields={canShowSensitiveFields}
      />

      {txs.length === 0 ? (
        <div className="rounded-xl border border-border bg-card p-8 text-center text-sm text-muted-foreground">
          No transactions match your filters.
        </div>
      ) : (
        <>
          {/* Mobile: Card view */}
          <div className="md:hidden space-y-3">
            {txs.map((t) => (
              <TransactionCard
                key={t.id}
                tx={t}
                fundName={fundsMap.get(t.fund_id) ?? "—"}
                categoryLabel={categoryLabel(t.category_id)}
                categoryTypeColorClass={categoryTypeColorClass(t.category_id)}
                baseCurrency={selected.base_currency}
                receiptCount={attachmentCounts.get(t.id as string) ?? 0}
                canShowSensitiveFields={canShowSensitiveFields}
              />
            ))}
          </div>

          {/* Desktop: Table view */}
          <div className="hidden overflow-x-auto rounded-xl border border-border md:block">
            <table className="w-full min-w-[980px] border-collapse text-left">
              <thead>
                <tr className="border-b border-border bg-muted/50">
                  <th className="px-6 py-4 text-xs font-semibold uppercase tracking-[0.05em] text-muted-foreground">
                    Date
                  </th>
                  <th className="px-6 py-4 text-xs font-semibold uppercase tracking-[0.05em] text-muted-foreground">
                    {canShowSensitiveFields ? "Memo / counterparty" : "Transaction"}
                  </th>
                  <th className="px-6 py-4 text-xs font-semibold uppercase tracking-[0.05em] text-muted-foreground">
                    Fund
                  </th>
                  <th className="px-6 py-4 text-xs font-semibold uppercase tracking-[0.05em] text-muted-foreground">
                    Category
                  </th>
                  <th className="px-6 py-4 text-right text-xs font-semibold uppercase tracking-[0.05em] text-muted-foreground">
                    Amount
                  </th>
                  <th className="px-6 py-4 text-center text-xs font-semibold uppercase tracking-[0.05em] text-muted-foreground">
                    Status
                  </th>
                  <th className="px-6 py-4 text-center text-xs font-semibold uppercase tracking-[0.05em] text-muted-foreground">
                    Receipts
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {txs.map((t) => {
                  const receiptCount = attachmentCounts.get(t.id as string) ?? 0;
                  const categoryTypeValue = categoryType(t.category_id);
                  const signedTxnCents =
                    categoryTypeValue === "expense"
                      ? -t.amount_txn_cents
                      : t.amount_txn_cents;
                  const signedBaseCents =
                    categoryTypeValue === "expense"
                      ? -t.amount_base_cents
                      : t.amount_base_cents;
                  const primaryLabel = canShowSensitiveFields
                    ? t.memo || "—"
                    : "Visible transaction";
                  const secondaryLabel = canShowSensitiveFields
                    ? t.counterparty || "—"
                    : "Sensitive fields hidden for Members";
                  return (
                    <tr
                      key={t.id}
                      className="group transition-colors hover:bg-muted/50"
                    >
                      <td className="px-6 py-4 text-sm text-muted-foreground">
                        <Link
                          href={`/app/transactions/${t.id}`}
                          className="underline-offset-4 hover:underline"
                        >
                          {formatDate(t.date)}
                        </Link>
                      </td>
                      <td className="max-w-[320px] px-6 py-4">
                        <Link
                          href={`/app/transactions/${t.id}`}
                          className="block font-semibold text-foreground underline-offset-4 hover:underline"
                          title={primaryLabel}
                        >
                          <span className="line-clamp-2">{primaryLabel}</span>
                        </Link>
                        <div className="mt-0.5 truncate text-sm text-muted-foreground">
                          {secondaryLabel}
                        </div>
                      </td>
                      <td className="px-6 py-4 text-sm text-foreground">
                        {fundsMap.get(t.fund_id) ?? "—"}
                      </td>
                      <td className="px-6 py-4 text-sm text-foreground">
                        {categoryLabel(t.category_id) ?? "—"}
                      </td>
                      <td
                        className={cn(
                          "px-6 py-4 text-right font-bold tabular-nums text-foreground",
                          categoryTypeColorClass(t.category_id)
                        )}
                      >
                        <div>{money.format(signedTxnCents, t.txn_currency)}</div>
                        {t.txn_currency !== selected.base_currency && (
                          <div className="text-xs font-normal text-muted-foreground">
                            ≈{" "}
                            {money.format(
                              signedBaseCents,
                              selected.base_currency as string
                            )}
                          </div>
                        )}
                      </td>
                      <td className="px-6 py-4 text-center">
                        <StatusBadge status={t.status} />
                      </td>
                      <td className="px-6 py-4 text-center">
                        {receiptCount > 0 ? (
                          <Link
                            href={`/app/transactions/${t.id}?tab=receipts`}
                            className="inline-flex items-center justify-center gap-1 text-muted-foreground transition-colors hover:text-primary"
                            aria-label={`${receiptCount} receipt${receiptCount === 1 ? "" : "s"}`}
                          >
                            <Paperclip className="size-4" aria-hidden />
                            <span className="text-xs font-bold">{receiptCount}</span>
                          </Link>
                        ) : (
                          <span className="inline-flex items-center justify-center gap-1 text-muted-foreground/40">
                            <Paperclip className="size-4" aria-hidden />
                            <span className="text-xs font-bold">0</span>
                          </span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </>
      )}

      {!!count && (
        <div className="mt-8 flex flex-col items-center justify-between gap-4 border-t border-border pt-6 sm:flex-row">
          <p className="text-sm text-muted-foreground">
            Showing{" "}
            <span className="font-bold text-foreground">{count === 0 ? 0 : offset + 1}</span>{" "}
            to{" "}
            <span className="font-bold text-foreground">
              {Math.min(offset + pageSize, count)}
            </span>{" "}
            of <span className="font-bold text-foreground">{count}</span>{" "}
            transactions
          </p>
          {count > pageSize && (
            <PaginationControls
              page={page}
              totalPages={totalPages}
              baseHref="/app/transactions"
              showPages
              siblingCount={1}
              boundaryCount={1}
            />
          )}
        </div>
      )}

      <MobileFAB
        org={selected}
        funds={funds ?? []}
        categories={categories ?? []}
      />
    </main>
  );
}

function StatusBadge({ status }: { status: Transaction["status"] }) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold capitalize",
        status === "approved" && "bg-success/10 text-success",
        status === "review" && "bg-warning/10 text-warning",
        status === "draft" && "bg-muted text-muted-foreground"
      )}
      title={
        status === "approved"
          ? "Approved transactions are locked and cannot be edited."
          : status === "review"
            ? "In review. Approvers can approve, return, or void."
            : "Draft. You can still edit or submit for review."
      }
    >
      {status}
    </span>
  );
}

function formatDate(date: string) {
  return new Date(date).toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}
