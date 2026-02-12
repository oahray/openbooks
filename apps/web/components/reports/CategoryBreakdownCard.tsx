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
    <div className="rounded-lg border p-4 space-y-3">
      <div>
        <div className="font-medium">{categoryName}</div>
        <div className="text-xs text-muted-foreground capitalize mt-0.5">{type}</div>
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
            <span className={`tabular-nums font-medium ${net >= 0 ? "text-green-600" : "text-red-600"}`}>
              {money.format(net, baseCurrency)}
            </span>
          </div>
          <PercentBar value={Math.abs(net)} total={totalAbsNet} />
        </div>
      </div>
    </div>
  );
}
