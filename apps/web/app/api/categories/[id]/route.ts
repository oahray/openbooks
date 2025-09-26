import { NextResponse } from "next/server";
import { supabaseServerRoute } from "@/lib/supabase/server-route";
import { Category } from "@/lib/types";

export async function PATCH(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const { name, type } = await req.json().catch(() => ({}));
  const updates = {} as Pick<Category, "name" | "type">;
  if (typeof name === "string") updates.name = name;
  if (type === "income" || type === "expense") updates.type = type;

  if (Object.keys(updates).length === 0) {
    return NextResponse.json(
      { error: "No valid fields to update" },
      { status: 400 }
    );
  }

  const supabase = supabaseServerRoute();
  const { error } = await supabase
    .from("categories")
    .update(updates)
    .eq("id", id);
  if (error)
    return NextResponse.json({ error: error.message }, { status: 400 });
  return NextResponse.json({ ok: true });
}
