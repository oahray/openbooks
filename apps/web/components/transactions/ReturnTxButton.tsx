"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button } from "@/components/ui/button";

export function ReturnTxButton({ id }: { id: string }) {
  const r = useRouter();
  const [loading, setLoading] = useState(false);

  return (
    <Button
      variant="outline"
      size="sm"
      className="font-semibold"
      disabled={loading}
      onClick={async (e) => {
        e.preventDefault();
        if (loading) return;
        setLoading(true);
        await fetch(`/api/transactions/${id}/return`, { method: "POST" });
        setLoading(false);
        r.refresh();
      }}
    >
      {loading ? "Returning…" : "Return to draft"}
    </Button>
  );
}
