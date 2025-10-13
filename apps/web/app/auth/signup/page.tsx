"use client";
import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { supabaseBrowser } from "@/lib/supabase/browser";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import Link from "next/link";

export default function SignupPage() {
  // For now redirect to join section in landing page
  // Until we fully open to public
  const router = useRouter();
  router.replace("/#join")

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [password2, setPassword2] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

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
    const { error } = await supabase.auth.signUp({ email, password });
    setLoading(false);
    if (error) return setMessage(error.message);
    // setMessage("Account created. You can now sign in.");
    window.location.assign("/app");
  };

  return (
    <div className="mx-auto max-w-md">
      <h1 className="text-2xl font-semibold mb-6 text-center">Sign up</h1>
      <form onSubmit={handleSignUp} className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="su-email">Email</Label>
          <Input id="su-email" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
        </div>
        <div className="space-y-2">
          <Label htmlFor="su-password">Password</Label>
          <Input id="su-password" type="password" required value={password} onChange={(e) => setPassword(e.target.value)} />
          <p className="text-xs text-muted-foreground">At least 6 characters</p>
        </div>
        <div className="space-y-2">
          <Label htmlFor="su-password2">Confirm Password</Label>
          <Input id="su-password2" type="password" required value={password2} onChange={(e) => setPassword2(e.target.value)} />
        </div>
        <div className="text-center"><Button type="submit" disabled={loading}>{loading ? "Creating…" : "Sign up"}</Button></div>
        <p className="text-sm mt-2 text-center">Already have an account? <Link href="/auth" className="underline">Sign in</Link></p>
      </form>
      {message && <p className="mt-4 text-sm text-red-600" role="status">{message}</p>}
    </div>
  );
}
