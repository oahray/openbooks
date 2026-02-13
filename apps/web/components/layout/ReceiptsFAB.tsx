"use client";

import * as React from "react";
import { Paperclip } from "lucide-react";
import { Button } from "@/components/ui/button";
import { AttachmentManager } from "@/components/attachments/AttachmentManager";

export function ReceiptsFAB({
  orgId,
  txId,
}: {
  orgId: string;
  txId: string;
}) {
  const [open, setOpen] = React.useState(false);

  return (
    <>
      <div className="fixed bottom-24 right-4 z-40 md:hidden safe-area-inset-bottom">
        <Button
          size="lg"
          className="h-14 w-14 rounded-full shadow-lg"
          aria-label="Manage receipts"
          onClick={() => setOpen(true)}
        >
          <Paperclip className="h-6 w-6" />
        </Button>
      </div>
      <AttachmentManager
        orgId={orgId}
        txId={txId}
        open={open}
        onOpenChange={setOpen}
      />
    </>
  );
}
