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
    <FiltersPanel label="Date range">
      <div className="flex w-full flex-1 flex-wrap items-center gap-2 md:flex-nowrap">
        <Input
          id="reports-from"
          type="date"
          className="h-9 flex-1 min-w-0 md:w-[140px]"
          value={from}
          max={today}
          onChange={(e) => setFrom(e.target.value)}
          aria-label="From date"
        />
        <span className="text-xs text-muted-foreground shrink-0">to</span>
        <Input
          id="reports-to"
          type="date"
          className="h-9 flex-1 min-w-0 md:w-[140px]"
          value={to}
          max={today}
          onChange={(e) => setTo(e.target.value)}
          aria-label="To date"
        />
      </div>
      <div className="flex shrink-0 gap-2">
        <Button size="sm" onClick={apply}>
          Apply
        </Button>
        {hasActiveFilters && (
          <Button size="sm" variant="outline" onClick={reset}>
            Reset
          </Button>
        )}
      </div>
    </FiltersPanel>
  );
}
