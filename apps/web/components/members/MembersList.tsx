"use client";

import * as React from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";

type MemberRow = {
  id: string;
  user_id: string;
  role: string;
  accepted_at: string | null;
  last_sign_in_at: string | null;
  display_label: string;
};

const ROLES = ["Admin", "Treasurer", "Auditor", "Member"] as const;

function formatLastSignIn(iso: string | null): string {
  if (!iso) return "—";
  const d = new Date(iso);
  const now = new Date();
  const diffMs = now.getTime() - d.getTime();
  const diffDays = Math.floor(diffMs / (24 * 60 * 60 * 1000));
  if (diffDays === 0) return "Today";
  if (diffDays === 1) return "Yesterday";
  if (diffDays < 7) return `${diffDays} days ago`;
  if (diffDays < 30) return `${Math.floor(diffDays / 7)} weeks ago`;
  return d.toLocaleDateString();
}

export function MembersList({ orgId }: { orgId: string }) {
  const [members, setMembers] = React.useState<MemberRow[]>([]);
  const [canManage, setCanManage] = React.useState(false);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);
  const [page, setPage] = React.useState(1);
  const pageSize = 25;
  const [total, setTotal] = React.useState(0);
  const [inviteOpen, setInviteOpen] = React.useState(false);
  const [changeRoleId, setChangeRoleId] = React.useState<string | null>(null);
  const [removeId, setRemoveId] = React.useState<string | null>(null);
  const [invites, setInvites] = React.useState<
    {
      id: string;
      email: string;
      role: string;
      created_at: string;
      expires_at: string;
      accepted_at: string | null;
    }[]
  >([]);

  const load = React.useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams({
        page: String(page),
        pageSize: String(pageSize),
      });
      const res = await fetch(`/api/orgs/${orgId}/members?${params.toString()}`);
      if (!res.ok) {
        const j = await res.json().catch(() => ({}));
        setError(j?.error ?? "Failed to load members");
        setMembers([]);
        return;
      }
      const j = (await res.json()) as {
        members: MemberRow[];
        can_manage: boolean;
        total?: number;
        page?: number;
        pageSize?: number;
      };
      setMembers(j.members ?? []);
      setCanManage(j.can_manage ?? false);
      setTotal(j.total ?? j.members?.length ?? 0);

      if (j.can_manage) {
        const invitesRes = await fetch(`/api/orgs/${orgId}/invites`);
        if (invitesRes.ok) {
          const inv = (await invitesRes.json()) as {
            invites: {
              id: string;
              email: string;
              role: string;
              created_at: string;
              expires_at: string;
              accepted_at: string | null;
            }[];
          };
          setInvites(inv.invites ?? []);
        }
      } else {
        setInvites([]);
      }
    } finally {
      setLoading(false);
    }
  }, [orgId, page, pageSize]);

  React.useEffect(() => {
    load();
  }, [load]);

  if (loading && members.length === 0) {
    return (
      <div className="rounded-xl border border-border bg-card p-8 text-center text-sm text-muted-foreground shadow-sm">
        Loading members…
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-xl border border-destructive/40 bg-card p-4 text-sm text-destructive shadow-sm">
        {error}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-sm text-muted-foreground">
          {total} member{total === 1 ? "" : "s"}
        </p>
        {canManage && (
          <Button
            className="rounded-lg"
            size="sm"
            onClick={() => setInviteOpen(true)}
          >
            Invite member
          </Button>
        )}
      </div>

      <div className="overflow-hidden rounded-xl border border-border bg-card shadow-sm">
        <table className="w-full border-collapse text-sm">
          <thead>
            <tr className="border-b border-border bg-muted/50">
              <th className="px-4 py-4 text-left text-xs font-semibold uppercase tracking-[0.05em] text-muted-foreground md:px-5">
                Member
              </th>
              <th className="px-4 py-4 text-left text-xs font-semibold uppercase tracking-[0.05em] text-muted-foreground md:px-5">
                Role
              </th>
              <th className="px-4 py-4 text-left text-xs font-semibold uppercase tracking-[0.05em] text-muted-foreground md:px-5">
                Last sign-in
              </th>
              {canManage && (
                <th className="px-4 py-4 text-right text-xs font-semibold uppercase tracking-[0.05em] text-muted-foreground md:px-5">
                  Actions
                </th>
              )}
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {members.map((m) => (
              <tr
                key={m.id}
                className="transition-colors hover:bg-muted/40"
              >
                <td className="px-4 py-3 font-medium text-foreground md:px-5">
                  {m.display_label}
                </td>
                <td className="px-4 py-3 capitalize text-foreground md:px-5">
                  {m.role}
                </td>
                <td className="px-4 py-3 text-muted-foreground md:px-5">
                  {formatLastSignIn(m.last_sign_in_at)}
                </td>
                {canManage && (
                  <td className="px-4 py-3 text-right md:px-5">
                    {m.role !== "Owner" && (
                      <>
                        <Button
                          variant="ghost"
                          size="sm"
                          className="h-8"
                          onClick={() => setChangeRoleId(m.id)}
                        >
                          Change role
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          className="h-8 text-destructive hover:text-destructive"
                          onClick={() => setRemoveId(m.id)}
                        >
                          Remove
                        </Button>
                      </>
                    )}
                  </td>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {total > pageSize && (
        <div className="flex items-center justify-between gap-2 text-xs text-muted-foreground">
          <div>
            Page {page} of {Math.max(1, Math.ceil(total / pageSize))}
          </div>
          <div className="flex gap-2">
            <Button
              variant="outline"
              size="sm"
              className="h-7 px-2"
              disabled={page === 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
            >
              Previous
            </Button>
            <Button
              variant="outline"
              size="sm"
              className="h-7 px-2"
              disabled={page >= Math.ceil(total / pageSize)}
              onClick={() =>
                setPage((p) => Math.min(Math.ceil(total / pageSize) || 1, p + 1))
              }
            >
              Next
            </Button>
          </div>
        </div>
      )}

      {inviteOpen && (
        <InviteMemberDialog
          orgId={orgId}
          onClose={() => setInviteOpen(false)}
          onSuccess={load}
        />
      )}

      {changeRoleId && (
        <ChangeRoleDialog
          memberId={changeRoleId}
          currentRole={
            members.find((m) => m.id === changeRoleId)?.role ?? "Member"
          }
          onClose={() => setChangeRoleId(null)}
          onSuccess={() => {
            setChangeRoleId(null);
            load();
          }}
        />
      )}

      {canManage && (
        <section className="space-y-3">
          <h2 className="font-heading text-base font-semibold text-foreground">
            Pending member invites
          </h2>
          {invites.length === 0 ? (
            <p className="text-sm text-muted-foreground">No pending invites.</p>
          ) : (
            <div className="overflow-hidden rounded-xl border border-border bg-card shadow-sm">
              <table className="w-full border-collapse text-sm">
                <thead>
                  <tr className="border-b border-border bg-muted/50">
                    <th className="px-4 py-4 text-left text-xs font-semibold uppercase tracking-[0.05em] text-muted-foreground md:px-5">
                      Email
                    </th>
                    <th className="px-4 py-4 text-left text-xs font-semibold uppercase tracking-[0.05em] text-muted-foreground md:px-5">
                      Role
                    </th>
                    <th className="px-4 py-4 text-left text-xs font-semibold uppercase tracking-[0.05em] text-muted-foreground md:px-5">
                      Invited
                    </th>
                    <th className="px-4 py-4 text-left text-xs font-semibold uppercase tracking-[0.05em] text-muted-foreground md:px-5">
                      Status
                    </th>
                    <th className="px-4 py-4 text-right text-xs font-semibold uppercase tracking-[0.05em] text-muted-foreground md:px-5">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {invites.map((inv) => {
                    const created = new Date(inv.created_at).toLocaleDateString();
                    const expired = new Date(inv.expires_at) < new Date();
                    const status = inv.accepted_at
                      ? "Accepted"
                      : expired
                      ? "Expired"
                      : "Pending";
                    const canRevoke = !inv.accepted_at && !expired;
                    return (
                      <tr key={inv.id} className="transition-colors hover:bg-muted/40">
                        <td className="px-4 py-3 font-mono text-xs md:px-5">
                          {inv.email}
                        </td>
                        <td className="px-4 py-3 text-xs capitalize md:px-5">
                          {inv.role}
                        </td>
                        <td className="px-4 py-3 text-xs text-muted-foreground md:px-5">
                          {created}
                        </td>
                        <td className="px-4 py-3 text-xs text-muted-foreground md:px-5">
                          {status}
                        </td>
                        <td className="px-4 py-3 text-right md:px-5">
                          {canRevoke && (
                            <Button
                              variant="ghost"
                              size="sm"
                              className="h-8 text-destructive hover:text-destructive"
                              onClick={async () => {
                                const ok = confirm(
                                  `Revoke invite for ${inv.email}?`
                                );
                                if (!ok) return;
                                const res = await fetch(
                                  `/api/orgs/${orgId}/invites?id=${inv.id}`,
                                  { method: "DELETE" }
                                );
                                if (!res.ok) {
                                  const j = await res.json().catch(() => ({}));
                                  alert(
                                    j?.error ?? "Failed to revoke invite"
                                  );
                                  return;
                                }
                                setInvites((prev) =>
                                  prev.filter((x) => x.id !== inv.id)
                                );
                              }}
                            >
                              Revoke
                            </Button>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </section>
      )}

      {removeId && (
        <RemoveMemberDialog
          memberId={removeId}
          displayLabel={
            members.find((m) => m.id === removeId)?.display_label ?? "Member"
          }
          onClose={() => setRemoveId(null)}
          onSuccess={() => {
            setRemoveId(null);
            load();
          }}
        />
      )}
    </div>
  );
}

function InviteMemberDialog({
  orgId,
  onClose,
  onSuccess,
}: {
  orgId: string;
  onClose: () => void;
  onSuccess: () => void;
}) {
  const [email, setEmail] = React.useState("");
  const [role, setRole] = React.useState<string>("Member");
  const [loading, setLoading] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [inviteLink, setInviteLink] = React.useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setInviteLink(null);
    try {
      const res = await fetch(`/api/orgs/${orgId}/invites`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim(), role }),
      });
      const j = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(j?.error ?? "Failed to create invite");
        return;
      }
      const link = (j as { invite_link?: string }).invite_link;
      const token = (j as { token?: string }).token;
      if (link) {
        setInviteLink(link);
      } else if (token && typeof window !== "undefined") {
        setInviteLink(`${window.location.origin}/accept-invite?token=${token}`);
      }
    } finally {
      setLoading(false);
    }
  };

  const copyLink = () => {
    if (inviteLink) navigator.clipboard.writeText(inviteLink);
  };

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Invite member</DialogTitle>
          <DialogDescription>
            Enter their email and role. They will receive a link to join this
            organization (copy the link and send it to them if email is not
            configured).
          </DialogDescription>
        </DialogHeader>
        {inviteLink ? (
          <div className="space-y-3">
            <p className="text-sm text-muted-foreground">
              Invite created. Share this link with the person:
            </p>
            <div className="flex gap-2">
              <Input readOnly value={inviteLink} className="font-mono text-xs" />
              <Button variant="outline" size="sm" onClick={copyLink}>
                Copy
              </Button>
            </div>
            <DialogFooter>
              <Button
                onClick={() => {
                  onSuccess();
                  onClose();
                }}
              >
                Done
              </Button>
              <Button
                variant="outline"
                onClick={() => {
                  setInviteLink(null);
                  setEmail("");
                }}
              >
                Invite another
              </Button>
            </DialogFooter>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            {error && (
              <p className="text-sm text-destructive">{error}</p>
            )}
            <div>
              <Label htmlFor="invite-email">Email</Label>
              <Input
                id="invite-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="colleague@example.com"
                required
                className="mt-1"
              />
            </div>
            <div>
              <Label htmlFor="invite-role">Role</Label>
              <Select value={role} onValueChange={setRole}>
                <SelectTrigger id="invite-role" className="mt-1">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {ROLES.map((r) => (
                    <SelectItem key={r} value={r}>
                      {r}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={onClose}>
                Cancel
              </Button>
              <Button type="submit" disabled={loading}>
                {loading ? "Creating…" : "Create invite"}
              </Button>
            </DialogFooter>
          </form>
        )}
      </DialogContent>
    </Dialog>
  );
}

function ChangeRoleDialog({
  memberId,
  currentRole,
  onClose,
  onSuccess,
}: {
  memberId: string;
  currentRole: string;
  onClose: () => void;
  onSuccess: () => void;
}) {
  const [role, setRole] = React.useState(currentRole);
  const [loading, setLoading] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (role === currentRole) {
      onClose();
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`/api/members/${memberId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ role }),
      });
      const j = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(j?.error ?? "Failed to update role");
        return;
      }
      onSuccess();
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-sm">
        <DialogHeader>
          <DialogTitle>Change role</DialogTitle>
          <DialogDescription>
            Select the new role for this member.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          {error && <p className="text-sm text-destructive">{error}</p>}
          <div>
            <Label>Role</Label>
            <Select value={role} onValueChange={setRole}>
              <SelectTrigger className="mt-1">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {ROLES.map((r) => (
                  <SelectItem key={r} value={r}>
                    {r}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" disabled={loading}>
              {loading ? "Saving…" : "Save"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

function RemoveMemberDialog({
  memberId,
  displayLabel,
  onClose,
  onSuccess,
}: {
  memberId: string;
  displayLabel: string;
  onClose: () => void;
  onSuccess: () => void;
}) {
  const [loading, setLoading] = React.useState(false);

  const handleConfirm = async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/members/${memberId}`, {
        method: "DELETE",
      });
      if (!res.ok) {
        const j = await res.json().catch(() => ({}));
        alert(j?.error ?? "Failed to remove member");
        return;
      }
      onSuccess();
    } finally {
      setLoading(false);
    }
  };

  return (
    <AlertDialog open onOpenChange={(open) => !open && onClose()}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Remove member</AlertDialogTitle>
          <AlertDialogDescription>
            Remove <strong>{displayLabel}</strong> from this organization? They
            will lose access immediately.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel onClick={onClose}>Cancel</AlertDialogCancel>
          <AlertDialogAction
            onClick={handleConfirm}
            disabled={loading}
            className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
          >
            {loading ? "Removing…" : "Remove"}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
