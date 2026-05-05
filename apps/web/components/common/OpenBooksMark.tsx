import { cn } from "@/lib/utils";

/**
 * OpenBooks mark: an open book with a solid left page and a right page showing
 * bars plus an upward trend arrow. Ink uses currentColor; the right page uses
 * var(--background) so the mark remains legible in light and dark themes.
 */
export function OpenBooksMark({
  className,
  title = "OpenBooks",
}: {
  className?: string;
  /** Pass empty string for decorative-only (aria-hidden). */
  title?: string;
}) {
  const decorative = title === "";

  return (
    <svg
      viewBox="0 0 1024 1024"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={cn("shrink-0", className)}
      aria-hidden={decorative}
      role={decorative ? undefined : "img"}
    >
      {!decorative && <title>{title}</title>}

      {/* Back cover / outer book frame */}
      <path
        d="M214 338h-42c-14 0-25 11-25 25v332c0 14 11 25 25 25h295c12 24 32 39 45 39s33-15 45-39h295c14 0 25-11 25-25V363c0-14-11-25-25-25h-42"
        stroke="currentColor"
        strokeWidth={28}
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {/* Left page: solid ink with curved top and bottom edges. */}
      <path
        d="M252 300c117-10 203 16 260 65v338c-62-43-155-48-260-37-16 2-28-10-28-26V328c0-15 12-27 28-28Z"
        fill="currentColor"
      />

      {/* Right page: white/themed paper with the same curved book shape. */}
      <path
        d="M512 365c57-49 143-75 260-65 16 1 28 13 28 28v312c0 16-12 28-28 26-105-11-198-6-260 37V365Z"
        fill="var(--background)"
        stroke="currentColor"
        strokeWidth={22}
        strokeLinejoin="round"
      />

      {/* Bar chart on the right page. */}
      <rect x="562" y="558" width="32" height="85" fill="currentColor" />
      <rect x="620" y="508" width="32" height="135" fill="currentColor" />
      <rect x="678" y="536" width="32" height="107" fill="currentColor" />
      <rect x="736" y="460" width="32" height="183" fill="currentColor" />

      {/* Upward trend line and arrow. */}
      <path
        d="M558 520 624 450l47 48 76-92"
        stroke="currentColor"
        strokeWidth={28}
        strokeLinecap="square"
        strokeLinejoin="miter"
      />
      <path d="M724 391 790 365 773 436Z" fill="currentColor" />
    </svg>
  );
}
