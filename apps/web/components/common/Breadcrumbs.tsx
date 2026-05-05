"use client";
import Link from "next/link";
import { ChevronRight } from "lucide-react";

export function Breadcrumbs({
  items,
}: {
  items: { href?: string; label: string }[];
}) {
  return (
    <nav aria-label="Breadcrumb" className="text-[13px] text-muted-foreground">
      <ol className="flex flex-wrap items-center gap-1.5">
        {items.map((it, i) => (
          <li key={i} className="flex min-w-0 items-center gap-1.5">
            {i > 0 && (
              <ChevronRight
                className="size-3.5 shrink-0 opacity-70"
                aria-hidden
              />
            )}
            {it.href ? (
              <Link
                className="truncate hover:text-foreground transition-colors"
                href={it.href}
              >
                {it.label}
              </Link>
            ) : (
              <span className="truncate font-medium text-foreground">
                {it.label}
              </span>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}
