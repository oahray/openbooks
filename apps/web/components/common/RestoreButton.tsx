"use client";
import * as React from "react";
import { useRouter } from "next/navigation";


export function RestoreButton({ resource, id }: { resource: "funds" | "categories"; id: string }) {
const router = useRouter();
const [loading, setLoading] = React.useState(false);
const onClick = async (e: React.MouseEvent) => {
e.preventDefault();
setLoading(true);
await fetch(`/api/${resource}/${id}/restore`, { method: "POST" });
setLoading(false);
router.refresh();
};
return (
<button className="text-sm underline" onClick={onClick} disabled={loading}>
{loading ? "Restoring…" : "Restore"}
</button>
);
}