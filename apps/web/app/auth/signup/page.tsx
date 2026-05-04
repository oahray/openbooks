"use client";

import React, { useState, useEffect } from "react";
import { useSearchParams } from "next/navigation";
import { supabaseBrowser } from "@/lib/supabase/browser";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import Link from "next/link";
import { Lock, Mail } from "lucide-react";
import { AuthShell } from "@/components/auth/AuthShell";

function SignupContent() {
  const searchParams = useSearchParams();
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL!;
  const nextUrl = searchParams.get("next") ?? "/app";
  const isProduction = process.env.NEXT_PUBLIC_NODE_ENV! === "production";
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [password2, setPassword2] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  useEffect(() => {
    try {
      const stored = typeof window !== "undefined" ? sessionStorage.getItem("invite_email") : null;
      if (stored) {
        setEmail(stored);
        sessionStorage.removeItem("invite_email");
      }
    } catch {
      /* ignore */
    }
  }, []);

  const supabase = supabaseBrowser();

  const handleSignUp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (password.length < 6) {
      setMessage("Password must be at least 6 characters long");
      return;
    }
    if (password !== password2) {
      setMessage("Passwords do not match");
      return;
    }
    setLoading(true);
    setMessage(null);
    const { error } = await supabase.auth.signUp({ email, password, options: {
        emailRedirectTo: `${baseUrl}/api/auth/callback`,
      } });
    setLoading(false);
    if (error) return setMessage(error.message);
    setMessage("Account created. Redirecting…");
    window.location.assign(nextUrl);
  };

  const signinHref =
    nextUrl && nextUrl !== "/app"
      ? `/auth?next=${encodeURIComponent(nextUrl)}`
      : "/auth";

  return (
    <AuthShell title="Create your organization" subtitle="Start a transparent financial record for your community, then invite the people who help keep it accountable.">
      <div className="overflow-hidden rounded-xl border border-border bg-white shadow-sm">
        <div className="p-8">
          <div className="mb-8 flex rounded-lg bg-secondary p-1">
            <Link
              href={signinHref}
              className="flex-1 rounded-md px-4 py-2 text-center text-xs font-semibold uppercase tracking-[0.05em] text-muted-foreground transition-colors hover:text-foreground"
            >
              Sign in
            </Link>
            <button className="flex-1 rounded-md bg-white px-4 py-2 text-xs font-semibold uppercase tracking-[0.05em] text-foreground shadow-sm">
              Sign up
            </button>
          </div>

          {isProduction ? (
            <div className="space-y-4">
              <div className="rounded-lg border border-border bg-muted p-4">
                <p className="font-medium text-foreground">
                  Public signup is not open yet.
                </p>
                <p className="mt-1 text-sm text-muted-foreground">
                  OpenBooks is currently invite-based. If you have an invite,
                  sign in with the invited email and return to your invite link.
                </p>
              </div>
              <Button asChild className="w-full rounded-lg">
                <Link href={signinHref}>Sign in instead</Link>
              </Button>
            </div>
          ) : (
            <form onSubmit={handleSignUp} className="space-y-4">
              <div className="space-y-2">
                <Label
                  htmlFor="su-email"
                  className="text-xs font-semibold uppercase tracking-[0.05em] text-foreground"
                >
                  Email address
                </Label>
                <div className="relative">
                  <Mail className="pointer-events-none absolute left-3 top-1/2 size-5 -translate-y-1/2 text-muted-foreground" />
                  <Input
                    id="su-email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="name@organization.com"
                    className="h-11 rounded-lg pl-10"
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="su-password">Password</Label>
                <div className="relative">
                  <Lock className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                  <Input
                    id="su-password"
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="h-11 rounded-lg pl-9"
                  />
                </div>
                <p className="text-[13px] leading-[18px] text-muted-foreground">
                  At least 6 characters.
                </p>
              </div>
              <div className="space-y-2">
                <Label htmlFor="su-password2">Confirm password</Label>
                <Input
                  id="su-password2"
                  type="password"
                  required
                  value={password2}
                  onChange={(e) => setPassword2(e.target.value)}
                  className="h-11 rounded-lg"
                />
              </div>
              <Button type="submit" disabled={loading} className="h-12 w-full rounded-lg text-base font-semibold">
                {loading ? "Creating…" : "Create Organization"}
              </Button>
            </form>
          )}

          {message && (
            <div
              className="mt-4 rounded-lg border border-border bg-muted p-4 text-sm text-foreground"
              role="status"
            >
              {message}
            </div>
          )}
        </div>
        <div className="flex items-center justify-between border-t border-border bg-surface-container px-8 py-4">
          <p className="text-sm text-muted-foreground">Already have an account?</p>
          <Link href={signinHref} className="text-sm font-semibold text-primary hover:underline">
            Sign in
          </Link>
        </div>
      </div>
    </AuthShell>
  );
}

export default function SignupPage() {
  return (
    <React.Suspense fallback={<AuthShell><div className="text-center text-sm text-muted-foreground">Loading…</div></AuthShell>}>
      <SignupContent />
    </React.Suspense>
  );
}
