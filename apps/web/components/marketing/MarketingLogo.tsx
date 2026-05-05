import Link from "next/link";
import { OpenBooksMark } from "@/components/common/OpenBooksMark";

export function MarketingLogo() {
  return (
    <Link href="/" className="flex items-center gap-2.5 text-foreground">
      <OpenBooksMark className="size-8 text-foreground" title="" />
      <span className="font-heading text-lg font-bold tracking-[-0.015em]">
        OpenBooks
      </span>
    </Link>
  );
}
