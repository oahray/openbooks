"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";

export function SubmitTxButton({ id }: { id: string }) {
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
        await fetch(`/api/transactions/${id}/submit`, { method: "POST" });
        setLoading(false);
        r.refresh();
      }}
    >
      {loading ? "Submitting…" : "Submit for review"}
    </button>
  );
}
