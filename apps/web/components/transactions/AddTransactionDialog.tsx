"use client";
import * as React from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from "@/components/ui/select";
import {
  Dialog,
  DialogTrigger,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { useRouter } from "next/navigation";
import { CURRENCIES } from "@/lib/money";
import { Category, DialogTriggerVariant, Fund, Org } from "@/lib/types";

export function AddTransactionDialog({
  org,
  funds,
  categories,
  triggerType = "default",
  triggerLabel = "New transaction",
  open: controlledOpen,
  onOpenChange: controlledOnOpenChange,
}: {
  org: Org;
  funds: Fund[];
  categories: Category[];
  triggerType?: string;
  triggerLabel?: string;
  /** When set, dialog is controlled and no trigger button is rendered (for FAB/speed-dial). */
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
}) {
  const [internalOpen, setInternalOpen] = React.useState(false);
  const isControlled = controlledOnOpenChange != null;
  const open = isControlled ? (controlledOpen ?? false) : internalOpen;
  const setOpen = isControlled ? (controlledOnOpenChange ?? (() => {})) : setInternalOpen;
  const [fundId, setFundId] = React.useState<string>(funds[0]?.id ?? "");
  const [catId, setCatId] = React.useState<string>("");
  const [amount, setAmount] = React.useState<string>("");
  const [currency, setCurrency] = React.useState<string>(
    org.base_currency ?? "USD"
  );
  const [fxRate, setFxRate] = React.useState<string>("1");
  const [counterparty, setCounterparty] = React.useState("");
  const [description, setDescription] = React.useState("");
  const [date, setDate] = React.useState<string>(
    new Date().toISOString().slice(0, 10)
  );
  const [loading, setLoading] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const router = useRouter();

  const fxRateLabel = () => {
    if (!currency || currency === org.base_currency) return "FX rate";

    return `FX rate (${currency} to ${org.base_currency})`;
  };

  const resetForm = () => {
    setFundId(funds[0]?.id ?? "");
    setCatId("");
    setAmount("");
    setCurrency(org.base_currency ?? "USD");
    setFxRate("1");
    setCounterparty("");
    setDescription("");
    setDate(new Date().toISOString().slice(0, 10));
  };

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    const rate =
      currency === org.base_currency
        ? 1
        : Number.parseFloat(fxRate || "1");

    const body = {
      org_id: org.id,
      fund_id: fundId,
      category_id: catId,
      amount: Number.parseFloat(amount), // decimal
      currency,
      fx_rate: rate,
      date,
      counterparty: counterparty || null,
      memo: description || null,
    };

    const res = await fetch("/api/transactions", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });

    setLoading(false);
    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      setError(data?.error ?? "Failed to create transaction");
      return;
    }
    setOpen(false);
    resetForm();
    router.refresh();
  };

  const incomeCats = categories.filter((c) => c.type === "income");
  const expenseCats = categories.filter((c) => c.type === "expense");

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      {!isControlled && (
        <DialogTrigger asChild>
          <Button variant={triggerType as DialogTriggerVariant}>{triggerLabel}</Button>
        </DialogTrigger>
      )}
      <DialogContent>
        <DialogHeader>
          <DialogTitle>New transaction</DialogTitle>
          <DialogDescription>
            Add an income or expense for this org.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={onSubmit} className="space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label>Fund</Label>
              <Select value={fundId} onValueChange={setFundId}>
                <SelectTrigger>
                  <SelectValue placeholder="Select fund" />
                </SelectTrigger>
                <SelectContent>
                  {funds.map((f) => (
                    <SelectItem key={f.id} value={f.id as string}>
                      {f.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>Category</Label>
              <Select value={catId} onValueChange={setCatId}>
                <SelectTrigger>
                  <SelectValue placeholder="Select category" />
                </SelectTrigger>
                <SelectContent>
                  {incomeCats.length > 0 && (
                    <div className="px-2 py-1 text-xs text-muted-foreground">
                      Income
                    </div>
                  )}
                  {incomeCats.map((c) => (
                    <SelectItem key={c.id} value={c.id as string}>
                      {c.name}
                    </SelectItem>
                  ))}
                  {expenseCats.length > 0 && (
                    <div className="px-2 py-1 text-xs text-muted-foreground">
                      Expense
                    </div>
                  )}
                  {expenseCats.map((c) => (
                    <SelectItem key={c.id} value={c.id as string}>
                      {c.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>Amount</Label>
              <Input
                inputMode="decimal"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                required
              />
            </div>

            <div className="space-y-2">
              <Label>Transaction currency</Label>
              <Select
                value={currency}
                onValueChange={(val) => {
                  setCurrency(val);
                  if (val === org.base_currency) {
                    setFxRate("1");
                  } else if (currency === org.base_currency) {
                    // moving away from base: clear rate so user has to think about it
                    setFxRate("");
                  }
                }}
              >
                <SelectTrigger className="">
                  <SelectValue placeholder="Select currency" />
                </SelectTrigger>
                <SelectContent>
                  {CURRENCIES.map((c) => (
                    <SelectItem key={c} value={c}>
                      {c}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {currency !== org.base_currency && (
              <div className="space-y-2">
                <Label>{fxRateLabel()}</Label>
                <Input
                  inputMode="decimal"
                  value={fxRate}
                  onChange={(e) => setFxRate(e.target.value)}
                />
              </div>
            )}

            <div className="space-y-2">
              <Label>Date</Label>
              <Input
                type="date"
                value={date}
                max={new Date().toISOString().slice(0, 10)}
                onChange={(e) => setDate(e.target.value)}
                required
              />
            </div>

            <div className="space-y-2 sm:col-span-2">
              <Label>Counterparty</Label>
              <Input
                value={counterparty}
                onChange={(e) => setCounterparty(e.target.value)}
                placeholder="Optional (e.g. vendor, donor, payee)"
              />
            </div>

            <div className="space-y-2 sm:col-span-2">
              <Label>Description</Label>
              <Textarea
                value={description}
                onChange={(e: {
                  target: { value: React.SetStateAction<string> };
                }) => setDescription(e.target.value)}
                placeholder="Optional"
              />
            </div>
          </div>

          {error && <p className="text-sm text-destructive">{error}</p>}

          <DialogFooter>
            <Button type="submit" disabled={loading}>
              {loading ? "Creating…" : "Create"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
