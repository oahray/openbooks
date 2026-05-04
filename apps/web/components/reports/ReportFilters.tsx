"use client";

import * as React from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { FiltersPanel } from "@/components/ui/FiltersPanel";

export function ReportFilters({
  defaultFrom,
  defaultTo,
}: {
  defaultFrom?: string;
  defaultTo?: string;
}) {
  const sp = useSearchParams();
  const router = useRouter();
  const path = usePathname();
  const [from, setFrom] = React.useState(
    sp.get("from") ?? defaultFrom ?? ""
  );
  const [to, setTo] = React.useState(sp.get("to") ?? defaultTo ?? "");

  React.useEffect(() => {
    setFrom(sp.get("from") ?? defaultFrom ?? "");
    setTo(sp.get("to") ?? defaultTo ?? "");
  }, [sp, defaultFrom, defaultTo]);

  function apply() {
    const params = new URLSearchParams(sp.toString());
    const setOrDel = (k: string, v: string) =>
      v ? params.set(k, v) : params.delete(k);
    setOrDel("from", from);
    setOrDel("to", to);
    router.replace(`${path}?${params.toString()}`);
  }

  function reset() {
    router.replace(path);
    router.refresh();
  }

  const today = new Date().toISOString().slice(0, 10);
  const hasActiveFilters = !!sp.get("from") || !!sp.get("to");

  return (
    <FiltersPanel
      label="Date range"
      className="border border-border bg-card shadow-sm"
    >
      <div className="space-y-1.5 md:col-span-2">
        <span className="text-xs font-semibold uppercase tracking-[0.05em] text-muted-foreground">
          From — to
        </span>
        <div className="flex w-full min-w-0 flex-wrap items-center gap-2 md:flex-nowrap">
          <Input
            id="reports-from"
            type="date"
            className="h-10 min-w-0 flex-1 rounded-lg bg-background md:max-w-[180px]"
            value={from}
            max={today}
            onChange={(e) => setFrom(e.target.value)}
            aria-label="From date"
          />
          <span className="shrink-0 text-xs text-muted-foreground">—</span>
          <Input
            id="reports-to"
            type="date"
            className="h-10 min-w-0 flex-1 rounded-lg bg-background md:max-w-[180px]"
            value={to}
            max={today}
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
