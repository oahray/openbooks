import { NextResponse } from "next/server";
import { supabaseServerRoute } from "@/lib/supabase/server-route";
import type { NextRequest } from "next/server";
import { isPublicAuthEnabled } from "./lib/public-auth";

const authOpen = () => isPublicAuthEnabled();

export async function proxy(req: NextRequest) {
  const pathname = req.nextUrl.pathname;
  const supabase = supabaseServerRoute();

  if (pathname === "/demo") {
    const url = req.nextUrl.clone();
    url.pathname = "/tour";
    return NextResponse.redirect(url);
  }

  if (!authOpen()) {
    if (pathname.startsWith("/auth")) {
      const url = req.nextUrl.clone();
      url.pathname = "/tour";
      url.search = "";
      return NextResponse.redirect(url);
    }
  }

  if (pathname.startsWith("/app")) {
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) {
      const url = req.nextUrl.clone();
      url.pathname = authOpen() ? "/auth" : "/tour";
      return NextResponse.redirect(url);
    }
    return NextResponse.next();
  }

  if (pathname.startsWith("/auth")) {
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (user) {
      const url = req.nextUrl.clone();
      url.pathname = "/app";
      return NextResponse.redirect(url);
    }
    return NextResponse.next();
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/app/:path*", "/auth/:path*", "/accept-invite", "/demo"],
};
