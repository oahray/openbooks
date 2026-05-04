"use client";

import * as React from "react";
import { Menu, Settings, Mail, History } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { OrgSwitcher, OrgOption } from "@/components/org/OrgSwitcher";
import { SignOutButton } from "@/components/ui/AuthButton";
import { ThemeToggle } from "@/components/theme/ThemeToggle";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import type { OrgRole } from "@/lib/types";
import {
  navShowsActivity,
  navShowsSettings,
} from "@/lib/nav-access";

export function MobileHeaderMenu({
  orgs,
  currentOrgId,
  orgRole,
}: {
  orgs: OrgOption[];
  currentOrgId: string | null;
  orgRole: OrgRole | null;
}) {
  const [open, setOpen] = React.useState(false);
  const pathname = usePathname();

  const extraNavItems = [
    ...(navShowsActivity(orgRole)
      ? [{ href: "/app/activity", label: "Activity", icon: History }]
      : []),
    ...(navShowsSettings(orgRole)
      ? [{ href: "/app/settings", label: "Settings", icon: Settings }]
      : []),
  ];

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="ghost" size="icon" className="md:hidden">
          <Menu className="h-5 w-5" />
          <span className="sr-only">Menu</span>
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-sm">
        <DialogHeader>
          <DialogTitle>Menu</DialogTitle>
        </DialogHeader>
        <div className="mt-4 space-y-4">
          {orgs.length > 0 && (
            <div className="space-y-2">
              <div className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                Organization
              </div>
              <OrgSwitcher orgs={orgs} currentId={currentOrgId} />
            </div>
          )}

          {extraNavItems.length > 0 && (
            <div className="space-y-1">
              <div className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                Navigation
              </div>
              {extraNavItems.map((item) => {
                const Icon = item.icon;
                const active = pathname.startsWith(item.href);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setOpen(false)}
                    className={cn(
                      "flex items-center gap-3 px-3 py-2 rounded-lg transition-colors",
                      active
                        ? "bg-muted text-foreground"
                        : "text-muted-foreground hover:text-foreground hover:bg-muted/50"
                    )}
                  >
                    <Icon className="h-4 w-4" />
                    <span className="text-sm">{item.label}</span>
                  </Link>
                );
              })}
            </div>
          )}

          <div className="space-y-1 pt-4 border-t">
            <div className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
              Account
            </div>
            <div className="flex items-center justify-between px-3 py-2">
              <span className="text-sm text-muted-foreground">Theme</span>
              <ThemeToggle />
            </div>
            <Link
              href="/app/invites"
              onClick={() => setOpen(false)}
              className={cn(
                "flex items-center gap-3 px-3 py-2 rounded-lg transition-colors",
                pathname.startsWith("/app/invites")
                  ? "bg-muted text-foreground"
                  : "text-muted-foreground hover:text-foreground hover:bg-muted/50"
              )}
            >
              <Mail className="h-4 w-4" />
              <span className="text-sm">Invites</span>
            </Link>
            <SignOutButton />
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
