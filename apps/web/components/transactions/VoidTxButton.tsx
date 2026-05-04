"use client";
import {
  AlertDialog,
  AlertDialogTrigger,
  AlertDialogContent,
  AlertDialogTitle,
  AlertDialogDescription,
  AlertDialogCancel,
  AlertDialogAction,
} from "@radix-ui/react-alert-dialog";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { AlertDialogHeader, AlertDialogFooter } from "../ui/alert-dialog";
import { Button } from "../ui/button";

export function VoidTxButton({ id }: { id: string }) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  // return (
  //   <button
  //     className="text-sm underline text-destructive"
  //     onClick={async (e) => {
  //       e.preventDefault();
  //       if (!confirm("Void this transaction? This cannot be undone.")) return;
  //       await fetch(`/api/transactions/${id}/void`, { method: "POST" });
  //       r.refresh();
  //     }}
  //   >
  //     Void
  //   </button>
  // );

  const handleConfirm = async () => {
    setLoading(true);
    await fetch(`/api/transactions/${id}/void`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
    });
    setLoading(false);
    router.refresh();
  };

  return (
      <AlertDialog>
        <AlertDialogTrigger asChild>
          <Button
            variant="destructive"
            size="sm"
            className="font-semibold shadow-sm"
            disabled={loading}
          >
            Void transaction
          </Button>
        </AlertDialogTrigger>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Are you sure?</AlertDialogTitle>
            <AlertDialogDescription>
              This will void the transaction. This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleConfirm}>
              Void
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
  );
}
