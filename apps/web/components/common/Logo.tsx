import Link from "next/link";
import { OpenBooksMark } from "@/components/common/OpenBooksMark";

export function OBLogo({ href = "/app" }: { href?: string }) {
  return (
    <Link
      href={href}
      className="inline-flex items-center gap-2.5 text-foreground transition-opacity hover:opacity-90"
    >
      <OpenBooksMark className="h-10 w-12 text-foreground" />
      <span className="font-heading text-base font-bold tracking-tight">
        OpenBooks
      </span>
    </Link>
  );
}
