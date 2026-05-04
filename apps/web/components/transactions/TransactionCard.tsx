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
  canShowSensitiveFields = true,
}: {
  tx: Transaction;
  fundName: string;
  categoryLabel: string;
  categoryTypeColorClass: string | null;
  baseCurrency: string | null;
  receiptCount: number;
  canShowSensitiveFields?: boolean;
}) {
  const primaryLabel = canShowSensitiveFields ? tx.memo || "—" : "Visible transaction";
  const secondaryLabel = canShowSensitiveFields
    ? [fundName, categoryLabel].join(" • ")
    : `${fundName} • ${categoryLabel} • Sensitive fields hidden`;

  return (
    <Link
      href={`/app/transactions/${tx.id}`}
      className="block space-y-2 rounded-lg border border-border bg-card p-4 transition-colors hover:bg-muted/50 active:bg-muted/70"
    >
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-xs text-muted-foreground">
              {new Date(tx.date).toLocaleDateString()}
            </span>
            <span
              className={cn(
                "inline-flex items-center rounded-full px-2 py-0.5 text-xs font-semibold capitalize",
                tx.status === "approved" && "bg-success/10 text-success",
                tx.status === "review" && "bg-warning/10 text-warning",
                tx.status === "draft" && "bg-muted text-muted-foreground"
              )}
            >
              {tx.status}
            </span>
          </div>
          <div className="mt-1 truncate font-semibold">{primaryLabel}</div>
          <div className="text-xs text-muted-foreground mt-1">
            {secondaryLabel}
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
