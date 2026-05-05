import React from "react";
import {
  ClipboardCheck,
  FileSpreadsheet,
  FileText,
  Landmark,
  Paperclip,
  Receipt,
  TrendingUp,
} from "lucide-react";

export function DashboardPreview() {
  return (
    <div className="relative">
      <div className="overflow-hidden rounded-xl border border-border bg-white p-4 shadow-2xl">
        <div className="rounded-lg border border-border bg-subtle-surface p-5">
          <div className="mb-5 flex items-start justify-between gap-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Financial Summary
              </p>
              <p className="mt-1 font-heading text-xl font-bold text-foreground">
                Community Fund
              </p>
            </div>
            <div className="rounded-lg bg-white px-3 py-2 text-right shadow-sm">
              <p className="text-xs text-muted-foreground">Balance</p>
              <p className="font-heading text-lg font-bold">$12,450</p>
            </div>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <div className="rounded-lg bg-white p-4 shadow-sm">
              <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Monthly trend
              </p>
              <div className="mt-6 flex h-24 items-end gap-2" aria-hidden>
                {[35, 52, 44, 70, 58, 80, 62].map((height, index) => (
                  <div
                    key={index}
                    className="flex-1 rounded-t bg-brand/35"
                    style={{ height: `${height}%` }}
                  />
                ))}
              </div>
            </div>
            <div className="rounded-lg bg-white p-4 shadow-sm">
              <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Categories
              </p>
              <div className="mt-5 space-y-3">
                {[
                  ["Events", "70%"],
                  ["Maintenance", "48%"],
                  ["Grants", "62%"],
                ].map(([label, width]) => (
                  <div key={label}>
                    <div className="mb-1 flex justify-between text-xs">
                      <span className="text-muted-foreground">{label}</span>
                      <span className="font-medium text-foreground">{width}</span>
                    </div>
                    <div className="h-2 rounded-full bg-muted">
                      <div
                        className="h-2 rounded-full bg-brand/50"
                        style={{ width }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="mt-4 overflow-hidden rounded-lg border border-border bg-white">
            <div className="grid grid-cols-[1fr_auto] border-b border-border px-4 py-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              <span>Recent transaction</span>
              <span>Status</span>
            </div>
            {[
              ["Venue deposit", "Approved"],
              ["Catering invoice", "Review"],
            ].map(([name, status]) => (
              <div
                key={name}
                className="grid grid-cols-[1fr_auto] items-center px-4 py-3 text-sm"
              >
                <span className="font-medium text-foreground">{name}</span>
                <span className="rounded-full bg-brand/10 px-2 py-1 text-xs font-semibold text-brand">
                  {status}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="absolute -bottom-6 -left-6 hidden rounded-lg border border-border bg-white p-4 shadow-xl md:block">
        <div className="flex items-center gap-3">
          <div className="rounded-full bg-success/10 p-2 text-success">
            <ClipboardCheck className="size-5" aria-hidden />
          </div>
          <div>
            <p className="text-sm font-bold text-foreground">Audit trail enabled</p>
            <p className="text-xs text-muted-foreground">Changes stay traceable</p>
          </div>
        </div>
      </div>
    </div>
  );
}

export function TransparencyPanelMock() {
  return (
    <div className="rounded-xl border border-white/10 bg-white/5 p-8 backdrop-blur-sm">
      <div className="space-y-6">
        <div className="flex items-center justify-between border-b border-white/10 pb-4">
          <span className="text-sm font-medium">Community Fund</span>
          <span className="text-lg font-bold">$12,450.00</span>
        </div>
        <div className="space-y-4">
          <div className="rounded border border-white/10 bg-white/5 p-3">
            <div className="mb-1 flex justify-between text-xs">
              <span className="font-bold uppercase tracking-widest opacity-60">
                Transaction ID #4829
              </span>
              <span className="font-bold text-success">Verified</span>
            </div>
            <p className="text-sm font-medium">Domain Renewal</p>
            <div className="mt-2 flex items-center gap-2">
              <Paperclip className="size-4" aria-hidden />
              <span className="text-xs opacity-60">invoice_4829.pdf</span>
            </div>
          </div>
          <div className="rounded border border-white/10 bg-white/5 p-3">
            <div className="mb-1 flex justify-between text-xs">
              <span className="font-bold uppercase tracking-widest opacity-60">
                Transaction ID #4830
              </span>
              <span className="font-bold text-warning">Pending</span>
            </div>
            <p className="text-sm font-medium">Catering for Annual Meetup</p>
            <div className="mt-2 flex items-center gap-2">
              <ClipboardCheck className="size-4" aria-hidden />
              <span className="text-xs opacity-60">Waiting for treasurer approval</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function ReportCard({
  icon,
  title,
  children,
}: {
  icon: React.ReactNode;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div className="rounded-lg border border-border bg-white p-8">
      <div className="mb-4 flex justify-center text-primary">{icon}</div>
      <h4 className="mb-2 font-heading text-lg font-bold text-foreground">{title}</h4>
      <p className="text-sm text-muted-foreground">{children}</p>
    </div>
  );
}

export function ReportingOverviewMock() {
  return (
    <div className="grid grid-cols-1 gap-8 md:grid-cols-3">
      <ReportCard
        icon={<Landmark className="size-10" aria-hidden />}
        title="Real-time Balances"
      >
        Track fund calculations across categories and accounts.
      </ReportCard>
      <ReportCard
        icon={<TrendingUp className="size-10" aria-hidden />}
        title="Spending Trends"
      >
        Visualize monthly activity to help plan for what comes next.
      </ReportCard>
      <ReportCard
        icon={<FileSpreadsheet className="size-10" aria-hidden />}
        title="One-Click Exports"
      >
        Download complete histories as CSV for meetings or review.
      </ReportCard>
    </div>
  );
}

export function TransparencyFeatureSection() {
  return (
    <div className="grid grid-cols-1 items-center gap-16 md:grid-cols-2">
      <div>
        <h2 className="mb-6 font-heading text-3xl font-bold">
          Built for Radical Transparency
        </h2>
        <div className="space-y-8">
          <div className="flex gap-4">
            <div className="mt-1">
              <Receipt className="size-6" aria-hidden />
            </div>
            <div>
              <h4 className="mb-2 font-heading text-xl font-bold">Receipts + Audit Trail</h4>
              <p className="text-sm leading-relaxed text-primary-foreground/70">
                Keep evidence next to transactions. The audit trail shows what changed, who
                changed it, and when.
              </p>
            </div>
          </div>
          <div className="flex gap-4">
            <div className="mt-1">
              <FileText className="size-6" aria-hidden />
            </div>
            <div>
              <h4 className="mb-2 font-heading text-xl font-bold">Public Summary Page</h4>
              <p className="text-sm leading-relaxed text-primary-foreground/70">
                Optionally publish a read-only summary of balances and totals while keeping
                sensitive line-item details private.
              </p>
            </div>
          </div>
        </div>
      </div>
      <TransparencyPanelMock />
    </div>
  );
}
