"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import clsx from "clsx";
import type { OrgRole } from "@/lib/types";
import {
  navShowsActivity,
  navShowsReports,
  navShowsSettings,
} from "@/lib/nav-access";

const navItems = (role: OrgRole | null) =>
  [
    { href: "/app", label: "Overview" },
    { href: "/app/transactions", label: "Transactions" },
    ...(navShowsReports(role) ? [{ href: "/app/reports", label: "Reports" }] : []),
    ...(navShowsActivity(role) ? [{ href: "/app/activity", label: "Activity" }] : []),
    ...(navShowsSettings(role) ? [{ href: "/app/settings", label: "Settings" }] : []),
  ];

export function TopNav({ orgRole }: { orgRole: OrgRole | null }) {
  const pathname = usePathname();
  const dashboardPath = "/app";
  const items = navItems(orgRole);

  return (
    <div className="mx-auto max-w-7xl flex items-center gap-3">
      <nav className="border-b hidden md:block">
        <ul className="flex gap-6 px-4 text-sm">
          {items.map((it) => {
            const active =
              it.href === dashboardPath
                ? it.href === pathname
                : pathname.startsWith(it.href);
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
