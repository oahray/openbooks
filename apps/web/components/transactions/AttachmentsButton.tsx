
"use client";
import { AttachmentManager } from "@/components/attachments/AttachmentManager";
export function AttachmentsButton({ orgId, txId }: { orgId: string; txId: string }) {
  return <AttachmentManager orgId={orgId} txId={txId} />;
}
