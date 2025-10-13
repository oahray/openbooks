// middleware.ts
import { NextResponse } from "next/server";
import { supabaseServerRoute } from "@/lib/supabase/server-route";
import type { NextRequest } from "next/server";

export async function middleware(req: NextRequest) {
  const res = NextResponse.next();
  const supabase = supabaseServerRoute();
  const isProduction  = process.env.NEXT_PUBLIC_NODE_ENV === "production";

  if (req.nextUrl.pathname.startsWith("/app")) {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      const url = req.nextUrl.clone();
      url.pathname = "/auth";
      return NextResponse.redirect(url);
    }
  }

  // Optional: bounce authed users away from /auth
  if (req.nextUrl.pathname.startsWith("/auth")) {
    const url = req.nextUrl.clone();
    const { data: { user } } = await supabase.auth.getUser();

    if (user) {
      url.pathname = "/app";
      return NextResponse.redirect(url);
    }

    if (isProduction && req.nextUrl.pathname === "/auth/signup") {
      url.pathname = "/";
      return NextResponse.redirect(url);
    }
  }

  return res;
}

export const config = { matcher: ["/app/:path*", "/auth/:path*"] };
