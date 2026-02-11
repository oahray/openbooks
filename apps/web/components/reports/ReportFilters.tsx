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
    <div className="flex flex-row items-center gap-3">
      <span className="sm:w-full">
      <Input type="date" className="h-9 w-[150px]" value={from} onChange={(e) => setFrom(e.target.value)} />
      <span className="text-muted-foreground">to</span>
      <Input type="date" className="h-9 w-[150px]" value={to} onChange={(e) => setTo(e.target.value)} />
      </span>
      <Button size="sm" onClick={apply}>Apply</Button>
      <Button size="sm" variant="ghost" onClick={reset}>Reset</Button>
    </div>
  );
}
