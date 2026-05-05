"use client";

import * as React from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { AuthShell } from "@/components/auth/AuthShell";
import { MailCheck } from "lucide-react";

type Peek = { email: string; org_name: string };
type AuthState = "loading" | "logged_out" | "logged_in" | "error";

function InviteCard({
  title,
  children,
}: React.PropsWithChildren<{ title: string }>) {
  return (
    <AuthShell
      title="You’re invited"
      subtitle="Accept an invitation to join an OpenBooks organization and continue with the right access level."
    >
      <div className="overflow-hidden rounded-xl border border-border bg-card shadow-sm">
        <div className="p-8 text-center">
          <div className="mx-auto mb-4 flex size-12 items-center justify-center rounded-full bg-brand-muted text-brand">
            <MailCheck className="size-6" aria-hidden />
          </div>
          <h1 className="font-heading text-2xl font-semibold tracking-[-0.01em] text-foreground">
            {title}
          </h1>
          <div className="mt-4 space-y-4">{children}</div>
        </div>
      </div>
    </AuthShell>
  );
}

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
      <InviteCard title="Invalid invite link">
        <p className="text-sm text-muted-foreground">
          This link is missing the invite token.
        </p>
        <Button asChild className="rounded-lg">
          <Link href="/app">Go to app</Link>
        </Button>
      </InviteCard>
    );
  }

  if (peek === "invalid") {
    return (
      <InviteCard title="Invalid or expired invite">
        <p className="text-sm text-muted-foreground">
          This invite link is no longer valid or has expired.
        </p>
        <Button asChild className="rounded-lg">
          <Link href="/app">Go to app</Link>
        </Button>
      </InviteCard>
    );
  }

  if (peek === null || authState === "loading") {
    return (
      <AuthShell
        title="Checking invite"
        subtitle="We’re validating the invite before continuing."
      >
        <div className="rounded-xl border border-border bg-card p-8 text-center text-sm text-muted-foreground shadow-sm">
          Loading…
        </div>
      </AuthShell>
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
      <InviteCard title="Join organization">
        <p className="text-sm text-muted-foreground">
          <span className="font-medium text-foreground">{peek.org_name}</span>{" "}
          invited <span className="font-medium text-foreground">{peek.email}</span>{" "}
          to join their organization.
        </p>
        <p className="text-sm text-muted-foreground">
          Create an account with that email, or sign in if you already have one.
          After sign-in, the invite will be accepted automatically.
        </p>
        <div className="flex flex-col justify-center gap-2 sm:flex-row">
          <Button
            className="w-full rounded-lg sm:w-auto"
            onClick={goToSignup}
          >
            Create account
          </Button>
          <Button
            asChild
            variant="outline"
            className="w-full rounded-lg sm:w-auto"
          >
            <Link href={signinUrl}>Sign in</Link>
          </Button>
        </div>
      </InviteCard>
    );
  }

  if (authState === "logged_in" || authState === "error") {
    return (
      <InviteCard title="Accept invite">
        {peek && (
          <p className="text-sm text-muted-foreground">
            Join{" "}
            <span className="font-medium text-foreground">{peek.org_name}</span>?
          </p>
        )}
        {message && <p className="text-sm text-destructive">{message}</p>}
        <div className="flex flex-wrap justify-center gap-2">
          <Button asChild variant="outline" className="rounded-lg">
            <Link href="/app">Go to app</Link>
          </Button>
          <Button
            className="rounded-lg"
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
      </InviteCard>
    );
  }

  return (
    <AuthShell title="Redirecting" subtitle="Taking you to OpenBooks.">
      <div className="rounded-xl border border-border bg-card p-8 text-center text-sm text-muted-foreground shadow-sm">
        Redirecting…
      </div>
    </AuthShell>
  );
}

export default function AcceptInvitePage() {
  return (
    <React.Suspense
      fallback={
        <AuthShell title="Checking invite" subtitle="We’re loading your invite.">
          <div className="rounded-xl border border-border bg-card p-8 text-center text-sm text-muted-foreground shadow-sm">
            Loading…
          </div>
        </AuthShell>
      }
    >
      <AcceptInviteContent />
    </React.Suspense>
  );
}
