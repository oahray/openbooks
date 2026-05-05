import React from "react";
import { BarChart3, Eye, Shield, Zap } from "lucide-react";
import Link from "next/link";
import { Container } from "./MarketingChrome";

export function ProductTourBento() {
  return (
    <section className="border-t border-border bg-subtle-surface py-20">
      <Container>
        <h2 className="text-center font-heading text-3xl font-bold tracking-tight text-foreground md:text-4xl">
          Designed for the unique needs of groups
        </h2>
        <div className="mt-12 grid grid-cols-1 gap-4 md:grid-cols-2 md:grid-rows-[auto_auto]">
          <div className="flex min-h-[260px] flex-col rounded-2xl border border-border bg-card p-8 shadow-sm">
            <div className="mb-4 flex size-12 items-center justify-center rounded-full bg-primary/10 text-primary">
              <Eye className="size-6" aria-hidden />
            </div>
            <h3 className="font-heading text-xl font-bold text-foreground">Radical transparency</h3>
            <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
              Grant read-only access to every member. When everyone can see the ledger, trust is
              default—not an exception.
            </p>
            <div className="mt-6 flex-1 rounded-lg border border-dashed border-border bg-muted/30 p-4 text-center text-xs text-muted-foreground">
              <div className="mx-auto grid max-w-[200px] grid-cols-3 gap-1 text-[10px] font-mono">
                {["Date", "Fund", "Amount"].map((h) => (
                  <span key={h} className="font-semibold text-foreground/80">
                    {h}
                  </span>
                ))}
                {["04/12", "Events", "$120"].map((c) => (
                  <span key={c} className="text-foreground/70">
                    {c}
                  </span>
                ))}
              </div>
            </div>
          </div>

          <div className="row-span-1 flex min-h-[320px] flex-col rounded-2xl border border-slate-800 bg-slate-900 p-8 text-slate-50 shadow-sm md:min-h-[360px]">
            <div className="mb-4 flex size-12 items-center justify-center rounded-full bg-amber-500/20 text-amber-300">
              <Zap className="size-6" aria-hidden />
            </div>
            <h3 className="font-heading text-xl font-bold">Effortless simplicity</h3>
            <p className="mt-3 text-sm leading-relaxed text-slate-300">
              Built for volunteers, not accountants. No jargon—just a clear view of what is coming
              in and going out.
            </p>
            <div className="mt-6 flex-1 rounded-lg border border-white/10 bg-slate-800/80 p-4">
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                Automatic matching
              </p>
              <div className="mt-2 flex items-center gap-2 text-sm text-slate-200">
                <span className="flex size-6 items-center justify-center rounded-full bg-emerald-500/20 text-emerald-300">
                  ✓
                </span>
                Matched deposit to “Events” fund
              </div>
            </div>
          </div>

          <div className="flex min-h-[220px] flex-col rounded-2xl border border-border bg-card p-8 shadow-sm">
            <div className="mb-4 flex size-12 items-center justify-center rounded-full bg-primary/10 text-primary">
              <Shield className="size-6" aria-hidden />
            </div>
            <h3 className="font-heading text-xl font-bold text-foreground">Accountability first</h3>
            <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
              Require the right approvers for sensitive spend. A permanent log shows who approved
              what, and when.
            </p>
            <div className="mt-4 space-y-1.5 text-xs">
              <div className="flex justify-between rounded border border-border px-2 py-1.5">
                <span>Transfer $2,400</span>
                <span className="text-success">2 of 2</span>
              </div>
              <div className="flex justify-between rounded border border-border px-2 py-1.5">
                <span>Software renewal</span>
                <span className="text-warning">1 of 2</span>
              </div>
            </div>
          </div>

          <div className="flex min-h-[220px] flex-col rounded-2xl border border-border bg-card p-8 shadow-sm">
            <div className="mb-4 flex size-12 items-center justify-center rounded-full bg-primary/10 text-primary">
              <BarChart3 className="size-6" aria-hidden />
            </div>
            <h3 className="font-heading text-xl font-bold text-foreground">Reports for real people</h3>
            <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
              Visual, categorized summaries—exportable for meetings and published summaries when
              you want them.
            </p>
            <Link
              className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-primary hover:underline"
              href="/#features"
            >
              View sample layout <span aria-hidden>→</span>
            </Link>
            <div className="mt-4 flex h-16 items-end gap-1">
              {[30, 55, 45, 70, 50, 65, 40].map((h, i) => (
                <div key={i} className="flex-1 rounded-t bg-brand/45" style={{ height: `${h}%` }} />
              ))}
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}
