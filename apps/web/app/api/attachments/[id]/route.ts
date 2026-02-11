import { NextRequest, NextResponse } from "next/server";
import { supabaseServerRoute } from "@/lib/supabase/server-route";
import { supabaseAdmin } from "@/lib/supabase/admin";

export async function DELETE(
  _req: NextRequest,
  ctx: { params: Promise<{ id: string }> }
) {
  const { id } = await ctx.params;

  const supabase = supabaseServerRoute();

  const { data: row, error: selErr } = await supabase
    .from("attachments")
    .select("id, org_id, bucket_id, path, deleted_at")
    .eq("id", id)
    .single();

  if (selErr) return NextResponse.json({ error: selErr.message }, { status: 404 });
  if (row.deleted_at) return NextResponse.json({ ok: true }); // already deleted

  // Hard-delete blob from Storage using admin client
  const { error: delErr } = await supabaseAdmin.storage
    .from(row.bucket_id)
    .remove([row.path]);

  if (delErr) return NextResponse.json({ error: delErr.message }, { status: 400 });

  // Soft delete: update deleted_at (the UPDATE trigger will automatically create an audit event)
  const { error: updErr } = await supabase
    .from("attachments")
    .update({ deleted_at: new Date().toISOString() })
    .eq("id", id);

  if (updErr) return NextResponse.json({ error: updErr.message }, { status: 400 });

  return NextResponse.json({ ok: true });
}
