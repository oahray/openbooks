"use client";

import React from "react";
import {
  Archive,
  BarChart3,
  Building2,
  ClipboardCheck,
  FileSpreadsheet,
  Layers,
  MoreHorizontal,
  Paperclip,
  PenLine,
  ShieldCheck,
  Tags,
} from "lucide-react";
import type { ProductTourStep } from "./product-tour-data";

function PreviewChrome({
  stepNumber,
  title,
  children,
}: {
  stepNumber: number;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div className="overflow-hidden rounded-xl border border-border bg-white shadow-xl">
      <div className="flex items-center justify-between border-b border-border bg-muted/40 px-4 py-3">
        <p className="text-sm font-semibold text-foreground">
          Step {stepNumber}: {title}
        </p>
        <div className="flex items-center gap-2 text-muted-foreground">
          <MoreHorizontal className="size-5" aria-hidden />
        </div>
      </div>
      <div className="p-4 md:p-6">{children}</div>
    </div>
  );
}

export function CreateOrganizationPreview() {
  return (
    <PreviewChrome stepNumber={1} title="Create Organization">
      <div className="rounded-lg border border-border bg-card p-5 shadow-sm">
        <div className="mb-6 flex items-center gap-2 border-b border-border pb-4">
          <Building2 className="size-5 text-primary" aria-hidden />
          <h3 className="font-heading text-lg font-semibold text-foreground">Organization Details</h3>
        </div>
        <div className="space-y-5">
          <div>
            <label className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
              Community name
            </label>
            <div className="mt-1.5 h-10 rounded-md border border-input bg-background px-3 text-sm leading-10 text-foreground">
              River Valley Community Co-op
            </div>
          </div>
          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
                Base currency
              </label>
              <div className="mt-1.5 flex h-10 items-center rounded-md border border-input bg-background px-3 text-sm">
                USD — US Dollar
              </div>
            </div>
            <div>
              <label className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
                Fiscal year start
              </label>
              <div className="mt-1.5 flex h-10 items-center rounded-md border border-input bg-background px-3 text-sm">
                January 1
              </div>
            </div>
          </div>
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
              Initial data
            </p>
            <div className="mt-2 flex flex-wrap gap-2">
              <button
                type="button"
                className="inline-flex flex-1 items-center justify-center gap-2 rounded-lg border-2 border-primary bg-primary/5 px-4 py-3 text-sm font-semibold text-foreground min-[380px]:flex-initial"
              >
                <PenLine className="size-4 text-primary" aria-hidden />
                Manual entry
              </button>
              <button
                type="button"
                className="inline-flex flex-1 items-center justify-center gap-2 rounded-lg border border-border bg-muted/50 px-4 py-3 text-sm font-medium text-muted-foreground min-[380px]:flex-initial"
              >
                <FileSpreadsheet className="size-4" aria-hidden />
                CSV import
              </button>
            </div>
          </div>
        </div>
        <div className="mt-6 grid grid-cols-1 gap-2 border-t border-border pt-4 sm:grid-cols-2">
          <div className="rounded-md border border-border bg-muted/30 px-3 py-2 text-xs">
            <span className="font-semibold text-muted-foreground">Status</span>
            <span className="ml-2 text-foreground">Ready for setup</span>
          </div>
          <div className="rounded-md border border-border bg-muted/30 px-3 py-2 text-xs">
            <span className="font-semibold text-muted-foreground">Last update</span>
            <span className="ml-2 text-foreground">Just now</span>
          </div>
        </div>
      </div>
    </PreviewChrome>
  );
}

export function CategorizePreview() {
  return (
    <PreviewChrome stepNumber={2} title="Categorize Activity">
      <div className="space-y-4 rounded-lg border border-border bg-card p-4">
        <div className="flex items-center gap-2 text-sm font-semibold">
          <Layers className="size-5 text-primary" aria-hidden />
          Fund allocation
        </div>
        <div className="flex flex-wrap gap-2">
          {["Events", "Maintenance", "Grants"].map((tag) => (
            <span
              key={tag}
              className="rounded-full bg-brand/15 px-3 py-1 text-xs font-medium text-brand"
            >
              {tag}
            </span>
          ))}
        </div>
        <div className="rounded-md border border-dashed border-border p-3 text-center text-xs text-muted-foreground">
          <Tags className="mx-auto mb-2 size-8 opacity-40" aria-hidden />
          Drag transactions onto categories or pick from suggested labels.
        </div>
      </div>
    </PreviewChrome>
  );
}

