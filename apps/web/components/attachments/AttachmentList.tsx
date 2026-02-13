/* eslint-disable @next/next/no-img-element */
"use client";

import * as React from "react";
import { supabaseBrowser } from "@/lib/supabase/browser";
import { Paperclip, FileText, Image as ImageIcon, ExternalLink, X, Expand } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";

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
  if (n < 1024 * 1024) return `${(n / 1024).toFixed(1)} KB`;
  return `${(n / 1024 / 1024).toFixed(1)} MB`;
}

function Thumb({ kind }: { kind: string }) {
  if (kind.includes("pdf")) return <FileText className="h-5 w-5 text-muted-foreground" />;
  if (kind.startsWith("image/")) return <ImageIcon className="h-5 w-5 text-muted-foreground" />;
  return <Paperclip className="h-5 w-5 text-muted-foreground" />;
}

export function AttachmentList({ attachments }: { attachments: AttachmentRow[] }) {
  const supa = supabaseBrowser();
  const [signedUrls, setSignedUrls] = React.useState<Map<string, string>>(new Map());
  const [loading, setLoading] = React.useState(true);
  const [imagePreview, setImagePreview] = React.useState<{ url: string; name: string } | null>(null);

  React.useEffect(() => {
    async function loadUrls() {
      const urls = new Map<string, string>();
      for (const att of attachments) {
        try {
          const { data, error } = await supa.storage
            .from("receipts")
            .createSignedUrl(att.path, 3600); // 1 hour expiry
          if (!error && data) {
            urls.set(att.id, data.signedUrl);
          }
        } catch (err) {
          console.error(`Failed to get signed URL for ${att.id}:`, err);
        }
      }
      setSignedUrls(urls);
      setLoading(false);
    }
    if (attachments.length > 0) {
      loadUrls();
    } else {
      setLoading(false);
    }
  }, [attachments, supa]);

  async function openPreview(att: AttachmentRow, isImage: boolean) {
    let url = signedUrls.get(att.id);
    if (!url) {
      // Generate on-demand if not cached
      const { data, error } = await supa.storage
        .from("receipts")
        .createSignedUrl(att.path, 60);
      if (error || !data) {
        alert(error?.message ?? "Could not get preview URL");
        return;
      }
      url = data.signedUrl;
      setSignedUrls((prev) => new Map(prev).set(att.id, url!));
    }

    if (isImage) {
      // Open image in overlay
      setImagePreview({ url, name: att.file_name });
    } else {
      // Open PDF/other files in new tab
      window.open(url, "_blank", "noopener,noreferrer");
    }
  }

  // Handle ESC key to close image preview
  React.useEffect(() => {
    function handleEscape(e: KeyboardEvent) {
      if (e.key === "Escape" && imagePreview) {
        setImagePreview(null);
      }
    }
    window.addEventListener("keydown", handleEscape);
    return () => window.removeEventListener("keydown", handleEscape);
  }, [imagePreview]);

  if (loading) {
    return (
      <div className="p-6 text-center text-sm text-muted-foreground">
        Loading receipts...
      </div>
    );
  }

  if (attachments.length === 0) {
    return (
      <div className="p-6 text-center text-sm text-muted-foreground">
        No receipts yet.
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
      {attachments.map((att) => {
        const isImage = att.content_type.startsWith("image/");
        const isPdf = att.content_type.includes("pdf");
        const signedUrl = signedUrls.get(att.id);

        return (
          <div
            key={att.id}
            className="flex flex-col rounded-lg border p-3 space-y-2 w-full"
          >
            <div className="flex items-start gap-2">
              <div className="flex-shrink-0 pt-0.5">
                <Thumb kind={att.content_type} />
              </div>
              <div className="min-w-0 flex-1">
                <div className="font-medium text-sm truncate" title={att.file_name}>
                  {att.file_name}
                </div>
                <div className="text-xs text-muted-foreground">
                  {formatBytes(att.size_bytes)} • {new Date(att.uploaded_at).toLocaleDateString()}
                </div>
              </div>
            </div>

            {isImage && signedUrl ? (
              <button
                type="button"
                className="relative rounded-md overflow-hidden border bg-muted/30 aspect-square w-full group focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2"
                onClick={() => openPreview(att, true)}
                aria-label={`View full image: ${att.file_name}`}
              >
                <img
                  src={signedUrl}
                  alt=""
                  className="w-full h-full object-cover transition-opacity group-hover:opacity-90"
                  loading="lazy"
                />
                <span className="absolute inset-0 flex items-center justify-center bg-black/0 group-hover:bg-black/30 transition-colors pointer-events-none">
                  <Expand className="h-8 w-8 text-white opacity-0 group-hover:opacity-100 transition-opacity drop-shadow-md" aria-hidden />
                </span>
              </button>
            ) : isPdf ? (
              <Button
                variant="outline"
                size="sm"
                onClick={() => openPreview(att, false)}
                className="w-full gap-2"
              >
                <FileText className="h-4 w-4" />
                Open PDF
              </Button>
            ) : (
              <Button
                variant="outline"
                size="sm"
                onClick={() => openPreview(att, false)}
                className="w-full gap-2"
              >
                <ExternalLink className="h-4 w-4" />
                Open
              </Button>
            )}
          </div>
        );
      })}

      {/* Image Preview Modal */}
      <Dialog open={!!imagePreview} onOpenChange={(open) => !open && setImagePreview(null)}>
        <DialogContent className="max-w-4xl w-full p-0 bg-black/95">
          <DialogTitle className="sr-only">
            {imagePreview ? `Image preview: ${imagePreview.name}` : "Image preview"}
          </DialogTitle>
          <DialogDescription className="sr-only">
            Preview of receipt image. Use the close button to exit.
          </DialogDescription>
          <div className="relative">
            <Button
              variant="ghost"
              size="icon"
              className="absolute top-2 right-2 z-10 text-white hover:bg-white/20"
              onClick={() => setImagePreview(null)}
            >
              <X className="h-5 w-5" />
            </Button>
            {imagePreview && (
              <div className="flex flex-col items-center justify-center min-h-[400px] p-4">
                <img
                  src={imagePreview.url}
                  alt={imagePreview.name}
                  className="max-w-full max-h-[80vh] object-contain"
                />
                <p className="mt-4 text-sm text-white/80">{imagePreview.name}</p>
              </div>
            )}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
