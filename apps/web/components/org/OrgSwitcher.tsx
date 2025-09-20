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

export interface OrgOption {
  id: string;
  name: string;
}

export function OrgSwitcher({ orgs, currentId }: { orgs: OrgOption[]; currentId: string | null }) {
  const router = useRouter();
  const [value, setValue] = React.useState(currentId ?? "");

  const onChange = async (val: string) => {
    setValue(val);
    await fetch("/api/select-org", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ org_id: val }),
    });
    router.refresh();
  };

  return (
    <Select value={value} onValueChange={onChange}>
      <SelectTrigger className="w-[150px]">
        <SelectValue placeholder="Select organization" />
      </SelectTrigger>
      <SelectContent>
        {orgs.map((o) => (
          <SelectItem key={o.id} value={o.id}>
            {o.name}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
