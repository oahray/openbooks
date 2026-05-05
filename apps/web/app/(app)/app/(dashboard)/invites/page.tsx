"use client";

import * as React from "react";
import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

type InviteRow = {
  invite_id: string;
  org_id: string;
  org_name: string;
  token: string;
  role: string;
  expires_at: string;
};

export default function InvitesPage() {
  const [invites, setInvites] = React.useState<InviteRow[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);

  React.useEffect(() => {
    fetch("/api/invites/mine")
      .then((r) => {
        if (!r.ok) throw new Error("Failed to load invites");
        return r.json();
      })
      .then((j: { invites?: InviteRow[] }) => {
        setInvites(j.invites ?? []);
      })
      .catch(() => setError("Could not load your invites."))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <main className="space-y-6 py-2">
        <div>
          <h1 className="font-heading text-3xl font-bold tracking-tight text-foreground">
            Invites
          </h1>
          <p className="mt-1 text-sm italic text-muted-foreground">
            Pending invitations to join organizations.
          </p>
        </div>
        <div className="rounded-xl border border-border bg-card p-8 text-center text-sm text-muted-foreground shadow-sm">
          Loading…
        </div>
      </main>
    );
  }

  return (
    <main className="space-y-6 py-2">
      <div>
        <h1 className="font-heading text-3xl font-bold tracking-tight text-foreground">
          Invites
        </h1>
        <p className="mt-1 text-sm italic text-muted-foreground">
          Accept an invite to join an organization and switch to it from the org
          menu.
        </p>
      </div>

      {error && (
        <div className="rounded-xl border border-destructive/40 bg-card px-4 py-3 text-sm text-destructive shadow-sm">
          {error}
        </div>
      )}

      {invites.length === 0 ? (
        <div className="rounded-xl border border-border bg-card p-8 text-center text-sm text-muted-foreground shadow-sm">
          You have no pending invites. When someone invites you, they&apos;ll
          appear here.
        </div>
      ) : (
        <ul className="space-y-3">
          {invites.map((inv) => {
            const expiresAt = new Date(inv.expires_at);
            const expired = expiresAt < new Date();
            return (
              <li key={inv.invite_id}>
                <div
                  className={cn(
                    "flex flex-col gap-4 rounded-xl border border-border bg-card p-4 shadow-sm transition-colors sm:flex-row sm:items-center sm:justify-between md:p-5",
                    expired && "opacity-80"
                  )}
                >
                  <div className="min-w-0">
                    <p className="font-heading font-semibold text-foreground">
                      {inv.org_name}
                    </p>
                    <p className="mt-1 text-xs text-muted-foreground capitalize">
                      Role:{" "}
                      <span className="font-medium text-foreground">
                        {inv.role}
                      </span>
                      {expired && (
                        <span className="ml-2 font-medium text-destructive">
                          Expired
                        </span>
                      )}
                    </p>
                  </div>
                  <div className="flex shrink-0 items-center gap-2">
                    {expired ? (
                      <span className="text-xs text-muted-foreground">
                        Link expired
                      </span>
                    ) : (
                      <Button asChild size="sm" className="rounded-lg">
                        <Link
                          href={`/accept-invite?token=${inv.token}`}
                          className="inline-flex items-center gap-1"
                        >
                          Accept
                          <ChevronRight className="size-4" aria-hidden />
                        </Link>
                      </Button>
                    )}
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </main>
  );
}
