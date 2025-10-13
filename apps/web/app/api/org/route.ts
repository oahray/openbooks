import { NextResponse } from "next/server";

export async function POST(req: Request) {
  const { org_id } = await req.json().catch(() => ({}));
  if (!org_id) return NextResponse.json({ error: "org_id required" }, { status: 400 });
  const res = NextResponse.json({ ok: true });
  res.cookies.set("org_id", String(org_id), {
    httpOnly: true,
    sameSite: "lax",
    maxAge: 60 * 60 * 24 * 90, // 90 days
    path: "/app",
  });
  return res;
}