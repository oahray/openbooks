"use client";
import * as React from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";

export function ArchiveToggle({ label = "Show archived" }: { label?: string }) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const archived = searchParams.get("archived") === "1";

  const onChange = (checked: boolean) => {
    const params = new URLSearchParams(searchParams.toString());
    if (checked) params.set("archived", "1");
    else params.delete("archived");
    router.replace(`${pathname}${params.size ? `?${params.toString()}` : ""}`);
    router.refresh();
  };

  return (
    <div className="flex items-center gap-2">
      <Switch
        id="toggle-archived"
        checked={archived}
        onCheckedChange={onChange}
      />
      <Label
        htmlFor="toggle-archived"
        className="text-sm text-muted-foreground"
      >
        {label}
      </Label>
    </div>
  );
}
