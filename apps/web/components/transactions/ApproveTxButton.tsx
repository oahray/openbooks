"use client";
import { useRouter } from "next/navigation";

export function ApproveTxButton({ id }: { id: string }) {
  const r = useRouter();
  return (
    <button
      className="text-sm underline"
      onClick={async (e) => {
        e.preventDefault();
        await fetch(`/api/transactions/${id}/approve`, { method: "POST" });
        r.refresh();
      }}
    >
      Approve
    </button>
  );
}
