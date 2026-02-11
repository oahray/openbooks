"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";

export function ReturnTxButton({ id }: { id: string }) {
  const r = useRouter();
  const [loading, setLoading] = useState(false);

  return (
    <button
      className="text-sm underline disabled:cursor-not-allowed disabled:opacity-60"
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
    </button>
  );
}
