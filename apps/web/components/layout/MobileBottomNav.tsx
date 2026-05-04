"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, FileText, BarChart3, History } from "lucide-react";
import { cn } from "@/lib/utils";
import type { OrgRole } from "@/lib/types";
import { navShowsActivity, navShowsReports } from "@/lib/nav-access";

type NavItem = { href: string; label: string; icon: typeof Home };

function bottomItems(role: OrgRole | null): NavItem[] {
  const base: NavItem[] = [
    { href: "/app", label: "Home", icon: Home },
    { href: "/app/transactions", label: "Transactions", icon: FileText },
  ];
  if (navShowsActivity(role)) {
    base.push({ href: "/app/activity", label: "Activity", icon: History });
  }
  if (navShowsReports(role)) {
    base.push({ href: "/app/reports", label: "Reports", icon: BarChart3 });
  }
  return base;
}

export function MobileBottomNav({ orgRole }: { orgRole: OrgRole | null }) {
  const pathname = usePathname();
  const dashboardPath = "/app";
  const items = bottomItems(orgRole);

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 border-t bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/80 md:hidden safe-area-inset-bottom">
      <div className="flex items-center justify-around px-1 py-1.5">
        {items.map((it) => {
          const active =
            it.href === dashboardPath
              ? it.href === pathname
              : pathname.startsWith(it.href);
          const Icon = it.icon;
          return (
            <Link
              key={it.href}
              href={it.href}
              className={cn(
                "flex flex-col items-center justify-center gap-1 px-2 py-2 rounded-lg transition-colors min-w-0 flex-1",
                active
                  ? "text-foreground bg-muted/50"
                  : "text-muted-foreground active:text-foreground active:bg-muted/30"
              )}
            >
              <Icon className="h-5 w-5 flex-shrink-0" />
              <span className="text-[10px] font-medium leading-tight truncate max-w-full">
                {it.label}
              </span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
