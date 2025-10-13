"use client";
import { useRouter } from "next/navigation";

export function ReturnTxButton({ id }: { id: string }) {
  const r = useRouter();
  return (
    <button
      className="text-sm underline"
      onClick={async (e) => {
        e.preventDefault();
        await fetch(`/api/transactions/${id}/return`, { method: "POST" });
        r.refresh();
      }}
    >
      Return to draft
    </button>
  );
}
