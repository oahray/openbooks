import { NextResponse } from "next/server";

export async function POST(req: Request) {
  const { org_id } = await req.json().catch(() => ({}));
  if (!org_id) return NextResponse.json({ error: "org_id required" }, { status: 400 });

  const res = NextResponse.json({ ok: true });
  res.cookies.set("org_id", org_id, { path: "/app" });
  return res;
}