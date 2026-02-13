"use client";
import * as React from "react";
import { useRouter } from "next/navigation";
import { supabaseBrowser } from "@/lib/supabase/browser";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Progress } from "@/components/ui/progress";
import { Paperclip, FileText, Trash2, Image as ImageIcon, Loader2 } from "lucide-react";

export type AttachmentRow = {
  id: string;
  path: string;
  file_name: string;
  content_type: string;
  size_bytes: number;
  uploaded_at: string;
};

function formatBytes(n: number) {
  if (n < 1024) return `${n} B`;
  if (n < 1024 * 1024) return `${(n/1024).toFixed(1)} KB`;
  return `${(n/1024/1024).toFixed(1)} MB`;
}

export function AttachmentManager({
  orgId,
  txId,
  open: controlledOpen,
  onOpenChange: controlledOnOpenChange,
}: {
  orgId: string;
  txId: string;
  /** When set, dialog is controlled and no trigger button is rendered (e.g. for FAB). */
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
}) {
  const [internalOpen, setInternalOpen] = React.useState(false);
  const isControlled = controlledOnOpenChange != null;
  const open = isControlled ? (controlledOpen ?? false) : internalOpen;
  const setOpen = isControlled ? (controlledOnOpenChange ?? (() => {})) : setInternalOpen;
  const [items, setItems] = React.useState<AttachmentRow[]>([]);
  const [loading, setLoading] = React.useState(false);
  const [uploading, setUploading] = React.useState(false);
  const [progress, setProgress] = React.useState(0);
  const [error, setError] = React.useState<string | null>(null);
  const fileInputRef = React.useRef<HTMLInputElement>(null);

  const supa = supabaseBrowser();
  const router = useRouter();

  const load = React.useCallback(async () => {
    setLoading(true);
    setError(null);
    const { data, error } = await supa
      .from("attachments")
      .select("id, path, file_name, content_type, size_bytes, uploaded_at")
      .eq("tx_id", txId)
      .is("deleted_at", null)
      .order("uploaded_at", { ascending: false });
    if (error) setError(error.message);
    setItems((data ?? []) as AttachmentRow[]);
    setLoading(false);
  }, [supa, txId]);

  React.useEffect(() => {
    if (open) load();
  }, [open, load]);

  async function onFilesSelected(files: FileList | null) {
    if (!files || files.length === 0) return;

    setUploading(true);
    setProgress(0);
    setError(null);

    const fileArray = Array.from(files);
    let successCount = 0;
    let errorCount = 0;

    for (let i = 0; i < fileArray.length; i++) {
      const file = fileArray[i];
      const ext = file.name.includes(".") ? `.${file.name.split(".").pop()}` : "";
      const key = `org/${orgId}/tx/${txId}/${crypto.randomUUID()}${ext}`;

      setProgress(Math.round(((i + 1) / fileArray.length) * 100));

      // Upload to Storage
      const upload = await supa.storage.from("receipts").upload(key, file, {
        contentType: file.type || "application/octet-stream",
        upsert: false,
      });

      if (upload.error) {
        errorCount++;
        setError(`Failed to upload ${file.name}: ${upload.error.message}`);
        continue;
      }

      // Confirm (insert DB row)
      const res = await fetch("/api/attachments/confirm", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          tx_id: txId,
          path: key,
          file_name: file.name,
          content_type: file.type || "application/octet-stream",
          size_bytes: file.size,
        }),
      });

      if (!res.ok) {
        errorCount++;
        const j = await res.json().catch(() => ({}));
        setError(`Failed to confirm ${file.name}: ${j?.error ?? "Unknown error"}`);
      } else {
        successCount++;
      }
    }

    if (successCount > 0) {
      await load();
      router.refresh();
    }

    if (errorCount > 0 && successCount === 0) {
      // Only show error if all failed
    } else if (errorCount > 0) {
      setError(`${successCount} uploaded, ${errorCount} failed`);
    }

    setUploading(false);
    setProgress(0);
  }

  async function remove(id: string) {
    if (!confirm("Delete this receipt? This will remove the file and mark it deleted.")) return;
    const res = await fetch(`/api/attachments/${id}`, { method: "DELETE" });
    if (!res.ok) {
      const j = await res.json().catch(() => ({}));
      alert(j?.error ?? "Failed to delete");
      return;
    }
    setItems(items.filter(i => i.id !== id));
  }

  async function openPreview(item: AttachmentRow) {
    // Create a short-lived signed URL for viewing
    const { data, error } = await supa.storage.from("receipts").createSignedUrl(item.path, 60);
    if (error || !data) return alert(error?.message ?? "Could not get URL");
    window.open(data.signedUrl, "_blank", "noopener,noreferrer");
  }

  return (
    <>
      {!isControlled && (
        <Button variant="outline" size="sm" onClick={() => setOpen(true)} className="gap-2">
          <Paperclip className="h-4 w-4" /> Manage Receipts
        </Button>
      )}
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="flex max-h-[90vh] flex-col overflow-hidden max-sm:w-[calc(100vw-2rem)] max-sm:max-w-[calc(100vw-2rem)] max-sm:min-w-0 max-sm:p-4 sm:max-w-xl">
          <DialogHeader>
            <DialogTitle>Receipts</DialogTitle>
            <DialogDescription>Attach images or PDFs to this transaction.</DialogDescription>
          </DialogHeader>

          <div className="flex min-h-0 flex-1 flex-col space-y-3 overflow-y-auto min-w-0">
            <div className="rounded-lg border border-dashed p-4 text-sm min-w-0">
              <div className="flex flex-col gap-3">
                <div className="min-w-0">
                  <div className="font-medium">Add files</div>
                  <div className="text-muted-foreground">PNG, JPG, WebP or PDF up to ~10MB each.</div>
                  <p className="mt-2 text-xs text-muted-foreground">
                    You can select multiple files at once
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <Input
                    ref={fileInputRef}
                    type="file"
                    className="sr-only w-0 overflow-hidden"
                    accept="image/*,application/pdf"
                    onChange={(e) => onFilesSelected(e.target.files)}
                    multiple
                  />
                  <Button
                    type="button"
                    variant="secondary"
                    size="sm"
                    onClick={() => fileInputRef.current?.click()}
                  >
                    Choose files
                  </Button>
                </div>
              </div>
              {uploading && (
                <div className="mt-3 flex items-center gap-2">
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <Progress value={progress} className="h-2 w-full" />
                </div>
              )}
              {error && <div className="mt-2 text-sm text-red-600">{error}</div>}
            </div>

            <div className="mt-2 min-w-0 flex-1 min-h-0">
              <div className="mb-1 text-xs text-muted-foreground">{loading ? "Loading…" : `${items.length} file${items.length === 1 ? "" : "s"}`}</div>
              <ScrollArea className="max-h-[min(400px,55vh)] rounded-md border min-w-0">
                <div className="divide-y min-w-0">
                  {items.map((it) => (
                    <div key={it.id} className="flex min-w-0 items-center gap-2 p-3 sm:gap-3">
                      <Thumb kind={it.content_type} />
                      <div className="min-w-0 flex-1 overflow-hidden">
                        <div className="truncate font-medium">{it.file_name}</div>
                        <div className="truncate text-xs text-muted-foreground">{formatBytes(it.size_bytes)} • {new Date(it.uploaded_at).toLocaleString()}</div>
                      </div>
                      <div className="flex flex-shrink-0 gap-0">
                        <Button variant="ghost" size="icon" onClick={() => openPreview(it)} aria-label="Open">
                          <FileText className="h-4 w-4" />
                        </Button>
                        <Button variant="ghost" size="icon" onClick={() => remove(it.id)} aria-label="Delete">
                          <Trash2 className="h-4 w-4 text-red-600" />
                        </Button>
                      </div>
                    </div>
                  ))}
                  {!loading && items.length === 0 && (
                    <div className="p-6 text-center text-sm text-muted-foreground">No receipts yet.</div>
                  )}
                </div>
              </ScrollArea>
            </div>
          </div>

          <DialogFooter className="shrink-0 border-t bg-background pt-4 -mx-6 px-6 -mb-6 pb-6 rounded-b-lg">
            <Button variant="secondary" onClick={() => setOpen(false)}>Close</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}

function Thumb({ kind }: { kind: string }) {
  if (kind.includes("pdf")) return <FileText className="h-5 w-5" />;
  if (kind.startsWith("image/")) return <ImageIcon className="h-5 w-5" />;
  return <Paperclip className="h-5 w-5" />;
}
