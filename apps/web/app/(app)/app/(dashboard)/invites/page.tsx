"use client";

import * as React from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";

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
      <main className="mx-auto max-w-2xl space-y-6">
        <h1 className="text-2xl font-semibold">Invites</h1>
        <p className="text-sm text-muted-foreground">Loading…</p>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-2xl space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">Invites</h1>
        <p className="text-sm text-muted-foreground mt-1">
          Pending invitations to join organizations. Accept to join and switch to that org.
        </p>
      </div>

      {error && (
        <p className="text-sm text-destructive">{error}</p>
      )}

      {invites.length === 0 ? (
        <div className="rounded-xl border p-6 text-center text-sm text-muted-foreground">
          You have no pending invites. When someone invites you, they&apos;ll appear here.
        </div>
      ) : (
        <ul className="space-y-2">
          {invites.map((inv) => {
            const expiresAt = new Date(inv.expires_at);
            const expired = expiresAt < new Date();
            return (
              <li
                key={inv.invite_id}
                className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-xl border p-4"
              >
                <div>
                  <p className="font-medium">{inv.org_name}</p>
                  <p className="text-xs text-muted-foreground capitalize">
                    Role: {inv.role}
                    {expired && (
                      <span className="ml-2 text-destructive">Expired</span>
                    )}
                  </p>
                </div>
                <div className="flex gap-2">
                  {expired ? (
                    <span className="text-xs text-muted-foreground">Link expired</span>
                  ) : (
                    <Link href={`/accept-invite?token=${inv.token}`}>
                      <Button size="sm">Accept</Button>
                    </Link>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </main>
  );
}
