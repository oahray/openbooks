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

export function ActivityFilters() {
  const router = useRouter();
  const pathname = usePathname();
  const sp = useSearchParams();

  const urlFrom = sp.get("from") ?? "";
  const urlTo = sp.get("to") ?? "";
  const rangeFromUrl = sp.get("range") ?? "";
  const defaultRange =
    ["24h", "7d", "30d", "all", "custom"].includes(rangeFromUrl)
      ? rangeFromUrl
      : "30d";

  const [q, setQ] = React.useState(sp.get("q") ?? "");
  const [action, setAction] = React.useState(sp.get("action") ?? "");
  const [itemType, setItemType] = React.useState(sp.get("item_type") ?? "");
  const [range, setRange] = React.useState(defaultRange);
  const [fromDate, setFromDate] = React.useState(urlFrom.slice(0, 10));
  const [toDate, setToDate] = React.useState(urlTo.slice(0, 10));

  React.useEffect(() => {
    const from = sp.get("from") ?? "";
    const to = sp.get("to") ?? "";
    setQ(sp.get("q") ?? "");
    setAction(sp.get("action") ?? "");
    setItemType(sp.get("item_type") ?? "");
    setRange(defaultRange);
    setFromDate(from.slice(0, 10));
    setToDate(to.slice(0, 10));
  }, [sp, defaultRange]);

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

    const now = new Date();
    let to = now.toISOString();
    let from = "";

    if (range === "custom" && fromDate && toDate) {
      from = `${fromDate}T00:00:00.000Z`;
      to = `${toDate}T23:59:59.999Z`;
    } else if (range !== "custom") {
      if (range === "24h")
        from = new Date(now.getTime() - 24 * 60 * 60 * 1000).toISOString();
      else if (range === "7d")
        from = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000).toISOString();
      else if (range === "30d")
        from = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000).toISOString();
    }

    if (from) params.set("from", from);
    else params.delete("from");
    params.set("to", to);
    params.delete("page");

    router.replace(`${pathname}?${params.toString()}`);
    router.refresh();
  }

  const isCustomRange = range === "custom";
  const canApplyCustom = isCustomRange && fromDate && toDate;
  const canApply = !isCustomRange || canApplyCustom;

  function reset() {
    router.replace(pathname);
    router.refresh();
  }

  const hasActiveFilters =
    !!sp.get("q") ||
    !!sp.get("action") ||
    !!sp.get("item_type") ||
    !!sp.get("range") ||
    !!sp.get("from") ||
    !!sp.get("to");

  return (
    <FiltersPanel label="Filters">
      <Input
        value={q}
        onChange={(e) => setQ(e.target.value)}
        placeholder="Search activity…"
        className="h-9 w-full min-w-0 md:w-[200px]"
        aria-label="Search activity"
      />
      <Select value={itemType} onValueChange={setItemType}>
        <SelectTrigger className="h-9 w-full md:w-[140px]">
          <SelectValue placeholder="Item type" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="all">All items</SelectItem>
          <SelectItem value="transactions">Transactions</SelectItem>
          <SelectItem value="funds">Funds</SelectItem>
          <SelectItem value="categories">Categories</SelectItem>
        </SelectContent>
      </Select>
      <Select value={action} onValueChange={setAction}>
        <SelectTrigger className="h-9 w-full md:w-[130px]">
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
      <Select value={range} onValueChange={setRange}>
        <SelectTrigger className="h-9 w-full md:w-[140px]">
          <SelectValue placeholder="Range" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="24h">Last 24h</SelectItem>
          <SelectItem value="7d">Last 7 days</SelectItem>
          <SelectItem value="30d">Last 30 days</SelectItem>
          <SelectItem value="all">All time</SelectItem>
          <SelectItem value="custom">Custom range</SelectItem>
        </SelectContent>
      </Select>
      {isCustomRange && (
        <div className="flex w-full items-center gap-2 md:w-auto">
          <Input
            type="date"
            className="h-9 flex-1 min-w-0 md:w-[132px]"
            value={fromDate}
            onChange={(e) => setFromDate(e.target.value)}
            aria-label="From date"
          />
          <span className="text-xs text-muted-foreground shrink-0">to</span>
          <Input
            type="date"
            className="h-9 flex-1 min-w-0 md:w-[132px]"
            value={toDate}
            onChange={(e) => setToDate(e.target.value)}
            aria-label="To date"
          />
        </div>
      )}
      <div className="flex w-full shrink-0 gap-2 md:w-auto">
        <Button size="sm" onClick={apply} disabled={!canApply}>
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
