// =============================
// File: apps/web/components/transactions/InlineEditableText.tsx
// =============================
"use client";
import * as React from "react";
import { Input } from "@/components/ui/input";

export function InlineEditableText({ id, value, field, placeholder = "" }: { id: string; value: string; field: "memo" | "counterparty"; placeholder?: string; }) {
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
    <Input
      value={val}
      onChange={(e) => setVal(e.target.value)}
      onBlur={save}
      onKeyDown={(e) => { if (e.key === "Enter") (e.target as HTMLInputElement).blur(); }}
      placeholder={placeholder}
      className="h-8"
      aria-busy={saving}
    />
  );
}

