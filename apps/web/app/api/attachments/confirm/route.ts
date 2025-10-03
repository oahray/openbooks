import { NextRequest, NextResponse } from "next/server";
import { supabaseServerRoute } from "@/lib/supabase/server-route";
import { getCurrentUser } from "@/lib/get-current-user";

type Body = {
  tx_id: string;
  path: string;          // e.g., org/<orgId>/tx/<txId>/<uuid>.pdf
  file_name: string;
  content_type: string;
  size_bytes: number;
};

export async function POST(req: NextRequest) {
  const body = (await req.json().catch(() => ({}))) as Partial<Body>;
  const { tx_id, path, file_name, content_type, size_bytes } = body;

  if (!tx_id || !path || !file_name || !content_type || !size_bytes) {
    return NextResponse.json({ error: "Missing fields" }, { status: 400 });
  }

  const supabase = supabaseServerRoute();
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { error } = await supabase.from("attachments").insert({
    tx_id,
    path,
    file_name,
    content_type,
    size_bytes,
    uploaded_by: user.id,
    bucket_id: "receipts",
  });

  if (error) return NextResponse.json({ error: error.message }, { status: 400 });
  return NextResponse.json({ ok: true });
}
