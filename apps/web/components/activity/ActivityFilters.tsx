"use client";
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

export function ActivityFilters() {
  const router = useRouter();
  const pathname = usePathname();
  const sp = useSearchParams();

  const [q, setQ] = React.useState(sp.get("q") ?? "");
  const [action, setAction] = React.useState(sp.get("action") ?? "");
  const [itemType, setItemType] = React.useState(sp.get("item_type") ?? "");
  const [range, setRange] = React.useState(sp.get("range") ?? "7d"); // 24h,7d,30d,all

  React.useEffect(() => {
    setQ(sp.get("q") ?? "");
    setAction(sp.get("action") ?? "");
    setItemType(sp.get("item_type") ?? "");
    setRange(sp.get("range") ?? "7d");
  }, [sp]);

  function apply() {
    const params = new URLSearchParams(sp.toString());
    if (q) params.set("q", q);
    else params.delete("q");
    if (action) params.set("action", action);
    else params.delete("action");
    if (itemType) params.set("item_type", itemType);
    else params.delete("item_type");
    if (range) params.set("range", range);
    else params.delete("range");

    // Translate range into from/to dates (UTC ISO) for server-side query
    const now = new Date();
    const to = now.toISOString();
    let from = "";
    if (range === "24h")
      from = new Date(now.getTime() - 24 * 60 * 60 * 1000).toISOString();
    else if (range === "7d")
      from = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000).toISOString();
    else if (range === "30d")
      from = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000).toISOString();
    else from = ""; // all time

    if (from) params.set("from", from);
    else params.delete("from");
    params.set("to", to);
    params.delete("page");

    router.replace(`${pathname}?${params.toString()}`);
    router.refresh();
  }

  return (
    <div className="flex flex-wrap items-center gap-2">
      <span className="flex-col">
        <Input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Search activity…"
          className="h-9 w-[220px] flex-col"
        />
      </span>
      <span className="flex-col">
        <Select value={itemType} onValueChange={setItemType}>
          <SelectTrigger className="h-9 w-[160px]">
            <SelectValue placeholder="Item type" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All items</SelectItem>
            <SelectItem value="transactions">Transactions</SelectItem>
            <SelectItem value="funds">Funds</SelectItem>
            <SelectItem value="categories">Categories</SelectItem>
          </SelectContent>
        </Select>
      </span>
      <span className="flex-col">
        <Select value={action} onValueChange={setAction}>
          <SelectTrigger className="h-9 w-[160px]">
            <SelectValue placeholder="Action" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All actions</SelectItem>
            <SelectItem value="insert">Insert</SelectItem>
            <SelectItem value="update">Update</SelectItem>
            <SelectItem value="archive">Archive</SelectItem>
            <SelectItem value="restore">Restore</SelectItem>
          </SelectContent>
        </Select>
      </span>
      <span className="flex-col">
        <Select value={range} onValueChange={setRange}>
          <SelectTrigger className="h-9 w-[140px]">
            <SelectValue placeholder="Range" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="24h">Last 24h</SelectItem>
            <SelectItem value="7d">Last 7 days</SelectItem>
            <SelectItem value="30d">Last 30 days</SelectItem>
            <SelectItem value="all">All time</SelectItem>
          </SelectContent>
        </Select>
      </span>

      <Button size="sm" onClick={apply}>
        Apply
      </Button>
    </div>
  );
}
