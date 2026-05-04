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
import { Paperclip } from "lucide-react";
import { DataError } from "@/components/common/DataError";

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
    dateFrom,
    dateTo,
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
  if (dateFrom) query = query.gte("date", dateFrom);
  if (dateTo) query = query.lte("date", dateTo);
  if (q) query = query.or(`memo.ilike.%${q}%,counterparty.ilike.%${q}%`);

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
      { label: `${c.name} (${c.type})`, type: c.type },
    ])
  );

  const categoryType = (categoryId: string) => {
    return catsLabelMap.get(categoryId)?.type as CategoryType;
  };

  const categoryTypeColorClass = (categoryId: string) => {
    switch (categoryType(categoryId)) {
      case "income":
        return "text-green-600";
      case "expense":
        return "text-red-600";
      default:
        return null;
    }
  };

  const categoryLabel = (categoryId: string): string => {
    return catsLabelMap.get(categoryId)?.label ?? "—";
  };

  // Keep existing query params when paging
  const qp = new URLSearchParams();
  if (q) qp.set("q", q as string);
  if (status) qp.set("status", status as string);
  if (fund) qp.set("fund", fund as string);
  if (cat) qp.set("category", cat as string);
  if (dateFrom) qp.set("from", dateFrom as string);
  if (dateTo) qp.set("to", dateTo as string);

  return (
    <main className="space-y-4 md:space-y-6">
      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <h1 className="text-2xl font-semibold">Transactions</h1>
        <div className="flex items-center gap-2">
          <AddTransactionDialog
            org={selected}
            funds={funds ?? []}
            categories={categories ?? []}
          />
        </div>
      </div>

      <p className="text-xs text-muted-foreground">
        Working in <span className="font-medium">{selected.name}</span> • Base
        currency:{" "}
        <span className="font-mono">
          {selected.base_currency ?? "not set"}
        </span>
      </p>

      <TransactionFilters funds={funds ?? []} categories={categories ?? []} />

      {txs.length === 0 ? (
        <div className="rounded-xl border p-6 text-sm text-muted-foreground">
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
              />
            ))}
          </div>

          {/* Desktop: Table view */}
          <div className="hidden md:block overflow-x-auto rounded-xl border">
            <table className="w-full text-sm">
              <thead className="bg-muted/50 text-muted-foreground">
                <tr>
                  <th className="px-3 py-2 text-left">Date</th>
                  <th className="px-3 py-2 text-left">Fund</th>
                  <th className="px-3 py-2 text-left">Category</th>
                  <th className="px-3 py-2 text-left">Memo</th>
                  <th className="px-3 py-2 text-right">Amount</th>
                  <th className="px-3 py-2 text-left">Status</th>
                  <th className="px-3 py-2 text-right">Receipts</th>
                </tr>
              </thead>
              <tbody>
                {txs.map((t) => (
                  <tr key={t.id} className="border-t">
                    <td className="px-3 py-2">
                      <Link
                        href={`/app/transactions/${t.id}`}
                        className="underline"
                      >
                        {new Date(t.date).toLocaleDateString()}
                      </Link>
                    </td>
                    <td className="px-3 py-2">
                      {fundsMap.get(t.fund_id) ?? "—"}
                    </td>
                    <td className="px-3 py-2">
                      {categoryLabel(t.category_id) ?? "—"}
                    </td>
                    <td
                      className="px-3 py-2 max-w-[280px] truncate"
                      title={t.memo ?? ""}
                    >
                      {t.memo ?? "—"}
                    </td>
                    <td
                      className={`px-3 py-2 text-right tabular-nums ${categoryTypeColorClass(
                        t.category_id
                      )}`}
                    >
                      <div>{money.format(t.amount_txn_cents, t.txn_currency)}</div>
                      {t.txn_currency !== selected.base_currency && (
                        <div className="text-xs text-muted-foreground">
                          ≈{" "}
                          {money.format(
                            t.amount_base_cents,
                            selected.base_currency as string
                          )}
                        </div>
                      )}
                    </td>
                    <td className="px-3 py-2">
                      <span
                        className={`inline-flex items-center rounded-full border ${
                          t.status === "approved"
                            ? "border-green-600 text-green-600"
                            : null
                        } px-2 py-0.5 text-xs capitalize`}
                        title={
                          t.status === "approved"
                            ? "Approved transactions are locked and cannot be edited."
                            : t.status === "review"
                            ? "In review. Approvers can approve, return, or void."
                            : "Draft. You can still edit or submit for review."
                        }
                      >
                        {t.status}
                      </span>
                    </td>
                    <td className="px-3 py-2 text-right">
                      {!!attachmentCounts.get(t.id as string) && (
                        <Link
                          href={`/app/transactions/${t.id}?tab=receipts`}
                          className="inline-flex items-center gap-1 underline"
                        >
                          <Paperclip className="h-4 w-4" />
                          <span>
                            {" "}
                            view {attachmentCounts.get(t.id as string) ?? 0}
                          </span>
                        </Link>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}

      {!!count && count > pageSize && (
        <PaginationControls
          page={page}
          totalPages={totalPages}
          baseHref="/app/transactions"
          showPages
          siblingCount={1}
          boundaryCount={1}
        />
      )}

      <MobileFAB
        org={selected}
        funds={funds ?? []}
        categories={categories ?? []}
      />
    </main>
  );
}