export function AttachProofPreview() {
  return (
    <PreviewChrome stepNumber={3} title="Attach Proof">
      <div className="rounded-lg border border-border bg-card p-4">
        <div className="mb-3 flex items-center justify-between">
          <span className="text-sm font-semibold">Receipts</span>
          <Paperclip className="size-4 text-muted-foreground" aria-hidden />
        </div>
        <div className="space-y-2">
          {[
            ["invoice_march.pdf", "Uploaded"],
            ["venue_deposit.png", "Pending OCR"],
          ].map(([name, status]) => (
            <div
              key={name}
              className="flex items-center justify-between rounded-md border border-border bg-background px-3 py-2 text-sm"
            >
              <span className="truncate font-medium">{name}</span>
              <span className="text-xs text-muted-foreground">{status}</span>
            </div>
          ))}
        </div>
      </div>
    </PreviewChrome>
  );
}

export function ReviewApprovePreview() {
  return (
    <PreviewChrome stepNumber={4} title="Review & Approve">
      <div className="space-y-3 rounded-lg border border-border bg-card p-4">
        {[
          ["Catering hold", "Awaiting treasurer", "warning"],
          ["Parking permits", "Approved", "success"],
        ].map(([title, state, tone]) => (
          <div
            key={title}
            className="flex items-center justify-between rounded-md border border-border px-3 py-2.5"
          >
            <span className="text-sm font-medium">{title}</span>
            <span
              className={
                tone === "success"
                  ? "text-xs font-semibold text-success"
                  : "text-xs font-semibold text-warning"
              }
            >
              {state}
            </span>
          </div>
        ))}
        <div className="flex items-center gap-2 rounded-md bg-muted/50 px-3 py-2 text-xs text-muted-foreground">
          <ShieldCheck className="size-4 shrink-0 text-primary" aria-hidden />
          Dual approval enforced for transactions above your threshold.
        </div>
      </div>
    </PreviewChrome>
  );
}

export function ReportingPreview() {
  return (
    <PreviewChrome stepNumber={5} title="Automate Reporting">
      <div className="rounded-lg border border-border bg-card p-4">
        <div className="mb-4 flex items-center justify-between">
          <span className="text-sm font-semibold">Monthly transparency</span>
          <BarChart3 className="size-5 text-primary" aria-hidden />
        </div>
        <div className="flex h-24 items-end gap-1.5">
          {[40, 65, 52, 78, 55, 88, 62].map((h, i) => (
            <div key={i} className="flex-1 rounded-t bg-brand/40" style={{ height: `${h}%` }} />
          ))}
        </div>
        <p className="mt-3 text-xs text-muted-foreground">
          Export CSV or share a read-only summary link with members.
        </p>
      </div>
    </PreviewChrome>
  );
}

export function ArchiveAuditPreview() {
  return (
    <PreviewChrome stepNumber={6} title="Archive & Audit">
      <div className="rounded-lg border border-border bg-card p-4">
        <div className="mb-3 flex items-center gap-2">
          <Archive className="size-5 text-primary" aria-hidden />
          <span className="font-semibold">FY 2025 sealed</span>
        </div>
        <p className="text-sm text-muted-foreground">
          Books are read-only for members. Auditors retain export access.
        </p>
        <div className="mt-4 flex items-center gap-2 text-xs text-muted-foreground">
          <ClipboardCheck className="size-4 text-success" aria-hidden />
          Audit snapshot checksum verified
        </div>
      </div>
    </PreviewChrome>
  );
}

export function ProductTourStepPreview({ step }: { step: ProductTourStep }) {
  switch (step.id) {
    case 1:
      return <CreateOrganizationPreview />;
    case 2:
      return <CategorizePreview />;
    case 3:
      return <AttachProofPreview />;
    case 4:
      return <ReviewApprovePreview />;
    case 5:
      return <ReportingPreview />;
    case 6:
      return <ArchiveAuditPreview />;
    default:
      return null;
  }
}
