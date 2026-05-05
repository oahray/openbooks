import { money } from "@/lib/money";
import { PercentBar } from "./PercentBar";

export function FundBreakdownCard({
  fundName,
  income,
  expense,
  net,
  baseCurrency,
  totalIncome,
  totalExpense,
  totalAbsNet,
}: {
  fundName: string;
  income: number;
  expense: number;
  net: number;
  baseCurrency: string;
  totalIncome: number;
  totalExpense: number;
  totalAbsNet: number;
}) {
  return (
    <div className="space-y-3 rounded-xl border border-border bg-card p-4 shadow-sm">
      <div className="font-heading font-semibold text-foreground">{fundName}</div>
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
