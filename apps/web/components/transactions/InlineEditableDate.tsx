"use client";
import * as React from "react";
import { Input } from "@/components/ui/input";

export function InlineEditableDate({ id, value, field }: { id: string; value: string; field: "date"; }) {
  const [val, setVal] = React.useState(value);
  const [saving, setSaving] = React.useState(false);

  React.useEffect(() => setVal(value), [value]);

  async function save() {
    if (val === value) return;
    setSaving(true);
    await fetch(`/api/transactions/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ [field]: val }),
    });
    setSaving(false);
  }

  return (
    <Input type="date" value={val} onChange={(e) => setVal(e.target.value)} onBlur={save} disabled={saving}
      onKeyDown={(e) => { if (e.key === "Enter") (e.target as HTMLInputElement).blur(); }} className="h-8" />
  );
}
