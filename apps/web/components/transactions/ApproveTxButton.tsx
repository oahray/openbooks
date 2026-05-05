"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button } from "@/components/ui/button";

export function ApproveTxButton({ id }: { id: string }) {
  const r = useRouter();
  const [loading, setLoading] = useState(false);

  return (
    <Button
      size="sm"
      className="font-semibold"
      disabled={loading}
      onClick={async (e) => {
        e.preventDefault();
        if (loading) return;
        if (
          !confirm(
            "Approve this transaction? After approval it can no longer be edited."
          )
        )
          return;
        setLoading(true);
        await fetch(`/api/transactions/${id}/approve`, { method: "POST" });
        setLoading(false);
        r.refresh();
      }}
    >
      {loading ? "Approving…" : "Approve"}
    </Button>
  );
}
