// =============================
// File: apps/web/components/reports/ReportFilters.tsx
// =============================
"use client";
import * as React from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

export function ReportFilters() {
  const sp = useSearchParams();
  const router = useRouter();
  const path = usePathname();
  const [from, setFrom] = React.useState(sp.get("from") ?? "");
  const [to, setTo] = React.useState(sp.get("to") ?? "");

  React.useEffect(() => { setFrom(sp.get("from") ?? ""); setTo(sp.get("to") ?? ""); }, [sp]);

  function apply() {
    const params = new URLSearchParams(sp.toString());
    const setOrDel = (k: string, v: string) => v ? params.set(k, v) : params.delete(k);
    setOrDel("from", from);
    setOrDel("to", to);
    router.replace(`${path}?${params.toString()}`);
    // router.refresh();
  }

  function reset() { router.replace(path); router.refresh(); }

  return (
    <div className="flex flex-wrap w-full items-center gap-2">
      <Input type="date" className="h-9" value={from} onChange={(e) => setFrom(e.target.value)} />
      <span className="text-muted-foreground">to</span>
      <Input type="date" className="h-9" value={to} onChange={(e) => setTo(e.target.value)} />
      <Button size="sm" onClick={apply}>Apply</Button>
      <Button size="sm" variant="ghost" onClick={reset}>Reset</Button>
    </div>
  );
}
