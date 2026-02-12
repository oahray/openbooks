"use client";

import { ReactNode } from "react";

export function FiltersPanel({
  label = "Filters",
  children,
  className = "",
}: {
  label?: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section
      className={`rounded-xl border bg-muted/30 px-4 py-3 md:px-4 md:py-3 ${className}`}
      aria-label={label}
    >
      <div className="flex flex-col gap-3">
        <h2 className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
          {label}
        </h2>
        <div className="flex flex-wrap items-end gap-2 md:gap-3">
          {children}
        </div>
      </div>
    </section>
  );
}
