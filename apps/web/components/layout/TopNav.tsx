// components/layout/TopNav.tsx
"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import clsx from "clsx";

const items = [
  { href: "/app", label: "Overview" },
  { href: "/app/transactions", label: "Transactions" },
  { href: "/app/activity", label: "Activity" },
  { href: "/app/settings", label: "Settings" },
];

export function TopNav() {
  const pathname = usePathname();
  const dashboardPath = "/app"
  return (
    <div className="mx-auto max-w-7xl flex items-center gap-3">
      <nav className="border-b hidden md:block">
        <ul className="flex gap-6 px-4 text-sm">
          {items.map((it) => {
            const active = it.href === dashboardPath ? it.href === pathname : pathname.startsWith(it.href);
            return (
              <li key={it.href}>
                <Link
                  href={it.href}
                  className={clsx(
                    "inline-block",
                    active
                      ? "font-medium text-foreground border-b-2 border-foreground"
                      : "text-muted-foreground hover:text-foreground"
                  )}
                >
                  {it.label}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
    </div>
  );
}
