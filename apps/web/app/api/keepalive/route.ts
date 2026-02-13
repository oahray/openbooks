import { NextRequest, NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase/admin";

/**
 * GET /api/keepalive
 * Used by a scheduled job (e.g. GitHub Actions) to ping the app and tickle Supabase
 * so the free-tier project does not pause from inactivity.
 * Uses early_access_signups (read-only, limit 1) to avoid touching core app tables.
 *
 * Optional auth: set KEEPALIVE_SECRET in your app env and pass it as
 * Authorization: Bearer <secret> or ?token=<secret>. If set, requests without a
 * matching secret get 401.
 */
export async function GET(req: NextRequest) {
  const secret = process.env.KEEPALIVE_SECRET;
  if (secret) {
    const authHeader = req.headers.get("authorization");
    const bearer = authHeader?.startsWith("Bearer ") ? authHeader.slice(7) : null;
    const queryToken = req.nextUrl.searchParams.get("token");
    const provided = bearer ?? queryToken;
    if (provided !== secret) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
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
