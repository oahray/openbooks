import { NextResponse } from "next/server";
import { supabaseServerRoute } from "@/lib/supabase/server-route";
import { Fund } from "@/lib/types";

export async function PATCH(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const { name } = await req.json().catch(() => ({}));
  const updates = {} as Pick<Fund, "name">;
  if (typeof name === "string") updates.name = name;

  if (Object.keys(updates).length === 0) {
    return NextResponse.json(
      { error: "No valid fields to update" },
      { status: 400 }
    );
  }

  const supabase = supabaseServerRoute();
  const { error } = await supabase.from("funds").update(updates).eq("id", id);
  if (error)
    return NextResponse.json({ error: error.message }, { status: 400 });
  return NextResponse.json({ ok: true });
}
