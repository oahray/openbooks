import Link from "next/link";
import { Paperclip } from "lucide-react";
import { Transaction } from "@/lib/types";
import { money } from "@/lib/money";
import { cn } from "@/lib/utils";

export function TransactionCard({
  tx,
  fundName,
  categoryLabel,
  categoryTypeColorClass,
  baseCurrency,
  receiptCount,
}: {
  tx: Transaction;
  fundName: string;
  categoryLabel: string;
  categoryTypeColorClass: string | null;
  baseCurrency: string | null;
  receiptCount: number;
}) {
  return (
    <Link
      href={`/app/transactions/${tx.id}`}
      className="block rounded-lg border p-3 md:p-4 space-y-2 hover:bg-muted/50 active:bg-muted/70 transition-colors"
    >
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-xs text-muted-foreground">
              {new Date(tx.date).toLocaleDateString()}
            </span>
            <span
              className={cn(
                "inline-flex items-center rounded-full border px-2 py-0.5 text-xs capitalize",
                tx.status === "approved" && "border-green-600 text-green-600"
              )}
            >
              {tx.status}
            </span>
          </div>
          <div className="mt-1 font-medium truncate">{tx.memo || "—"}</div>
          <div className="text-xs text-muted-foreground mt-1">
            {fundName} • {categoryLabel}
          </div>
        </div>
        <div
          className={cn(
            "text-right tabular-nums flex-shrink-0",
            categoryTypeColorClass
          )}
        >
          <div className="font-medium">
            {money.format(tx.amount_txn_cents, tx.txn_currency)}
          </div>
          {tx.txn_currency !== baseCurrency && (
            <div className="text-xs text-muted-foreground">
              ≈ {money.format(tx.amount_base_cents, baseCurrency as string)}
            </div>
          )}
        </div>
      </div>
      {receiptCount > 0 && (
        <div className="flex items-center gap-1 text-xs text-muted-foreground pt-1 border-t">
          <Paperclip className="h-3 w-3" />
          <span>{receiptCount} receipt{receiptCount !== 1 ? "s" : ""}</span>
        </div>
      )}
    </Link>
  );
}
