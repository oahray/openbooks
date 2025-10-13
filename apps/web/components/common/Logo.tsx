import Link from "next/link";

export function OBLogo() {
  return (
    <Link href="/" className="inline-flex items-center gap-1 text-slate-900">
      <span className="inline-flex h-6 w-6 items-center justify-center rounded-xl bg-emerald-600/10 ring-1 ring-emerald-600/20">
        <svg viewBox="0 0 24 24" className="h-5 w-5" aria-hidden>
          <path
            d="M4 6h16v12a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6Z"
            fill="currentColor"
            opacity="0.1"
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
      <span className="font-semibold tracking-tight">OpenBooks</span>
    </Link>
  );
}
