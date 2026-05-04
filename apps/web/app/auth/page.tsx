"use client";

import React, { useState, useEffect } from "react";
import { useSearchParams } from "next/navigation";
import { supabaseBrowser } from "@/lib/supabase/browser";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import Link from "next/link";
import { ArrowRight, Lock, Mail } from "lucide-react";
import { AuthShell } from "@/components/auth/AuthShell";

function AuthContent() {
  const searchParams = useSearchParams();
  const nextUrl = searchParams.get("next") ?? "/app";
  const isProduction = process.env.NEXT_PUBLIC_NODE_ENV! === "production";
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL!;
  const [message, setMessage] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const [siEmail, setSiEmail] = useState("");
  const [siPassword, setSiPassword] = useState("");

  useEffect(() => {
    const next = searchParams.get("next");
    if (next && next.startsWith("/")) {
      document.cookie = `redirect_after_auth=${encodeURIComponent(next)}; path=/; max-age=300`;
    }
  }, [searchParams]);

  const [mlEmail, setMlEmail] = useState("");

  const supabase = supabaseBrowser();

  const handlePasswordSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setMessage(null);
    const { error } = await supabase.auth.signInWithPassword({
      email: siEmail,
      password: siPassword,
    });
    setLoading(false);
    if (error) return setMessage(error.message);
    window.location.assign(nextUrl);
  };

  const handleMagicLink = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setMessage(null);
    const { error } = await supabase.auth.signInWithOtp({
      email: mlEmail,
      options: {
        emailRedirectTo: `${baseUrl}/api/auth/callback`,
      },
    });
    setLoading(false);
    if (error) return setMessage(error.message);
    setMessage("Magic link sent. Check your inbox.");
  };

  const signupHref = isProduction
    ? "/#start"
    : nextUrl && nextUrl !== "/app"
      ? `/auth/signup?next=${encodeURIComponent(nextUrl)}`
      : "/auth/signup";

  return (
    <AuthShell>
      <div className="overflow-hidden rounded-xl border border-border bg-white shadow-sm">
        <div className="p-8">
          <div className="mb-8 flex rounded-lg bg-secondary p-1">
            <button className="flex-1 rounded-md bg-white px-4 py-2 text-xs font-semibold uppercase tracking-[0.05em] text-foreground shadow-sm">
              Sign in
            </button>
            <Link
              href={signupHref}
              className="flex-1 rounded-md px-4 py-2 text-center text-xs font-semibold uppercase tracking-[0.05em] text-muted-foreground transition-colors hover:text-foreground"
            >
              Sign up
            </Link>
          </div>

          <form onSubmit={handleMagicLink} className="space-y-4">
            <div className="space-y-2">
              <Label
                htmlFor="ml-email"
                className="text-xs font-semibold uppercase tracking-[0.05em] text-foreground"
              >
                Email address
              </Label>
              <div className="relative">
                <Mail className="pointer-events-none absolute left-3 top-1/2 size-5 -translate-y-1/2 text-muted-foreground" />
                <Input
                  id="ml-email"
                  type="email"
                  required
                  value={mlEmail}
                  onChange={(e) => setMlEmail(e.target.value)}
                  placeholder="name@organization.com"
                  className="h-11 rounded-lg pl-10"
                />
              </div>
              <p className="text-[13px] leading-[18px] text-muted-foreground">
                We&apos;ll send you a secure magic link for passwordless entry.
              </p>
            </div>

            <Button
              type="submit"
              disabled={loading}
              className="h-12 w-full rounded-lg text-base font-semibold"
            >
              {loading ? "Sending…" : "Send Magic Link"}
              <ArrowRight className="size-4" aria-hidden />
            </Button>
          </form>

          <div className="relative my-8">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-border" />
            </div>
            <div className="relative flex justify-center text-xs">
              <span className="bg-white px-4 text-xs font-semibold uppercase tracking-[0.05em] text-muted-foreground">
                Or use password
              </span>
            </div>
          </div>

          <form onSubmit={handlePasswordSignIn} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="si-email">Email</Label>
              <Input
                id="si-email"
                type="email"
                required
                value={siEmail}
                onChange={(e) => setSiEmail(e.target.value)}
                className="h-10 rounded-lg"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="si-password">Password</Label>
              <div className="relative">
                <Lock className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  id="si-password"
                  type="password"
                  required
                  value={siPassword}
                  onChange={(e) => setSiPassword(e.target.value)}
                  className="h-10 rounded-lg pl-9"
                />
              </div>
            </div>
            <Button type="submit" variant="outline" disabled={loading} className="w-full rounded-lg">
              {loading ? "Signing in…" : "Sign in with password"}
            </Button>
          </form>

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
          <p className="text-sm text-muted-foreground">New to OpenBooks?</p>
          <Link
            href={signupHref}
            className="text-sm font-semibold text-primary hover:underline"
          >
            {isProduction ? "Join updates" : "Create Organization"}
          </Link>
        </div>
      </div>
    </AuthShell>
  );
}

export default function AuthPage() {
  return (
    <React.Suspense fallback={<AuthShell><div className="text-center text-sm text-muted-foreground">Loading…</div></AuthShell>}>
      <AuthContent />
    </React.Suspense>
  );
}
