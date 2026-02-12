"use client";

import React, { useState, useEffect } from "react";
import { useSearchParams } from "next/navigation";
import { supabaseBrowser } from "@/lib/supabase/browser";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import Link from "next/link";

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

  const SignupLink = () => {
    return (
      <p className="text-sm mt-2">
        Don’t have an account?{" "}
        {isProduction ? (
          <Link href="/#join" className="underline">
            Join OpenBooks
          </Link>
        ) : (
          <Link href="/auth/signup" className="underline">
            Sign up
          </Link>
        )}
      </p>
    );
  };

  return (
    <div className="mx-auto max-w-md items-center">
      <h1 className="mx-10 text-2xl font-semibold mb-6">Sign in</h1>
      <Tabs defaultValue="password" className="w-full">
        <TabsList className="grid grid-cols-2">
          <TabsTrigger value="password">Email & Password</TabsTrigger>
          <TabsTrigger value="magic">Magic Link</TabsTrigger>
        </TabsList>

        <TabsContent value="password" className="mt-6">
          <form onSubmit={handlePasswordSignIn} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="si-email">Email</Label>
              <Input
                id="si-email"
                type="email"
                required
                value={siEmail}
                onChange={(e) => setSiEmail(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="si-password">Password</Label>
              <Input
                id="si-password"
                type="password"
                required
                value={siPassword}
                onChange={(e) => setSiPassword(e.target.value)}
              />
            </div>
            <div className="text-center">
              <Button type="submit" disabled={loading}>
                {loading ? "Signing in…" : "Sign in"}
              </Button>
              <SignupLink />
            </div>
          </form>
        </TabsContent>

        <TabsContent value="magic" className="mt-6">
          <form onSubmit={handleMagicLink} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="ml-email">Email</Label>
              <Input
                id="ml-email"
                type="email"
                required
                value={mlEmail}
                onChange={(e) => setMlEmail(e.target.value)}
              />
            </div>
            <div className="text-center">
              <Button type="submit" disabled={loading}>
                {loading ? "Sending…" : "Send magic link"}
              </Button>
              <SignupLink />
            </div>
          </form>
        </TabsContent>
      </Tabs>

      {message && (
        <p className="mt-4 text-sm text-red-600" role="status">
          {message}
        </p>
      )}
    </div>
  );
}

export default function AuthPage() {
  return (
    <React.Suspense fallback={<div className="mx-auto max-w-md text-center text-muted-foreground">Loading…</div>}>
      <AuthContent />
    </React.Suspense>
  );
}
