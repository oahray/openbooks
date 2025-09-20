"use client";
import React, { useState, useEffect } from "react";
import { supabaseBrowser } from "@/lib/superbase-browser";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import Link from "next/link";
import { useSearchParams } from "next/navigation";

export default function AuthPage() {
  const params = useSearchParams();
  const [message, setMessage] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const [siEmail, setSiEmail] = useState("");
  const [siPassword, setSiPassword] = useState("");

  const [mlEmail, setMlEmail] = useState("");

  const supabase = supabaseBrowser();

  useEffect(() => {
    const err = params.get("error");
    if (err) setMessage(decodeURIComponent(err));
  }, [params]);

  const handlePasswordSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setMessage(null);
    const { error } = await supabase.auth.signInWithPassword({ email: siEmail, password: siPassword });
    setLoading(false);
    if (error) return setMessage(error.message);
    window.location.assign("/");
  };

  const handleMagicLink = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setMessage(null);
    const { error } = await supabase.auth.signInWithOtp({
      email: mlEmail,
      options: { emailRedirectTo: `${window.location.origin}/api/auth/callback` },
    });
    setLoading(false);
    if (error) return setMessage(error.message);
    setMessage("Magic link sent. Check your inbox.");
  };

  return (
    <div className="mx-auto max-w-md py-16">
      <h1 className="text-2xl font-semibold mb-6">Sign in</h1>
      <Tabs defaultValue="password" className="w-full">
        <TabsList className="grid grid-cols-2">
          <TabsTrigger value="password">Email & Password</TabsTrigger>
          <TabsTrigger value="magic">Magic Link</TabsTrigger>
        </TabsList>

        <TabsContent value="password" className="mt-6">
          <form onSubmit={handlePasswordSignIn} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="si-email">Email</Label>
              <Input id="si-email" type="email" required value={siEmail} onChange={(e) => setSiEmail(e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="si-password">Password</Label>
              <Input id="si-password" type="password" required value={siPassword} onChange={(e) => setSiPassword(e.target.value)} />
            </div>
            <Button type="submit" disabled={loading}>{loading ? "Signing in…" : "Sign in"}</Button>
            <p className="text-sm mt-2">Don’t have an account? <Link href="/auth/signup" className="underline">Sign up</Link></p>
          </form>
        </TabsContent>

        <TabsContent value="magic" className="mt-6">
          <form onSubmit={handleMagicLink} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="ml-email">Email</Label>
              <Input id="ml-email" type="email" required value={mlEmail} onChange={(e) => setMlEmail(e.target.value)} />
            </div>
            <Button type="submit" disabled={loading}>{loading ? "Sending…" : "Send magic link"}</Button>
            <p className="text-sm mt-2">Don’t have an account? <Link href="/auth/signup" className="underline">Sign up</Link></p>
          </form>
        </TabsContent>
      </Tabs>

      {message && <p className="mt-4 text-sm text-red-600" role="status">{message}</p>}
    </div>
  );
}
