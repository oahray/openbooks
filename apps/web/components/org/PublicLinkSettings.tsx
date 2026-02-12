"use client";

import * as React from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

type Props = {
  orgId: string;
};

type State =
  | { status: "idle" | "loading"; token: string | null; error: string | null; hasAccess: boolean }
  | { status: "ready"; token: string | null; error: string | null; hasAccess: boolean };

export function PublicLinkSettings({ orgId }: Props) {
  const [state, setState] = React.useState<State>({
    status: "idle",
    token: null,
    error: null,
    hasAccess: true,
  });

  const [origin, setOrigin] = React.useState<string>("");

  React.useEffect(() => {
    setOrigin(window.location.origin);
  }, []);

  React.useEffect(() => {
    let cancelled = false;
    async function load() {
      setState((s) => ({ ...s, status: "loading", error: null }));
      try {
        const res = await fetch(`/api/public-link?org_id=${encodeURIComponent(orgId)}`);
        if (res.status === 401 || res.status === 403) {
          if (!cancelled) {
            setState({
              status: "ready",
              token: null,
              error: null,
              hasAccess: false,
            });
          }
          return;
        }
        if (!res.ok) {
          const j = await res.json().catch(() => ({}));
          if (!cancelled) {
            setState({
              status: "ready",
              token: null,
              error: j?.error ?? "Could not load public link status",
              hasAccess: true,
            });
          }
          return;
        }
        const j = (await res.json()) as { token: string | null };
        if (!cancelled) {
          setState({
            status: "ready",
            token: j.token ?? null,
            error: null,
            hasAccess: true,
          });
        }
      } catch {
        if (!cancelled) {
          setState({
            status: "ready",
            token: null,
            error: "Could not load public link status",
            hasAccess: true,
          });
        }
      }
    }
    load();
    return () => {
      cancelled = true;
    };
  }, [orgId]);

  const isLoading = state.status === "loading";
  const isEnabled = !!state.token;

  const publicUrl =
    state.token && origin
      ? `${origin}/p/${state.token}`
      : state.token
      ? `/p/${state.token}`
      : "";

  async function handleEnable() {
    setState((s) => ({ ...s, status: "loading", error: null }));
    try {
      const res = await fetch("/api/public-link", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ org_id: orgId }),
      });
      if (!res.ok) {
        const j = await res.json().catch(() => ({}));
        setState((s) => ({
          ...s,
          status: "ready",
          error: j?.error ?? "Could not enable public link",
        }));
        return;
      }
      const j = (await res.json()) as { token: string | null };
      setState({
        status: "ready",
        token: j.token ?? null,
        error: null,
        hasAccess: true,
      });
    } catch {
      setState((s) => ({
        ...s,
        status: "ready",
        error: "Could not enable public link",
      }));
    }
  }

  async function handleDisable() {
    if (!confirm("Disable this public summary link? Existing URLs will stop working.")) {
      return;
    }
    setState((s) => ({ ...s, status: "loading", error: null }));
    try {
      const res = await fetch(
        `/api/public-link?org_id=${encodeURIComponent(orgId)}`,
        {
          method: "DELETE",
        }
      );
      if (!res.ok) {
        const j = await res.json().catch(() => ({}));
        setState((s) => ({
          ...s,
          status: "ready",
          error: j?.error ?? "Could not disable public link",
        }));
        return;
      }
      setState({
        status: "ready",
        token: null,
        error: null,
        hasAccess: true,
      });
    } catch {
      setState((s) => ({
        ...s,
        status: "ready",
        error: "Could not disable public link",
      }));
    }
  }

  async function handleCopy() {
    if (!publicUrl) return;
    try {
      await navigator.clipboard.writeText(publicUrl);
    } catch {
      // ignore; clipboard may be unavailable
    }
  }

  if (!state.hasAccess) {
    return (
      <div className="rounded-xl border p-4 text-sm text-muted-foreground space-y-2">
        <p className="font-medium text-foreground text-sm">
          Public summary link
        </p>
        <p>
          Only Owners and Admins can manage public links for this organization.
          Ask an owner if you need to share a public summary.
        </p>
      </div>
    );
  }

  return (
    <div className="rounded-xl border p-4 space-y-3">
      <div className="flex items-center justify-between gap-2">
        <div>
          <p className="text-sm font-medium">Public summary link</p>
          <p className="text-xs text-muted-foreground">
            Share a read-only, aggregated summary with anyone. Turning this off
            disables the link but keeps history. Re-enabling later will create a
            new link.
          </p>
        </div>
        <span
          className={cn(
            "inline-flex items-center rounded-full border px-2 py-0.5 text-xs",
            isEnabled
              ? "border-emerald-500/60 bg-emerald-50 text-emerald-700"
              : "border-slate-300 bg-slate-50 text-slate-600"
          )}
        >
          {isEnabled ? "On" : "Off"}
        </span>
      </div>

      {state.error && (
        <p className="text-xs text-red-600">{state.error}</p>
      )}

      {isEnabled && publicUrl ? (
        <div className="space-y-2">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
            <Input
              readOnly
              value={publicUrl}
              className="font-mono text-xs"
            />
            <div className="flex gap-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={handleCopy}
              >
                Copy link
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={handleDisable}
                disabled={isLoading}
              >
                Disable
              </Button>
            </div>
          </div>
          <p className="text-[11px] text-muted-foreground">
            Anyone with this link can see summarized, redacted data only. No
            individual transactions, memos, or email addresses are exposed.
          </p>
        </div>
      ) : (
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-xs text-muted-foreground">
            No active public link. Enable one to share high-level reports with
            your community.
          </p>
          <Button
            type="button"
            size="sm"
            onClick={handleEnable}
            disabled={isLoading}
          >
            {isLoading ? "Working..." : "Enable public link"}
          </Button>
        </div>
      )}
    </div>
  );
}

