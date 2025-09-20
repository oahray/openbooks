// apps/web/app/api/categories/[id]/route.ts
import { NextResponse } from "next/server";
import { supabaseServer } from "@/lib/superbase-server";

export async function PATCH(req: Request, { params }: { params: { id: string } }) {
  const { name, type } = await req.json().catch(() => ({}));
  const updates: Record<string, any> = {};
  if (typeof name === "string") updates.name = name;
  if (type === "income" || type === "expense") updates.type = type;

  if (Object.keys(updates).length === 0) {
    return NextResponse.json({ error: "No valid fields to update" }, { status: 400 });
  }

  const supabase = supabaseServer();
  const { error } = await supabase.from("categories").update(updates).eq("id", params.id);
  if (error) return NextResponse.json({ error: error.message }, { status: 400 });
  return NextResponse.json({ ok: true });
}
