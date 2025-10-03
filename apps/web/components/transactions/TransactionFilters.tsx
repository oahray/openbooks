"use client";
import * as React from "react";
import { ChevronsLeftRightEllipsis } from "lucide-react";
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
import type { Fund, Category } from "@/lib/types";

export function TransactionFilters({
  funds,
  categories,
}: {
  funds: Pick<Fund, "id" | "name">[];
  categories: Pick<Category, "id" | "name" | "type">[];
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
    setOrDel("q", q.trim());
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

  return (
    <div className="flex flex-wrap items-center gap-2">
      <Input
        className="h-9 w-[180px]"
        placeholder="Search memo…"
        value={q}
        onChange={(e) => setQ(e.target.value)}
      />
      <Select value={status} onValueChange={setStatus}>
        <SelectTrigger className="h-9 w-[140px]">
          <SelectValue placeholder="Status" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="all">Any status</SelectItem>
          <SelectItem value="draft">Draft</SelectItem>
          <SelectItem value="review">Review</SelectItem>
          <SelectItem value="approved">Approved</SelectItem>
        </SelectContent>
      </Select>
      <Select value={fund} onValueChange={setFund}>
        <SelectTrigger className="h-9 w-[160px]">
          <SelectValue placeholder="Fund" />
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
      <Select value={cat} onValueChange={setCat}>
        <SelectTrigger className="h-9 w-[180px]">
          <SelectValue placeholder="Category" />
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
      <span className="flex flex-row items-center">
        <Input
          placeholder="Start date"
          type="date"
          className="h-9 flex-column"
          value={from}
          onChange={(e) => setFrom(e.target.value)}
        />
        <span className="text-muted-foreground flex-column">
          <ChevronsLeftRightEllipsis />
        </span>
        <Input
          placeholder="End date"
          type="date"
          className="h-9 flex-column"
          value={to}
          onChange={(e) => setTo(e.target.value)}
        />
      </span>
      <span>
        <Button size="sm" variant="secondary" onClick={apply}>
          Apply
        </Button>
        { sp.size > 0 &&
          <Button size="sm" variant="outline" onClick={reset}>
            Reset filters
          </Button>
        }
      </span>
    </div>
  );
}
