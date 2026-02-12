"use client";

import * as React from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { Button } from "@/components/ui/button";

type Peek = { email: string; org_name: string };
type AuthState = "loading" | "logged_out" | "logged_in" | "error";

function AcceptInviteContent() {
  const searchParams = useSearchParams();
  const token = searchParams.get("token");
  const [peek, setPeek] = React.useState<Peek | null | "invalid">(null);
  const [authState, setAuthState] = React.useState<AuthState>("loading");
  const [message, setMessage] = React.useState<string | null>(null);

  React.useEffect(() => {
    if (!token) return;
    fetch(`/api/invites/peek?token=${encodeURIComponent(token)}`)
      .then((r) => {
        if (r.ok) return r.json() as Promise<Peek>;
        return null;
      })
      .then((data) => {
        setPeek(data ?? "invalid");
      })
      .catch(() => setPeek("invalid"));
  }, [token]);

  React.useEffect(() => {
    if (!token || peek === null || peek === "invalid") return;

    let cancelled = false;
    setAuthState("loading");
    setMessage(null);

    fetch("/api/invites/accept", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ token }),
    })
      .then(async (res) => {
        if (cancelled) return;
        if (res.status === 401) {
          setAuthState("logged_out");
          return;
        }
        const j = await res.json().catch(() => ({}));
        if (res.status === 200) {
          const orgId = (j as { org_id?: string }).org_id;
          if (orgId && typeof window !== "undefined") {
            document.cookie = `org_id=${orgId}; path=/; max-age=31536000`;
            window.location.href = "/app";
          } else {
            window.location.href = "/app";
          }
          return;
        }
        setMessage((j as { error?: string }).error ?? "Could not accept invite.");
        setAuthState("logged_in");
      })
      .catch(() => {
        if (!cancelled) {
          setMessage("Something went wrong.");
          setAuthState("error");
        }
      });

    return () => {
      cancelled = true;
    };
  }, [token, peek]);

  if (!token) {
    return (
      <main className="min-h-screen flex items-center justify-center p-4">
        <div className="max-w-md text-center space-y-4">
          <h1 className="text-xl font-semibold">Invalid invite link</h1>
          <p className="text-sm text-muted-foreground">This link is missing the invite token.</p>
          <Link href="/app">
            <Button>Go to app</Button>
          </Link>
        </div>
      </main>
    );
  }

  if (peek === "invalid") {
    return (
      <main className="min-h-screen flex items-center justify-center p-4">
        <div className="max-w-md text-center space-y-4">
          <h1 className="text-xl font-semibold">Invalid or expired invite</h1>
          <p className="text-sm text-muted-foreground">
            This invite link is no longer valid or has expired.
          </p>
          <Link href="/app">
            <Button>Go to app</Button>
          </Link>
        </div>
      </main>
    );
  }

  if (peek === null || authState === "loading") {
    return (
      <main className="min-h-screen flex items-center justify-center p-4">
        <p className="text-sm text-muted-foreground">Loading…</p>
      </main>
    );
  }

  if (authState === "logged_out" && peek) {
    const nextUrl = `/accept-invite?token=${token}`;
    const goToSignup = () => {
      if (typeof window !== "undefined") {
        try {
          sessionStorage.setItem("invite_email", peek.email);
        } catch {
          /* ignore */
        }
      }
      window.location.href = `/auth/signup?next=${encodeURIComponent(nextUrl)}`;
    };
    const signinUrl = `/auth?next=${encodeURIComponent(nextUrl)}`;
    return (
      <main className="min-h-screen flex items-center justify-center p-4">
        <div className="max-w-md text-center space-y-4">
          <h1 className="text-xl font-semibold">You&apos;re invited</h1>
          <p className="text-sm text-muted-foreground">
            <span className="font-medium text-foreground">{peek.org_name}</span> invited you to join their organization.
          </p>
          <p className="text-sm text-muted-foreground">
            Don&apos;t have an account? Create one with that email and a password. If you already
            have an account, sign in—then you&apos;ll join automatically.
          </p>
          <div className="flex flex-col sm:flex-row gap-2 justify-center">
            <Button className="w-full sm:w-auto" onClick={goToSignup}>
              Create account
            </Button>
            <Link href={signinUrl}>
              <Button variant="outline" className="w-full sm:w-auto">
                Sign in
              </Button>
            </Link>
          </div>
        </div>
      </main>
    );
  }

  if (authState === "logged_in" || authState === "error") {
    return (
      <main className="min-h-screen flex items-center justify-center p-4">
        <div className="max-w-md text-center space-y-4">
          <h1 className="text-xl font-semibold">Accept invite</h1>
          {peek && (
            <p className="text-sm text-muted-foreground">
              Join <span className="font-medium text-foreground">{peek.org_name}</span>?
            </p>
          )}
          {message && <p className="text-sm text-destructive">{message}</p>}
          <div className="flex gap-2 justify-center">
            <Link href="/app">
              <Button variant="outline">Go to app</Button>
            </Link>
            <Button
              onClick={async () => {
                setAuthState("loading");
                setMessage(null);
                const res = await fetch("/api/invites/accept", {
                  method: "POST",
                  headers: { "Content-Type": "application/json" },
                  body: JSON.stringify({ token }),
                });
                const j = await res.json().catch(() => ({}));
                if (res.ok && (j as { org_id?: string }).org_id) {
                  document.cookie = `org_id=${(j as { org_id: string }).org_id}; path=/; max-age=31536000`;
                  window.location.href = "/app";
                } else {
                  setMessage((j as { error?: string }).error ?? "Could not accept.");
                  setAuthState("logged_in");
                }
              }}
            >
              Try again
            </Button>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen flex items-center justify-center p-4">
      <p className="text-sm text-muted-foreground">Redirecting…</p>
    </main>
  );
}

export default function AcceptInvitePage() {
  return (
    <React.Suspense
      fallback={
        <main className="min-h-screen flex items-center justify-center p-4">
          <p className="text-sm text-muted-foreground">Loading…</p>
        </main>
      }
    >
      <AcceptInviteContent />
    </React.Suspense>
  );
}
