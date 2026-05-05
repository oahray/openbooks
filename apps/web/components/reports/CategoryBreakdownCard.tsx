import { money } from "@/lib/money";
import { PercentBar } from "./PercentBar";

export function CategoryBreakdownCard({
  categoryName,
  type,
  income,
  expense,
  baseCurrency,
  totalIncome,
  totalExpense,
  totalAbsNet,
}: {
  categoryName: string;
  type: string;
  income: number;
  expense: number;
  baseCurrency: string;
  totalIncome: number;
  totalExpense: number;
  totalAbsNet: number;
}) {
  const net = income - expense;
  return (
    <div className="space-y-3 rounded-xl border border-border bg-card p-4 shadow-sm">
      <div>
        <div className="font-heading font-semibold text-foreground">{categoryName}</div>
        <div className="mt-0.5 text-xs capitalize text-muted-foreground">{type}</div>
      </div>
      <div className="space-y-2 text-sm">
        <div>
          <div className="flex items-center justify-between mb-1">
            <span className="text-muted-foreground">Income</span>
            <span className="tabular-nums font-medium">
              {money.format(income, baseCurrency)}
            </span>
          </div>
          <PercentBar value={income} total={totalIncome} />
        </div>
        <div>
          <div className="flex items-center justify-between mb-1">
            <span className="text-muted-foreground">Expenses</span>
            <span className="tabular-nums font-medium">
              {money.format(expense, baseCurrency)}
            </span>
          </div>
          <PercentBar value={expense} total={totalExpense} />
        </div>
        <div>
          <div className="flex items-center justify-between mb-1">
            <span className="text-muted-foreground">Net</span>
            <span
              className={`tabular-nums font-medium ${
                net >= 0 ? "text-success" : "text-destructive"
              }`}
            >
              {money.format(net, baseCurrency)}
            </span>
          </div>
          <PercentBar value={Math.abs(net)} total={totalAbsNet} />
        </div>
      </div>
    </div>
  );
}
