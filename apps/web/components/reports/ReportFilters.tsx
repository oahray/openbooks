"use client";
import * as React from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";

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
    const setOrDel = (k: string, v: string) => v ? params.set(k, v) : params.delete(k);
    setOrDel("from", from);
    setOrDel("to", to);
    router.replace(`${path}?${params.toString()}`);
    // router.refresh();
  }

  function reset() {
    router.replace(path);
    router.refresh();
  }

  const today = new Date().toISOString().slice(0, 10);

  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
      <div className="flex flex-col gap-3 sm:flex-row">
        <div className="space-y-1">
          <Label htmlFor="reports-from">From</Label>
          <Input
            id="reports-from"
            type="date"
            className="h-9 w-[150px]"
            value={from}
            max={today}
            onChange={(e) => setFrom(e.target.value)}
          />
        </div>
        <div className="space-y-1">
          <Label htmlFor="reports-to">To</Label>
          <Input
            id="reports-to"
            type="date"
            className="h-9 w-[150px]"
            value={to}
            max={today}
            onChange={(e) => setTo(e.target.value)}
          />
        </div>
      </div>

      <div className="flex gap-2">
        <Button size="sm" onClick={apply}>
          Apply
        </Button>
        <Button size="sm" variant="ghost" onClick={reset}>
          Reset
        </Button>
      </div>
    </div>
  );
}
