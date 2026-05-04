"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button } from "@/components/ui/button";

export function SubmitTxButton({ id }: { id: string }) {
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
        await fetch(`/api/transactions/${id}/submit`, { method: "POST" });
        setLoading(false);
        r.refresh();
      }}
    >
      {loading ? "Submitting…" : "Submit for review"}
    </Button>
  );
}
