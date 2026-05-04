"use client";

import * as React from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from "@/components/ui/select";
import { FiltersPanel } from "@/components/ui/FiltersPanel";
import type { Fund, Category } from "@/lib/types";

export function TransactionFilters({
  funds,
  categories,
  canSearchSensitiveFields = true,
}: {
  funds: Pick<Fund, "id" | "name">[];
  categories: Pick<Category, "id" | "name" | "type">[];
  canSearchSensitiveFields?: boolean;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const sp = useSearchParams();

  const [q, setQ] = React.useState(sp.get("q") ?? "");
  const [status, setStatus] = React.useState(sp.get("status") ?? "");
  const [fund, setFund] = React.useState(sp.get("fund") ?? "");
  const [cat, setCat] = React.useState(sp.get("category") ?? "");
  const [from, setFrom] = React.useState(sp.get("from") ?? "");
  const [to, setTo] = React.useState(sp.get("to") ?? "");

  React.useEffect(() => {
    setQ(sp.get("q") ?? "");
    setStatus(sp.get("status") ?? "");
    setFund(sp.get("fund") ?? "");
    setCat(sp.get("category") ?? "");
    setFrom(sp.get("from") ?? "");
    setTo(sp.get("to") ?? "");
  }, [sp]);

  function apply() {
    const params = new URLSearchParams(sp.toString());
    const setOrDel = (k: string, v: string) =>
      v ? params.set(k, v) : params.delete(k);
    if (canSearchSensitiveFields) {
      setOrDel("q", q.trim());
    } else {
      params.delete("q");
    }
    setOrDel("status", status);
    setOrDel("fund", fund);
    setOrDel("category", cat);
    setOrDel("from", from);
    setOrDel("to", to);
    params.delete("page");
    router.replace(`${pathname}?${params.toString()}`);
    router.refresh();
  }

  function reset() {
    router.replace(pathname);
    router.refresh();
  }

  const hasActiveFilters = sp.size > 0;

  return (
    <FiltersPanel label="Filters">
      {canSearchSensitiveFields && (
        <div className="space-y-1.5 md:col-span-2">
          <label className="text-xs font-semibold uppercase tracking-[0.05em] text-muted-foreground">
            Search
          </label>
          <Input
            className="h-10 w-full min-w-0 rounded-lg bg-background"
            placeholder="Search memo or counterparty…"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            aria-label="Search memo or counterparty"
          />
        </div>
      )}
      <div className="space-y-1.5">
        <label className="text-xs font-semibold uppercase tracking-[0.05em] text-muted-foreground">
          Status
        </label>
        <Select value={status} onValueChange={setStatus}>
          <SelectTrigger className="h-10 w-full rounded-lg bg-background">
            <SelectValue placeholder="All statuses" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All statuses</SelectItem>
            <SelectItem value="draft">Draft</SelectItem>
            <SelectItem value="review">Review</SelectItem>
            <SelectItem value="approved">Approved</SelectItem>
          </SelectContent>
        </Select>
      </div>
      <div className="space-y-1.5">
        <label className="text-xs font-semibold uppercase tracking-[0.05em] text-muted-foreground">
          Fund
        </label>
        <Select value={fund} onValueChange={setFund}>
          <SelectTrigger className="h-10 w-full rounded-lg bg-background">
            <SelectValue placeholder="All funds" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All funds</SelectItem>
            {funds.map((f) => (
              <SelectItem key={f.id} value={f.id as string}>
                {f.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      <div className="space-y-1.5">
        <label className="text-xs font-semibold uppercase tracking-[0.05em] text-muted-foreground">
          Category
        </label>
        <Select value={cat} onValueChange={setCat}>
          <SelectTrigger className="h-10 w-full rounded-lg bg-background">
            <SelectValue placeholder="All categories" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All categories</SelectItem>
            {categories.map((c) => (
              <SelectItem key={c.id} value={c.id as string}>
                {c.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      <div className="space-y-1.5 md:col-span-2">
        <label className="text-xs font-semibold uppercase tracking-[0.05em] text-muted-foreground">
          Date range
        </label>
        <div className="flex w-full items-center gap-2">
          <Input
            type="date"
            className="h-10 min-w-0 flex-1 rounded-lg bg-background"
            value={from}
            onChange={(e) => setFrom(e.target.value)}
            aria-label="From date"
          />
          <span className="shrink-0 text-xs text-muted-foreground">—</span>
          <Input
            type="date"
            className="h-10 min-w-0 flex-1 rounded-lg bg-background"
            value={to}
            onChange={(e) => setTo(e.target.value)}
            aria-label="To date"
          />
        </div>
      </div>
      <div className="flex w-full shrink-0 items-end gap-2 md:w-auto">
        <Button
          className="h-10 rounded-lg dark:bg-secondary dark:text-secondary-foreground dark:hover:bg-secondary/80"
          onClick={apply}
        >
          Apply
        </Button>
        {hasActiveFilters && (
          <Button className="h-10 rounded-lg" variant="outline" onClick={reset}>
            Reset
          </Button>
        )}
      </div>
    </FiltersPanel>
  );
}
