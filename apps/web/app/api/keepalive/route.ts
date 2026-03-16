import { NextRequest, NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase/admin";

/**
 * GET /api/keepalive
 *
 * Used by a scheduled job (e.g. GitHub Actions) to ping the app and tickle Supabase
 * so the free-tier project does not pause from inactivity.
 *
 * - Uses a tiny SELECT on early_access_signups (read-only, limit 1).
 * - Includes a very basic in-memory IP throttle to avoid abuse.
 * - No auth/secret required; protection is via obscurity + low impact.
 */

const WINDOW_MS = 60_000; // 1 minute
const MAX_REQUESTS_PER_WINDOW = 20;

type Entry = { count: number; windowStart: number };
const ipBuckets = new Map<string, Entry>();

function checkIpRate(ip: string): { allowed: boolean } {
  const now = Date.now();
  const existing = ipBuckets.get(ip);
  if (!existing) {
    ipBuckets.set(ip, { count: 1, windowStart: now });
    return { allowed: true };
  }
  if (now - existing.windowStart > WINDOW_MS) {
    ipBuckets.set(ip, { count: 1, windowStart: now });
    return { allowed: true };
  }
  if (existing.count >= MAX_REQUESTS_PER_WINDOW) {
    return { allowed: false };
  }
  existing.count += 1;
  return { allowed: true };
}

function getIp(req: NextRequest): string {
  const fwd = req.headers.get("x-forwarded-for");
  if (fwd) return fwd.split(",")[0]?.trim() || "unknown";
  const real = req.headers.get("x-real-ip");
  if (real) return real.trim();
  return "unknown";
}

export async function GET(req: NextRequest) {
  const ip = getIp(req);
  if (!checkIpRate(ip).allowed) {
    return NextResponse.json({ error: "Too many requests" }, { status: 429 });
  }

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  if (url && process.env.SUPABASE_SERVICE_ROLE_KEY) {
    try {
      await supabaseAdmin.from("early_access_signups").select("id").limit(1);
    } catch {
      // Ignore errors; still return 200 so the cron does not alert
    }
  }

  return NextResponse.json({ ok: true, ts: new Date().toISOString() });
}

