"use client";
import { useRouter } from "next/navigation";

export function SubmitTxButton({ id }: { id: string }) {
  const r = useRouter();
  return (
    <button
      className="text-sm underline"
      onClick={async (e) => {
        e.preventDefault();
        await fetch(`/api/transactions/${id}/submit`, { method: "POST" });
        r.refresh();
      }}
    >
      Submit for review
    </button>
  );
}
