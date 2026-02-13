"use client";

import * as React from "react";
import Script from "next/script";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

// Site key is safe to expose: it only loads the widget. Verification uses the secret key on the server.
const TURNSTILE_SITE_KEY = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY ?? "";

export function EarlyAccessForm() {
  const [email, setEmail] = React.useState("");
  const [status, setStatus] = React.useState<"idle" | "loading" | "success" | "error">("idle");
  const [message, setMessage] = React.useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!email.trim() || status === "loading") return;
    setStatus("loading");
    setMessage("");
    const turnstileToken = TURNSTILE_SITE_KEY
      ? (document.querySelector('textarea[name="cf-turnstile-response"]') as HTMLTextAreaElement | null)?.value ?? ""
      : "";
    try {
      const res = await fetch("/api/early-access", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim(), turnstileToken }),
      });
      const data = (await res.json().catch(() => ({}))) as { ok?: boolean; message?: string; error?: string };
      if (res.ok && data.ok) {
        setStatus("success");
        setMessage(data.message ?? "You're on the list.");
        setEmail("");
      } else {
        setStatus("error");
        setMessage(data.error ?? "Something went wrong. Please try again.");
      }
    } catch {
      setStatus("error");
      setMessage("Something went wrong. Please try again.");
    }
  }

  if (status === "success") {
    return (
      <div className="rounded-2xl border border-emerald-200 bg-emerald-50/80 px-6 py-5 text-center">
        <p className="text-emerald-800 font-medium">{message}</p>
        <p className="mt-1 text-sm text-emerald-700/90">
          No spam. We&apos;ll only email you when OpenBooks is ready for you.
        </p>
      </div>
    );
  }

  return (
    <>
      {TURNSTILE_SITE_KEY && (
        <Script
          src="https://challenges.cloudflare.com/turnstile/v0/api.js"
          strategy="lazyOnload"
        />
      )}
      <form onSubmit={handleSubmit} className="flex flex-col gap-3">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-center">
          <label htmlFor="early-access-email" className="sr-only">
            Email address
          </label>
          <Input
            id="early-access-email"
            type="email"
            placeholder="you@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            disabled={status === "loading"}
            className="h-11 w-full min-w-0 rounded-xl border-slate-300 bg-white sm:w-72"
          />
          <Button
            type="submit"
            disabled={status === "loading"}
            className="h-11 shrink-0 rounded-xl bg-emerald-700 px-6 font-semibold text-white hover:bg-emerald-800"
          >
            {status === "loading" ? "Joining…" : "Join early access"}
          </Button>
        </div>
        {TURNSTILE_SITE_KEY && (
          <div className="flex justify-center" aria-hidden="true">
            <div
              className="cf-turnstile"
              data-sitekey={TURNSTILE_SITE_KEY}
              data-theme="light"
            />
          </div>
        )}
        {status === "error" && message && (
          <p className="text-center text-sm text-red-600" role="alert">
            {message}
          </p>
        )}
      </form>
    </>
  );
}
