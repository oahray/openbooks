import { NextResponse } from "next/server";
import { cookies } from "next/headers";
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

  const cookieStore = await cookies();
  const nextPath = cookieStore.get("redirect_after_auth")?.value;
  const destination =
    nextPath && nextPath.startsWith("/")
      ? new URL(nextPath, url.origin).toString()
      : new URL("/app", url.origin).toString();
  const res = NextResponse.redirect(destination);
  res.cookies.set("redirect_after_auth", "", { path: "/", maxAge: 0 });
  return res;
}
