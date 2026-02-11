"use client";

import { useSearchParams } from "next/navigation";
import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationLink,
  PaginationPrevious,
  PaginationNext,
  PaginationEllipsis,
} from "@/components/ui/pagination";

type Props = {
  page: number;                 // current page (1-based)
  baseHref: string;             // e.g. "/app/activity"
  totalPages?: number;          // use this if you have a count
  hasMore?: boolean;            // alternative if using fetch-(pageSize+1)
  showPages?: boolean;          // render 1 … N with ellipses when totalPages known
  siblingCount?: number;        // pages around current (default 1)
  boundaryCount?: number;       // start/end pages always visible (default 1)
};

export function PaginationControls({
  page,
  baseHref,
  totalPages,
  hasMore,
  showPages = true,
  siblingCount = 1,
  boundaryCount = 1,
}: Props) {
  const searchParams = useSearchParams();
  const prevDisabled = page <= 1;
  const nextDisabled =
    totalPages !== undefined ? page >= Math.max(1, totalPages) : hasMore === false;

  const hrefFor = (p: number | undefined) => {
    if (!p || p < 1) return undefined;
    const params = new URLSearchParams(searchParams.toString());
    if (p === 1) {
      params.delete("page");
    } else {
      params.set("page", String(p));
    }
    const queryString = params.toString();
    return `${baseHref}${queryString ? `?${queryString}` : ""}`;
  };

  const pages = (showPages && totalPages && totalPages > 1)
    ? buildPages(page, totalPages, siblingCount, boundaryCount)
    : [];

  return (
    <Pagination>
      <PaginationContent className="flex items-center gap-3">
        {/* Prev */}
        <PaginationItem className="flex flex-col">
          <PaginationPrevious
            href={!prevDisabled ? hrefFor(page - 1) : undefined}
            aria-disabled={prevDisabled}
            // size="large"
            className={prevDisabled ? "pointer-events-none opacity-50" : ""}
          />
        </PaginationItem>

        {/* Page list */}
        {pages.map((it, idx) => (
          <PaginationItem key={`${it.kind}-${idx}`} className="flex flex-col">
            {it.kind === "page" ? (
              <PaginationLink
                href={it.active ? undefined : hrefFor(it.value)}
                isActive={it.active}
                aria-current={it.active ? "page" : undefined}
                // size="large"
                // className={it.active ? "" : ""}
              >
                {it.value}
              </PaginationLink>
            ) : (
              <PaginationEllipsis className="flex flex-col"/>
            )}
          </PaginationItem>
        ))}

        {/* Next */}
        <PaginationItem className="flex flex-col">
          <PaginationNext
            href={!nextDisabled ? hrefFor(page + 1) : undefined}
            aria-disabled={nextDisabled}
            // size="large"
            className={nextDisabled ? "pointer-events-none opacity-50" : ""}
          />
        </PaginationItem>
      </PaginationContent>
    </Pagination>
  );
}

type PageToken =
  | { kind: "page"; value: number; active: boolean }
  | { kind: "ellipsis" };

// Adapted from MUI-style pagination logic
function buildPages(
  page: number,
  totalPages: number,
  siblingCount = 1,
  boundaryCount = 1
): PageToken[] {
  const range = (start: number, end: number) =>
    Array.from({ length: end - start + 1 }, (_, i) => start + i);

  const startPages = range(1, Math.min(boundaryCount, totalPages));
  const endPages = range(
    Math.max(totalPages - boundaryCount + 1, boundaryCount + 1),
    totalPages
  );

  const siblingsStart = Math.max(
    Math.min(
      page - siblingCount,
      totalPages - boundaryCount - siblingCount * 2 - 1
    ),
    boundaryCount + 2
  );

  const siblingsEnd = Math.min(
    Math.max(
      page + siblingCount,
      boundaryCount + siblingCount * 2 + 2
    ),
    endPages.length > 0 ? endPages[0] - 2 : totalPages - 1
  );

  const itemList: PageToken[] = [];

  for (const p of startPages) itemList.push({ kind: "page", value: p, active: p === page });

  // left ellipsis
  if (siblingsStart > boundaryCount + 2) {
    itemList.push({ kind: "ellipsis" });
  } else if (boundaryCount + 1 < totalPages - boundaryCount) {
    const p = boundaryCount + 1;
    itemList.push({ kind: "page", value: p, active: p === page });
  }

  // sibling pages
  for (const p of range(siblingsStart, siblingsEnd)) {
    if (p >= 1 && p <= totalPages) {
      itemList.push({ kind: "page", value: p, active: p === page });
    }
  }

  // right ellipsis
  if (siblingsEnd < totalPages - boundaryCount - 1) {
    itemList.push({ kind: "ellipsis" });
  } else if (totalPages - boundaryCount > boundaryCount) {
    const p = totalPages - boundaryCount;
    if (!itemList.find((x) => x.kind === "page" && x.value === p)) {
      itemList.push({ kind: "page", value: p, active: p === page });
    }
  }

  // end pages
  for (const p of endPages) itemList.push({ kind: "page", value: p, active: p === page });

  // de-duplicate just in case
  return dedupePages(itemList);
}

function dedupePages(items: PageToken[]): PageToken[] {
  const seen = new Set<string>();
  const out: PageToken[] = [];
  for (const it of items) {
    if (it.kind === "page" && seen.has(`p-${it.value}`)) continue;
    if (it.kind === "page") seen.add(`p-${it.value}`);
    out.push(it);
  }
  return out;
}
