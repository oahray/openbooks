import Link from "next/link";

export function OBLogo({ href = "/app" }: { href?: string }) {
  return (
    <Link
      href={href}
      className="inline-flex items-center gap-1.5 text-foreground hover:text-foreground/90 transition-colors"
    >
      <span
        className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-brand"
        style={{
          backgroundColor: "var(--brand-muted)",
          boxShadow: "0 0 0 1px var(--brand-ring)",
        }}
      >
        <svg viewBox="0 0 24 24" className="h-4 w-4" aria-hidden>
          <path
            d="M4 6h16v12a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6Z"
            fill="currentColor"
            opacity="0.15"
          />
          <path
            d="M6 6v12a2 2 0 0 0 2 2M18 6v12a2 2 0 0 1-2 2"
            stroke="currentColor"
            strokeWidth="1.6"
            fill="none"
          />
          <path
            d="M8 9h6m-6 4h10"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinecap="round"
          />
        </svg>
      </span>
      <span className="font-semibold tracking-tight text-[15px]">OpenBooks</span>
    </Link>
  );
}
