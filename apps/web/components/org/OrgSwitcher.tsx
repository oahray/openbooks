"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from "@/components/ui/select";
import { CreateOrgDialog } from "./CreateOrgDialog";

export interface OrgOption {
  id: string;
  name: string;
}

export function OrgSwitcher({
  orgs,
  currentId,
}: {
  orgs: OrgOption[];
  currentId: string | null;
}) {
  const router = useRouter();
  const [value, setValue] = React.useState(currentId ?? "");

  // Sync from server when currentId becomes available (e.g. after cookie is set)
  React.useEffect(() => {
    if (currentId != null) setValue(currentId);
  }, [currentId]);

  const onChange = async (val: string) => {
    setValue(val);
    await fetch("/api/select-org", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ org_id: val }),
    });
    router.refresh();
  };

  const effectiveValue = (value || currentId) ?? "";
  const currentOrg = orgs.find((o) => o.id === effectiveValue);

  return (
    <Select value={effectiveValue || undefined} onValueChange={onChange}>
      <SelectTrigger className=" sm:w-[150px] text-xs sm:text-sm">
        {currentOrg ? (
          <span className="truncate">{currentOrg.name}</span>
        ) : (
          <SelectValue placeholder="Select organization" />
        )}
      </SelectTrigger>
      <SelectContent className="max-h-[15rem] overflow-y-auto">
        {orgs.map((o) => (
          <SelectItem key={o.id} value={o.id}>
            {o.name}
          </SelectItem>
        ))}
        <br />
        <CreateOrgDialog triggerType="outline" />
      </SelectContent>
    </Select>
  );
}
