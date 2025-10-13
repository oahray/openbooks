import { NextResponse } from "next/server";
import { supabaseServerRoute } from "@/lib/supabase/server-route";

export async function GET(request: Request) {
  const url = new URL(request.url);
  const code = url.searchParams.get("code");

  if (!code) {
    const err = encodeURIComponent("Missing auth code");
    return NextResponse.redirect(new URL(`/auth?error=${err}`, url.origin));
  }

  const supabase = supabaseServerRoute();
  const { error } = await supabase.auth.exchangeCodeForSession(code);
  if (error) {
    const err = encodeURIComponent(error.message);
    return NextResponse.redirect(new URL(`/auth?error=${err}`, url.origin));
  }

  return NextResponse.redirect(new URL("/app", url.origin));
}
